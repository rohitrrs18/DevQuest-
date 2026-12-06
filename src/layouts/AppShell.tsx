import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Briefcase,
  Code2,
  Compass,
  FolderGit2,
  Gamepad2,
  LayoutDashboard,
  Menu,
  ScrollText,
  Settings,
  ShieldCheck,
  User,
  Wifi,
  WifiOff,
  X,
  ChevronRight,
  Zap,
  Hexagon
} from 'lucide-react';
import { AvatarPreviewPixel, CharacterCreatorModal } from '@/components/CharacterCreatorModal';
import { ToastContainer } from '@/components/ToastContainer';
import { calculateLevelFromXp } from '@/data/progression';
import { useAppStore } from '@/stores/useAppStore';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/world', label: 'Enter World', icon: Gamepad2, highlight: true },
  { to: '/learning', label: 'Learning', icon: BookOpen },
  { to: '/missions', label: 'Missions', icon: ScrollText },
  { to: '/studio', label: 'Developer Studio', icon: Code2 },
  { to: '/career', label: 'Career Mode', icon: Briefcase },
  { to: '/skills', label: 'Skill Inventory', icon: ShieldCheck },
  { to: '/achievements', label: 'Achievements', icon: Award },
  { to: '/portfolio', label: 'Portfolio', icon: FolderGit2 },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const AppShell: React.FC = () => {
  const { hydrated, profile, isOnline } = useAppStore();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const levelInfo = calculateLevelFromXp(profile?.xp ?? 0);

  // Close mobile nav on route change (handled by NavLink onClick)

  return (
    <div className="flex min-h-screen bg-[#06080f] text-slate-200 selection:bg-emerald-500/30">
      
      {/* =========================================
          DESKTOP SIDEBAR
          ========================================= */}
      <aside className="relative z-20 hidden w-64 shrink-0 flex-col border-r border-slate-800/60 bg-[#0a0f1a]/95 backdrop-blur-xl lg:flex">
        
        {/* Logo */}
        <Link to="/" className="group flex items-center gap-3 border-b border-slate-800/60 px-5 py-5 transition-colors hover:bg-slate-900/50">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 transition-transform group-hover:scale-110">
            <Compass className="h-6 w-6" />
            <span className="absolute inset-0 animate-ping-slow rounded-xl bg-emerald-500/20 opacity-0 group-hover:opacity-100" />
          </div>
          <div>
            <div className="text-base font-black tracking-widest text-white">DEVQUEST</div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-500/80">
              RPG Dev Academy
            </div>
          </div>
        </Link>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-4 custom-scrollbar">
          <div className="mb-2 px-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Main Menu
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-emerald-500/10 text-emerald-300 shadow-[inset_2px_0_0_0_#10b981]'
                      : item.highlight
                        ? 'text-cyan-300 hover:bg-cyan-500/10'
                        : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                    item.highlight ? 'bg-cyan-500/10 text-cyan-400' : 'bg-transparent'
                  }`}>
                    <Icon className="h-4 w-4 shrink-0 transition-transform group-hover:scale-110" />
                  </div>
                  <span>{item.label}</span>
                </div>
                {item.highlight && (
                  <span className="flex h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Player Card (Sidebar Footer) */}
        {profile && (
          <div className="border-t border-slate-800/60 p-4">
            <Link 
              to="/profile"
              className="group block rounded-xl border border-slate-800/60 bg-slate-900/40 p-3 transition-all hover:border-emerald-500/30 hover:bg-slate-900/60"
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <AvatarPreviewPixel avatar={profile.avatar} size={40} />
                  <div className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full border border-slate-900 bg-emerald-500 text-[8px] font-black text-slate-950">
                    {levelInfo.level}
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                    {profile.username}
                  </div>
                  <div className="text-[11px] font-medium text-amber-400">
                    {levelInfo.rank}
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-600 group-hover:text-emerald-400 transition-colors" />
              </div>
              
              <div className="mt-3">
                <div className="flex justify-between text-[10px] font-medium text-slate-400 mb-1">
                  <span>XP Progress</span>
                  <span>{levelInfo.currentLevelXp} / {levelInfo.nextLevelXp}</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-950">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                    style={{ width: `${levelInfo.progressPercent}%` }}
                  />
                </div>
              </div>
            </Link>
          </div>
        )}
      </aside>

      {/* =========================================
          MOBILE DRAWER
          ========================================= */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative z-10 flex w-72 flex-col border-r border-slate-800 bg-[#0a0f1a] p-4 shadow-2xl animate-in slide-in-from-left duration-300">
            <div className="mb-6 flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <Compass className="h-5 w-5 text-emerald-400" />
                <span className="font-black tracking-widest text-white">DEVQUEST</span>
              </div>
              <button onClick={() => setMobileNavOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <nav className="flex-1 space-y-1 overflow-y-auto custom-scrollbar">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileNavOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                        isActive ? 'bg-emerald-500/15 text-emerald-300' : 'text-slate-400 hover:bg-slate-800/50'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* =========================================
          MAIN CONTENT COLUMN
          ========================================= */}
      <div className="relative flex min-w-0 flex-1 flex-col">
        {/* Background Ambience for Main Content */}
        <div className="pointer-events-none fixed inset-0 z-0">
          <div className="absolute left-1/4 top-0 h-[600px] w-[600px] -translate-y-1/2 rounded-full bg-emerald-500/5 blur-[150px]" />
          <div className="absolute bottom-0 right-1/4 h-[500px] w-[500px] translate-x-1/2 translate-y-1/4 rounded-full bg-cyan-500/5 blur-[150px]" />
        </div>

        {/* Top HUD Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-800/60 bg-[#0a0f1a]/80 px-4 py-3 backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              className="rounded-xl border border-slate-800 bg-slate-900/50 p-2 text-slate-300 transition hover:bg-slate-800 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden text-xs font-medium text-slate-500 sm:flex sm:items-center sm:gap-2">
              <Hexagon className="h-3.5 w-3.5 text-emerald-500" />
              Local-First IndexedDB Workspace
              <span className="text-slate-700">·</span>
              Zero Paid APIs
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Online Status */}
            <div
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold ${
                isOnline
                  ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
                  : 'border-amber-500/20 bg-amber-500/10 text-amber-400'
              }`}
            >
              {isOnline ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{isOnline ? 'Online' : 'Offline Ready'}</span>
            </div>

            {/* Player XP Pill */}
            {profile && (
              <Link
                to="/profile"
                className="group flex items-center gap-2.5 rounded-full border border-slate-800 bg-slate-900/50 py-1 pl-1 pr-3 transition-all hover:border-emerald-500/30 hover:bg-slate-900"
              >
                <AvatarPreviewPixel avatar={profile.avatar} size={24} />
                <span className="hidden text-xs font-bold text-white sm:inline">{profile.username}</span>
                <div className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-black text-emerald-400 border border-emerald-500/20">
                  <Zap className="h-2.5 w-2.5" /> {profile.xp}
                </div>
              </Link>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main className="relative z-10 flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 custom-scrollbar">
          {hydrated ? (
            <Outlet />
          ) : (
            <div className="flex h-[60vh] flex-col items-center justify-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 animate-pulse">
                <Hexagon className="h-8 w-8" />
              </div>
              <div className="text-sm font-bold text-slate-400">Booting Devoria Engine...</div>
              <div className="h-1 w-48 overflow-hidden rounded-full bg-slate-800">
                <div className="h-full w-1/2 animate-[loading_1.5s_ease-in-out_infinite] rounded-full bg-emerald-500" />
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modals & Toasts */}
      <CharacterCreatorModal open={hydrated && !profile} />
      <ToastContainer />

      {/* Custom animations */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: rgba(71, 85, 105, 0.3); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background-color: rgba(71, 85, 105, 0.5); }
        
        @keyframes ping-slow {
          75%, 100% { transform: scale(1.5); opacity: 0; }
        }
        .animate-ping-slow { animation: ping-slow 2s cubic-bezier(0, 0, 0.2, 1) infinite; }
        
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}</style>
    </div>
  );
};