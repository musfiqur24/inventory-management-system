import { routePermissions } from "./modules/auth/routePermissions";
import { PageSkeleton } from "./components/ui/Skeleton";
import { useMinimumLoading } from "./shared/hooks/useMinimumLoading";
const ResetPasswordPage=lazy(()=>import("./modules/auth/ResetPasswordPage").then(module=>({default:module.ResetPasswordPage})));
import { SessionSkeleton} from "./components/ui/Skeleton";
import { NotificationBell } from "./components/layout/NotificationBell";
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import {
  Boxes, Building2, ClipboardList, Factory, FlaskConical, Sprout,
  PackageCheck, Scale, ShoppingCart, Truck, Warehouse, LayoutDashboard,
  GitBranch, ArrowLeftRight, UsersRound, UserRoundPlus, ShieldCheck, KeyRound, Wheat, ChartNoAxesCombined, CircleUserRound, LogOut, BadgeDollarSign, ReceiptText
} from 'lucide-react';
import { useState, useEffect, lazy, Suspense } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { selectedOrgName, ensureOrgDetails } from './shared/api/http';
import { type SidebarGroup, MobileMenuButton, Sidebar } from './components/layout/Sidebar';
import { AppToaster } from './components/ui/Toast';

// Pages
const OrganizationPage=lazy(()=>import('./modules/platform/organizations/OrganizationPage').then(module=>({default:module.OrganizationPage})));
const UnitsOfMeasurePage=lazy(()=>import('./modules/set-up/units-of-measure/UnitsOfMeasurePage').then(module=>({default:module.UnitsOfMeasurePage})));
const ProductHierarchyPage=lazy(()=>import('./modules/set-up/product-hierarchy/ProductHierarchyPage').then(module=>({default:module.ProductHierarchyPage})));
const CurrenciesPage=lazy(()=>import('./modules/set-up/currencies/CurrenciesPage').then(module=>({default:module.CurrenciesPage})));
const PartnersPage=lazy(()=>import('./modules/set-up/partners/PartnersPage').then(module=>({default:module.PartnersPage})));
const StoresPage=lazy(()=>import('./modules/inventory/stores/StoresPage').then(module=>({default:module.StoresPage})));
const SalesOrdersPage=lazy(()=>import('./modules/sales/sales-orders/SalesOrdersPage').then(module=>({default:module.SalesOrdersPage})));
const RmRequisitionsPage=lazy(()=>import('./modules/procurement/rm-requisitions/RmRequisitionsPage').then(module=>({default:module.RmRequisitionsPage})));
const SupplierChallansPage=lazy(()=>import('./modules/procurement/supplier-challans/SupplierChallansPage').then(module=>({default:module.SupplierChallansPage})));
const WeighbridgePage=lazy(()=>import('./modules/procurement/weighbridge/WeighbridgePage').then(module=>({default:module.WeighbridgePage})));
const RmStorePage=lazy(()=>import('./modules/inventory/rm-store/RmStorePage').then(module=>({default:module.RmStorePage})));
const RecipesPage=lazy(()=>import('./modules/production/recipes/RecipesPage').then(module=>({default:module.RecipesPage})));
const ProductionOrdersPage=lazy(()=>import('./modules/production/fm-requisitions/ProductionOrdersPage').then(module=>({default:module.ProductionOrdersPage})));
const MaterialIssuesPage=lazy(()=>import('./modules/production/material-issues/MaterialIssuesPage').then(module=>({default:module.MaterialIssuesPage})));
const ProductionBatchesPage=lazy(()=>import('./modules/production/batches/ProductionBatchesPage').then(module=>({default:module.ProductionBatchesPage})));
const FmStorePage=lazy(()=>import('./modules/inventory/fm-store/FmStorePage').then(module=>({default:module.FmStorePage})));
const DispatchesPage=lazy(()=>import('./modules/sales/dispatches/DispatchesPage').then(module=>({default:module.DispatchesPage})));
const InvoicesPage=lazy(()=>import('./modules/sales/invoices/InvoicesPage').then(module=>({default:module.InvoicesPage})));
const TraceabilityPage=lazy(()=>import('./modules/traceability/TraceabilityPage').then(module=>({default:module.TraceabilityPage})));
const DashboardPage=lazy(()=>import('./modules/dashboard/DashboardPage').then(module=>({default:module.DashboardPage})));
import { AuthProvider, useAuth } from './modules/auth/AuthContext';
const LoginPage=lazy(()=>import('./modules/auth/LoginPage').then(module=>({default:module.LoginPage})));
const UserManagementPage=lazy(()=>import('./modules/users/UserManagementPage').then(module=>({default:module.UserManagementPage})));
const ProfilePage=lazy(()=>import('./modules/auth/ProfilePage').then(module=>({default:module.ProfilePage})));
const ProfitLossPage=lazy(()=>import('./modules/reports/ProfitLossPage').then(module=>({default:module.ProfitLossPage})));

