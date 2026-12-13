#!/usr/bin/env bash
set -Eeuo pipefail
mkdir -p "$HOME/.local/lib/inventory" "$HOME/.config/systemd/user"
project_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
install -m 700 "$project_root/scripts/backup-production.sh" "$HOME/.local/lib/inventory/backup-production.sh"
install -m 600 "$project_root/deploy/systemd/inventory-backup.service" "$HOME/.config/systemd/user/"
install -m 600 "$project_root/deploy/systemd/inventory-backup.timer" "$HOME/.config/systemd/user/"
echo 'Set BACKUP_AGE_RECIPIENT and BACKUP_TARGET in ~/.config/inventory/.env.production before starting the timer.'
systemctl --user daemon-reload
echo 'After configuring .env.production and installing age/rsync, run: systemctl --user enable --now inventory-backup.timer'
