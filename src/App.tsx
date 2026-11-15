import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Zap,
  LayoutGrid,
  Calendar,
  FileText,
  Package,
  BarChart3,
  Users,
  UserCircle,
  Settings,
  Headphones,
  Search,
  HelpCircle,
  Bell,
  PanelLeft,
  ChevronRight,
  ChevronDown,
  Palette,
  ClockFading,
} from 'lucide-react';
import defaultThemes from './themes.json';
import { loadUserThemes } from './services/themeLoader';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/plus-jakarta-sans/800.css';
import { getDb } from './services/db';
import CalendarComponent from './views/calender';
import TasksView from "./views/tasks";

// 1. Theme Type matching themes.json
export interface ThemeConfig {
  id: string;
  name: string;
  outerBg: string;
  shellBg: string;
  shellBorder: string;
  sidebarGlassBg: string;
  sidebarBorder: string;
  sidebarActiveBg: string;
  sidebarActiveBorder: string;
  surfaceBg: string;
  cardBg: string;
  borderColor: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
}

// 2. Navigation Item Type
export interface NavItem {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  component: React.ComponentType<{ theme: ThemeConfig }>;
  section?: 'TOP' | 'MAIN' | 'RECORDS' | 'BOTTOM';
  badge?: number | string;
  hasSubmenu?: boolean;
}

// 3. Page Components
// const TasksPage = ({ theme }: { theme: ThemeConfig }) => (
//   <div className="space-y-6">
//     <div className="flex items-center justify-between">
//       <div>
//         <h2 className="text-xl font-semibold" style={{ color: theme.textPrimary }}>
//           Tasks
//         </h2>
//         <p className="text-sm" style={{ color: theme.textSecondary }}>
//           Manage your daily tasks and project boards
//         </p>
//       </div>
//       <button
//         className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition hover:opacity-90"
//         style={{ backgroundColor: theme.textPrimary, color: theme.shellBg }}
//       >
//         <Plus className="h-4 w-4" />
//         Create task
//       </button>
//     </div>

//     <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
//       {['Todo list', 'In Progress', 'In Review', 'Done'].map((col) => (
//         <div
//           key={col}
//           className="rounded-xl border p-4"
//           style={{ backgroundColor: theme.surfaceBg, borderColor: theme.borderColor }}
//         >
//           <div className="mb-3 flex items-center justify-between">
//             <span className="text-sm font-semibold" style={{ color: theme.textPrimary }}>
//               {col}
//             </span>
//             <Plus className="h-4 w-4 cursor-pointer" style={{ color: theme.textMuted }} />
//           </div>
//           <div
//             className="rounded-lg border p-3 shadow-sm"
//             style={{ backgroundColor: theme.cardBg, borderColor: theme.borderColor }}
//           >
//             <span
//               className="inline-block rounded px-2 py-0.5 text-[11px] font-medium"
//               style={{ backgroundColor: theme.accentSoft, color: theme.accent }}
//             >
//               #product
//             </span>
//             <p className="mt-2 text-sm font-medium" style={{ color: theme.textPrimary }}>
//               Sample task in {col}
//             </p>
//             <div
//               className="mt-3 h-1.5 w-full overflow-hidden rounded-full"
//               style={{ backgroundColor: theme.borderColor }}
//             >
//               <div
//                 className="h-full w-2/5 rounded-full"
//                 style={{ backgroundColor: theme.accent }}
//               />
//             </div>
//           </div>
//         </div>
//       ))}
//     </div>
//   </div>
// );

const GenericPage = ({ title, theme }: { title: string; theme: ThemeConfig }) => (
  <div
    className="rounded-xl border border-dashed p-10 text-center"
    style={{ backgroundColor: theme.surfaceBg, borderColor: theme.borderColor }}
  >
    <h2 className="text-lg font-semibold" style={{ color: theme.textPrimary }}>
      {title}
    </h2>
    <p className="mt-1 text-sm" style={{ color: theme.textSecondary }}>
      This is the {title} page. Add your custom content here.
    </p>
  </div>
);