const AgroReportsPage=lazy(()=>import("./modules/agro/AgroReportsPage").then(m=>({default:m.AgroReportsPage})));

const PermissionsPage=lazy(()=>import('./modules/roles/PermissionsPage').then(m=>({default:m.PermissionsPage})));
const RolesPage=lazy(()=>import('./modules/roles/RolesPage').then(m=>({default:m.RolesPage})));
const NAV_GROUPS = [
  {
    label: 'Dashboard',
    items: [
      { path: '/', label: 'Overview', icon: LayoutDashboard },
    ],
  },
  {
    label: 'RM Procurement',
    items: [
      { path: '/purchase-requisitions', label: 'RM Requisitions', icon: ClipboardList },
      { path: '/deliveries', label: 'Supplier Challans', icon: Truck },
      { path: '/weighbridge', label: 'Weighbridge Station', icon: Scale },
      { path: '/rm-store', label: 'RM Store', icon: Warehouse },
    ],
  },
  {
    label: 'Production',
    items: [
      { path: '/recipes', label: 'Nutritionist Recipes', icon: FlaskConical },
      { path: '/production-orders', label: 'FM Requisitions', icon: Factory },
      { path: '/material-issues', label: 'Dispatch RM', icon: ArrowLeftRight },
      { path: '/batches', label: 'Register FM', icon: Factory },
      { path: '/fm-store', label: 'FM Store', icon: PackageCheck },
    ],
  },
  {
    label: 'Sales',
    items: [
      { path: '/sales-orders', label: 'Sales Orders', icon: ShoppingCart },
      { path: '/dispatches', label: 'FM Dispatch', icon: Truck },
      { path: '/invoices', label: 'Invoices', icon: ReceiptText },
    ],
  },
  {
    label: 'Master Setup',
    items: [
      { path: '/uoms', label: 'Units of Measure', icon: Scale },
      { path: '/currencies', label: 'Currency', icon: BadgeDollarSign },
      { path: '/categories', label: 'Product ', icon: Boxes },
      { path: '/partners', label: 'Suppliers & Customers', icon: Building2 },
      { path: '/stores', label: 'Stores & Bins', icon: Warehouse },
    ],
  },
  {
    label: 'Reports',
    items: [
      { path: '/profit-loss', label: 'Estimated Batch Margin', icon: BadgeDollarSign },
      { path: '/traceability', label: 'Traceability', icon: GitBranch },
    ],
  },
];

