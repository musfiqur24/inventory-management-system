// Real TLS routing check; uses disposable containers and no production database.
const { spawnSync } = require('node:child_process');
const https = require('node:https'), http = require('node:http');
const assert = require('node:assert/strict'), path = require('node:path');
const network = 'inventory-caddy-check-' + Date.now();
const sharedNetwork = network + '-aims';
const containers = [];
const urlPrefix = process.env.URL_PREFIX ?? '/test-route';
function docker(args) {
  const result = spawnSync('docker', args, { encoding: 'utf8', timeout: 60000 });
  if (result.status !== 0) throw new Error(result.stderr || result.stdout);
  return result.stdout.trim();
}
const pause = () => new Promise(resolve => setTimeout(resolve, 300));
async function retry(action) {
  let last;
  for (let i = 0; i < 30; i++) {
    try { return await action(); } catch (error) { last = error; await pause(); }
  }
  throw last;
}
function request(client, options) {
  return new Promise((resolve, reject) => {
    const req = client.get(options, res => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.setTimeout(5000, () => req.destroy(new Error('Request timed out')));
    req.on('error', reject);
  });
}
(async () => {
  try {
    docker(['network', 'create', network]);
    docker(['network', 'create', sharedNetwork]);
    for (const [alias, port, text] of [['inventory-api', 4000, 'api-ok'], ['inventory-web', 80, 'frontend-ok'], ['aims', 8080, 'aims-ok']]) {
      const name = network + '-' + alias;
      containers.push(name);
      // The other project's generic service aliases must never receive Inventory traffic.
      const extraAliases = alias === 'aims' ? ['--network-alias', 'frontend', '--network-alias', 'backend'] : [];
      docker(['run', '-d', '--rm', '--name', name, '--network', alias === 'aims' ? sharedNetwork : network, '--network-alias', alias, ...extraAliases,
        'node:24-alpine', 'node', '-e', `require('http').createServer((q,s)=>s.end('${text}:'+q.url)).listen(${port},'0.0.0.0')`]);
    }
    const name = network + '-proxy';
    containers.push(name);
    docker(['run', '-d', '--rm', '--name', name, '--network', network, '-e', 'SERVER_IP=127.0.0.1', '-e', 'URL_PREFIX='+urlPrefix,
      '-p', '127.0.0.1::443', '-p', '127.0.0.1::80', '--mount',
      'type=bind,source=' + path.resolve(__dirname, '../../deploy/Caddyfile') + ',target=/etc/caddy/Caddyfile,readonly', process.env.CADDY_TEST_IMAGE||'inventory-audit-caddy:check']);
    docker(['network', 'connect', sharedNetwork, name]);
    const ports = JSON.parse(docker(['inspect', '--format', '{{json .NetworkSettings.Ports}}', name]));
    const tlsPort = Number(ports['443/tcp'][0].HostPort);
    const plainPort = Number(ports['80/tcp'][0].HostPort);
    const ca = await retry(() => docker(['exec', name, 'cat', '/data/caddy/pki/authorities/local/root.crt']));
    // Exercise the external AIMS route alongside the FeedTrack routes.
    docker(['exec', name, 'sh', '-c', "mkdir -p /etc/caddy/aims; printf 'handle_path /aims/* {\n reverse_proxy aims:8080\n}\n' > /etc/caddy/aims/test.caddy"]);
    docker(['exec', name, 'caddy', 'reload', '--config', '/etc/caddy/Caddyfile', '--adapter', 'caddyfile']);
    // Intentionally omit SNI, as clients connecting by IP commonly do.
    const api = await retry(() => request(https, { hostname: '127.0.0.1', port: tlsPort, path: urlPrefix+'/api/v1/health', ca }));
    assert.equal(api.status, 200);
    assert.equal(api.body, 'api-ok:/api/v1/health');
    const home = await request(https, { hostname: '127.0.0.1', port: tlsPort, path: urlPrefix+'/', ca });
    assert.equal(home.body, 'frontend-ok:/');
    const deepLink = await request(https, { hostname: '127.0.0.1', port: tlsPort, path: urlPrefix+'/login?next=dashboard', ca });
    assert.equal(deepLink.body, 'frontend-ok:/login?next=dashboard');
    const aims = await request(https, { hostname: '127.0.0.1', port: tlsPort, path: '/aims/dashboard', ca });
    assert.equal(aims.body, 'aims-ok:/dashboard');
    for (const url of urlPrefix ? ['/', urlPrefix] : []) {
      const moved = await request(https, { hostname: '127.0.0.1', port: tlsPort, path: url, ca });
      assert.equal(moved.status, 308);
      assert.equal(moved.headers.location, urlPrefix+'/');
    }
    const oldApi = await request(https, { hostname: '127.0.0.1', port: tlsPort, path: '/api/v1/health', ca });
    assert.equal(oldApi.status, urlPrefix ? 404 : 200);
    const redirect = await request(http, { hostname: '127.0.0.1', port: plainPort, path: '/', headers: { Host: '127.0.0.1' } });
    assert.equal(redirect.status, 308);
    assert.ok(redirect.headers.location.startsWith('https://127.0.0.1'));
    docker(['exec', name, 'wget', '-q', '-O', '/dev/null', 'http://127.0.0.1:2019/config/']);
    console.log('PASS: trusted HTTPS, configurable path, AIMS routing, and upstream isolation from shared service names.');
  } finally {
    for (const name of containers.reverse()) spawnSync('docker', ['rm', '-f', name], { stdio: 'ignore' });
    spawnSync('docker', ['network', 'rm', network], { stdio: 'ignore' });
    spawnSync('docker', ['network', 'rm', sharedNetwork], { stdio: 'ignore' });
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