// 4. Dynamic Navigation List
const NAV_ITEMS: NavItem[] = [
  { id: 'tasks', name: 'Tasks', icon: CheckCircle2, component: ({ theme }) => <TasksView theme = {theme} />, section: 'TOP', badge: 16 },
  { id: 'calender', name: 'Calender', icon: Calendar, component: ({theme}) => <CalendarComponent theme = {theme} />, section: 'TOP' },
  { id: 'activities', name: 'Activities', icon: Zap, component: ({ theme }) => <GenericPage title="Activities" theme={theme} />, section: 'TOP' },

  { id: 'dashboard', name: 'Dashboard', icon: LayoutGrid, component: ({ theme }) => <GenericPage title="Dashboard" theme={theme} />, section: 'MAIN' },
  { id: 'schedule', name: 'Schedule', icon: ClockFading, component: ({ theme }) => <GenericPage title="Schedule" theme={theme} />, section: 'MAIN' },
  { id: 'note', name: 'Note', icon: FileText, component: ({ theme }) => <GenericPage title="Note" theme={theme} />, section: 'MAIN' },
  { id: 'products', name: 'Products', icon: Package, component: ({ theme }) => <GenericPage title="Products" theme={theme} />, section: 'MAIN' },
  { id: 'report', name: 'Report', icon: BarChart3, component: ({ theme }) => <GenericPage title="Report" theme={theme} />, section: 'MAIN' },

  { id: 'team', name: 'Team', icon: Users, component: ({ theme }) => <GenericPage title="Team" theme={theme} />, section: 'RECORDS', hasSubmenu: true },
  { id: 'clients', name: 'Clients', icon: UserCircle, component: ({ theme }) => <GenericPage title="Clients" theme={theme} />, section: 'RECORDS' },

  { id: 'settings', name: 'Settings', icon: Settings, component: ({ theme }) => <GenericPage title="Settings" theme={theme} />, section: 'BOTTOM' },
  { id: 'support', name: 'Support', icon: Headphones, component: ({ theme }) => <GenericPage title="Support" theme={theme} />, section: 'BOTTOM' },
];