function focusNextField(event: ReactKeyboardEvent<HTMLElement>) {
  if (event.key !== 'Enter' || event.defaultPrevented || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return;
  const current = event.target as HTMLElement;
  if (!(current instanceof HTMLInputElement || current instanceof HTMLSelectElement)) return;
  if (current instanceof HTMLInputElement && ['button', 'submit', 'reset', 'checkbox', 'radio', 'file'].includes(current.type)) return;
  if (current.getAttribute('role') === 'combobox' && current.getAttribute('aria-expanded') === 'true') return;

  const scope = current.closest<HTMLElement>('[role="dialog"], form, main') ?? event.currentTarget;
  const fields = Array.from(scope.querySelectorAll<HTMLElement>('input, select'))
    .filter((field) => !field.matches(':disabled, [readonly], [type="hidden"], [tabindex="-1"], [aria-hidden="true"]') && field.offsetParent !== null);
  const index = fields.indexOf(current);
  if (index < 0 || index >= fields.length - 1) return;

  event.preventDefault();
  fields[index + 1].focus();
}

function Shell() {
  const { user, loading, can, canModule, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [orgDisplay, setOrgDisplay] = useState<string>(() => selectedOrgName());
  const [orgRevision, setOrgRevision] = useState(0);
  const location = useLocation();

  useEffect(() => {
    void ensureOrgDetails();
    const handler = () => {
      setOrgDisplay(selectedOrgName());
      setOrgRevision(value => value + 1);
    };
    window.addEventListener('organizationChanged', handler);
    return () => window.removeEventListener('organizationChanged', handler);
  }, []);

  const sessionLoading = useMinimumLoading(loading);
 if (sessionLoading) return <SessionSkeleton/>;
  if (!user) return <Navigate to="/login" replace />;

  const visibleGroups: SidebarGroup[] = [
    NAV_GROUPS[0],
    ...(canModule('feed') ? [{ label: 'Feed', icon: Wheat, items: [], children: NAV_GROUPS.slice(1).map(g=>({...g,items:g.items.filter(i=>can(routePermissions[i.path]))})).filter(g=>g.items.length) }] : []),
    ...(canModule('agro') ? [{ label: 'Agro', icon: Sprout, items: [], children: [
      { label: 'Reports', items: [{ path: '/agro/reports', label: 'Reports & Metrics', icon: ChartNoAxesCombined }] },
    ] }] : []),
    ...((can('users.manage')||can('roles.manage')) ? [{ label: 'User Management', icon: UsersRound, children: [], items: [
      ...(can('users.manage')?[{path:'/users',label:'Create User',icon:UserRoundPlus}]:[]),
      ...(can('roles.manage')?[{path:'/roles',label:'Roles',icon:ShieldCheck},{path:'/permissions',label:'Permissions',icon:KeyRound}]:[]),
    ] }] : []),
  ];
  const navigationItems = (groups: SidebarGroup[]): SidebarGroup['items'] =>
    groups.flatMap(group => [...group.items, ...navigationItems(group.children ?? [])]);
  const allItems = navigationItems(visibleGroups);
  const currentItem = allItems.find((item) => item.path === location.pathname);
  const pageTitle = currentItem?.label ?? (location.pathname === '/' ? 'Dashboard' : 'FeedTrack');

  return (
    <>
      <a href="#main-content" className="fixed left-4 top-3 z-100 -translate-y-20 rounded-lg bg-[#0d3b2e] px-4 py-2 text-sm font-semibold text-white shadow-lg transition focus:translate-y-0">Skip to content</a>
      <div className="min-h-dvh grid grid-cols-[270px_minmax(0,_1fr)] print:block! max-[900px]:block">
      <Sidebar
        groups={visibleGroups}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />
      <main id="main-content" tabIndex={-1} onKeyDown={focusNextField} className="min-h-dvh min-w-0 bg-[#f4f6f3] print:min-w-full">
        <header className="sticky top-0 z-50 isolate flex h-16 min-w-0 items-center gap-2 bg-[#faf6ee]! px-3 shadow-[0_1px_0_#e5dccd,0_3px_12px_rgba(91,67,31,0.055)] sm:h-17 sm:gap-4 sm:px-6 lg:px-10 xl:px-12 print:hidden!">
          <div className="flex items-center gap-3 flex-1">
            <MobileMenuButton onClick={() => setMobileOpen(true)} />
            <div className="flex min-w-0 items-center gap-2 text-[13.5px] text-[#7a9185] [:where(&_strong)]:text-[#0f1c16] [:where(&_strong)]:text-[15px] [:where(&_strong)]:font-semibold">
              <span className="max-[480px]:hidden">FeedTrack</span>
              <span className="max-[480px]:hidden" aria-hidden="true">/</span>
              <strong className="truncate">{pageTitle}</strong>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            {can("feed.procurement.read") && <NotificationBell key={orgRevision} />}
            {can("organizations.manage") ? <Link to="/organizations"><div className="hidden rounded-full border border-[#e0e5dd] bg-[#f8faf7] px-3 py-1.5 text-xs font-medium text-[#445e50] sm:block">{orgDisplay || "Workspace"}</div></Link> : null}
            <Link to="/profile" className="flex items-center gap-2 rounded-xl border border-[#e0e5dd] bg-white px-2.5 py-1.5 text-sm font-semibold text-[#31483d] hover:bg-[#f8faf7]"><span className="grid size-7 place-items-center rounded-lg bg-[#edf6df] text-[#1a5c45]"><CircleUserRound size={16}/></span><span className="hidden max-w-40 truncate text-sm sm:block">{user.fullName}</span></Link>
            <button onClick={() => void logout()} className="grid size-9 place-items-center rounded-xl border border-[#e0e5dd] text-[#7a9185] hover:border-red-200 hover:bg-red-50 hover:text-red-700" title="Log out" aria-label="Log out"><LogOut size={17}/></button>
          </div>
        </header>

        <Suspense fallback={<PageSkeleton/>}>{routePermissions[location.pathname] && !can(routePermissions[location.pathname])?<Navigate to="/" replace/>:<Routes key={orgRevision}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/organizations" element={can("organizations.manage") ? <OrganizationPage /> : <Navigate to="/" replace />} />
          <Route path="/agro/reports" element={canModule("agro")?<AgroReportsPage/>:<Navigate to="/" replace/>}/>
          <Route path="/uoms" element={<UnitsOfMeasurePage />} />
          <Route path="/currencies" element={<CurrenciesPage />} />
          <Route path="/categories" element={<ProductHierarchyPage />} />
          <Route path="/products" element={<Navigate to="/categories" replace />} />
          <Route path="/partners" element={<PartnersPage />} />
          <Route path="/stores" element={<StoresPage />} />
          <Route path="/bins" element={<Navigate to="/stores" replace />} />
          <Route path="/sales-orders" element={<SalesOrdersPage />} />
          <Route path="/purchase-requisitions" element={<RmRequisitionsPage />} />
          <Route path="/deliveries" element={<SupplierChallansPage />} />
          <Route path="/weighbridge" element={<WeighbridgePage />} />
          <Route path="/rm-store" element={<RmStorePage />} />
          <Route path="/recipes" element={<RecipesPage />} />
          <Route path="/production-orders" element={<ProductionOrdersPage />} />
          <Route path="/material-issues" element={<MaterialIssuesPage />} />
          <Route path="/batches" element={<ProductionBatchesPage />} />
          <Route path="/fm-store" element={<FmStorePage />} />
          <Route path="/dispatches" element={<DispatchesPage />} />
          <Route path="/invoices" element={<InvoicesPage />} />
          <Route path="/traceability" element={<TraceabilityPage />} />
          <Route path="/profit-loss" element={<ProfitLossPage />} />
          <Route path="/permissions" element={can("roles.manage")?<PermissionsPage/>:<Navigate to="/" replace/>}/>
          <Route path="/roles" element={can("roles.manage")?<RolesPage/>:<Navigate to="/" replace/>}/>
          <Route path="/users" element={can("users.manage") ? <UserManagementPage /> : <Navigate to="/" replace />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Routes>}</Suspense>
      </main>
      </div>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}><AppToaster /><AuthProvider><Suspense fallback={<SessionSkeleton/>}><Routes><Route path="/login" element={<LoginPage />} /><Route path="/reset-password" element={<ResetPasswordPage />} /><Route path="/*" element={<Shell />} /></Routes></Suspense></AuthProvider></BrowserRouter>
  );
}