export default function App() {
  useEffect(() => {
    getDb()
      .then(() => console.log('Connected to Database!'))
      .catch((err) => console.error('DB connection failed:', err));
  }, []);

  const [activeId, setActiveId] = useState<string>(NAV_ITEMS[0].id);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [themes, setThemes] = useState<ThemeConfig[]>(defaultThemes);
  const [themeIndex, setThemeIndex] = useState<number>(() => {
    const savedId = localStorage.getItem('app-theme-id');
    const idx = defaultThemes.findIndex((t) => t.id === savedId);
    return idx !== -1 ? idx : 0;
  });

  useEffect(() => {
    loadUserThemes().then((loadedThemes) => {
      setThemes(loadedThemes);
      const savedId = localStorage.getItem('app-theme-id');
      const idx = loadedThemes.findIndex((t) => t.id === savedId);
      if (idx !== -1) setThemeIndex(idx);
    });
  }, []);

  const theme = themes[themeIndex] ?? themes[0];
  const activeItem = NAV_ITEMS.find((item) => item.id === activeId) ?? NAV_ITEMS[0];
  const ActiveComponent = activeItem.component;

  const cycleTheme = () => {
    setThemeIndex((prev) => {
      const nextIndex = (prev + 1) % themes.length;
      localStorage.setItem('app-theme-id', themes[nextIndex].id);
      return nextIndex;
    });
  };

  const renderSection = (section: NavItem['section'], label?: string) => {
    const items = NAV_ITEMS.filter((item) => item.section === section);
    if (items.length === 0) return null;

    return (
      <div className="space-y-1">
        {label && !sidebarCollapsed && (
          <div
            className="px-3 pb-1 pt-4 text-[11px] font-semibold tracking-wider"
            style={{ color: theme.textMuted }}
          >
            {label}
          </div>
        )}
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === activeId;

          return (
            <button
              key={item.id}
              onClick={() => setActiveId(item.id)}
              title={sidebarCollapsed ? item.name : undefined}
              className="group flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-sm font-medium transition-all"
              style={{
                backgroundColor: isActive ? theme.sidebarActiveBg : 'transparent',
                borderColor: isActive ? theme.sidebarActiveBorder : 'transparent',
                color: isActive ? theme.textPrimary : theme.textSecondary,
                backdropFilter: isActive ? 'blur(12px)' : undefined,
              }}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className="h-4 w-4 shrink-0"
                  style={{ color: isActive ? theme.accent : theme.textMuted }}
                />
                {!sidebarCollapsed && <span>{item.name}</span>}
              </div>

              {!sidebarCollapsed && (
                <div className="flex items-center gap-1.5">
                  {item.badge !== undefined && (
                    <span
                      className="rounded-md px-1.5 py-0.5 text-xs font-semibold"
                      style={{ backgroundColor: theme.accentSoft, color: theme.accent }}
                    >
                      {item.badge}
                    </span>
                  )}
                  {item.hasSubmenu && (
                    <ChevronDown className="h-3.5 w-3.5" style={{ color: theme.textMuted }} />
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div
      className="flex h-screen w-full overflow-hidden p-2 transition-colors duration-200 sm:p-2"
      style={{ backgroundColor: "transparent"  }}
    >
      <div
        className="flex h-full w-full overflow-hidden rounded-2xl border shadow-sm transition-colors duration-200 backdrop-blur-2xl"
        style={{ backgroundColor: theme.shellBg, borderColor: theme.shellBorder}}
      >
        {/* Liquid Glass Sidebar ONLY */}
        <aside
          className={`relative flex h-full flex-col justify-between overflow-hidden border-r backdrop-blur-2xl transition-all duration-200 ${
            sidebarCollapsed ? 'w-18' : 'w-64'
          }`}
          style={{
            backgroundColor: theme.sidebarGlassBg,
            borderColor: theme.sidebarBorder,
          }}
        >
          {/* Subtle internal sheen for liquid glass effect */}
          <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-white/15 via-transparent to-white/5" />

          {/* Brand Header */}
          <div className="relative z-10 flex items-center justify-between px-4 py-5">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white shadow-sm"
                style={{ backgroundColor: theme.accent }}
              >
                <span className="text-sm font-bold">C</span>
              </div>
              {!sidebarCollapsed && (
                <span
                  className="text-lg font-bold tracking-tight"
                  style={{ color: theme.textPrimary, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  Chrono
                </span>
              )}
            </div>
            <button
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              className="rounded-lg p-1.5 transition hover:opacity-80"
              style={{ color: theme.textSecondary }}
              aria-label="Toggle sidebar"
            >
              <PanelLeft className="h-4 w-4" />
            </button>
          </div>

          {/* Dynamic Navigation */}
          <nav className="relative z-10 flex-1 space-y-2 overflow-y-auto px-3 py-2">
            {renderSection('TOP')}
            {renderSection('MAIN', 'MAIN')}
            {renderSection('RECORDS', 'RECORDS')}
          </nav>

          {/* Bottom Links & User Profile */}
          <div
            className="relative z-10 space-y-3 border-t p-3"
            style={{ borderColor: theme.sidebarBorder }}
          >
            {renderSection('BOTTOM')}

            <button
              className="flex w-full items-center justify-between rounded-xl border p-2.5 shadow-sm backdrop-blur-md transition hover:opacity-90"
              style={{
                backgroundColor: theme.sidebarActiveBg,
                borderColor: theme.sidebarActiveBorder,
              }}
            >
              <div className="flex items-center gap-2.5 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=60"
                  alt="Brooklyn Simmons"
                  className="h-8 w-8 shrink-0 rounded-full object-cover"
                />
                {!sidebarCollapsed && (
                  <div className="truncate text-left">
                    <p
                      className="truncate text-xs font-semibold"
                      style={{ color: theme.textPrimary }}
                    >
                      Brooklyn Simmons
                    </p>
                    <p
                      className="truncate text-[11px]"
                      style={{ color: theme.textSecondary }}
                    >
                      simmons@gmail.com
                    </p>
                  </div>
                )}
              </div>
              {!sidebarCollapsed && (
                <ChevronRight className="h-4 w-4 shrink-0" style={{ color: theme.textMuted }} />
              )}
            </button>
          </div>
        </aside>

        {/* Solid Main Content Area */}
        <div
          className="flex flex-1 flex-col overflow-hidden"
          style={{ backgroundColor: theme.shellBg }}
        >
          {/* Top Header */}
          <header
            className="flex h-16 shrink-0 items-center justify-between border-b px-6"
            style={{ borderColor: theme.borderColor }}
          >
            <div>
              <p className="text-xs" style={{ color: theme.textMuted }}>
                Welcome,
              </p>
              <h1 className="text-sm font-semibold" style={{ color: theme.textPrimary }}>
                Brooklyn Simmons
              </h1>
            </div>

            {/* Search Bar */}
            <div
              className="hidden w-full max-w-md items-center justify-between rounded-xl border px-3 py-1.5 sm:flex"
              style={{ backgroundColor: theme.surfaceBg, borderColor: theme.borderColor }}
            >
              <div className="flex w-full items-center gap-2" style={{ color: theme.textMuted }}>
                <Search className="h-4 w-4 shrink-0" />
                <input
                  type="text"
                  placeholder="Find something"
                  className="w-full bg-transparent text-sm focus:outline-none"
                  style={{ color: theme.textPrimary }}
                />
              </div>
              <kbd
                className="rounded border px-1.5 py-0.5 text-[11px] font-medium"
                style={{
                  backgroundColor: theme.cardBg,
                  borderColor: theme.borderColor,
                  color: theme.textMuted,
                }}
              >
                ⌘ K
              </kbd>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={cycleTheme}
                className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition hover:opacity-80"
                style={{
                  backgroundColor: theme.surfaceBg,
                  borderColor: theme.borderColor,
                  color: theme.textPrimary,
                }}
                title="Switch theme"
              >
                <Palette className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                <span className="hidden sm:inline">{theme.name}</span>
              </button>
              <button
                className="rounded-lg p-2 transition hover:opacity-80"
                style={{ color: theme.textSecondary }}
              >
                <HelpCircle className="h-4 w-4" />
              </button>
              <button
                className="relative rounded-lg p-2 transition hover:opacity-80"
                style={{ color: theme.textSecondary }}
              >
                <Bell className="h-4 w-4" />
                <span
                  className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: theme.accent }}
                />
              </button>
            </div>
          </header>

          {/* Dynamic Page Content */}
          <main className="flex-1 overflow-y-auto p-6">
            <ActiveComponent theme={theme} />
          </main>
        </div>
      </div>
    </div>
  );
}