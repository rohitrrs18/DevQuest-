import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { 
  CheckCircle2, 
  ScrollText, 
  X, 
  Map, 
  User, 
  Compass, 
  ChevronLeft,
  Zap,
  ArrowLeft
} from 'lucide-react';
import { MISSIONS } from '@/data/missions';
import { PhaserWorldCanvas } from '@/game/PhaserWorldCanvas';
import { useAppStore } from '@/stores/useAppStore';

export const WorldPage: React.FC = () => {
  const { gameProgress, missionAttempts, getMissionStatus } = useAppStore();
  
  // UI State
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMinimapOpen, setIsMinimapOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Ensure we only use createPortal on the client side
  useEffect(() => {
    setMounted(true);
    // Prevent body scrolling while in full-screen game mode
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  const regionMissions = MISSIONS.filter((m) => m.regionId === gameProgress.currentRegionId);
  const completedCount = regionMissions.filter(m => missionAttempts[m.id]?.passed).length;
  const progressPercent = regionMissions.length > 0 ? (completedCount / regionMissions.length) * 100 : 0;

  const gameContent = (
    <div className="fixed inset-0 z-[9999] h-screen w-screen overflow-hidden bg-[#06080f] font-sans text-slate-200">
      
      {/* =========================================
          FULL SCREEN WORLD CANVAS
          ========================================= */}
      <div className="absolute inset-0 z-0">
        <PhaserWorldCanvas />
      </div>

      {/* =========================================
          TOP HUD BAR (Immersive Overlay)
          ========================================= */}
      <div className="pointer-events-none absolute left-0 right-0 top-0 z-10 flex items-start justify-between bg-gradient-to-b from-black/90 via-black/50 to-transparent p-4 pb-16">
        
        {/* Left: Back Button & Region Info */}
        <div className="pointer-events-auto flex items-center gap-3">
          {/* Back to Dashboard Button */}
          <Link
            to="/dashboard"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700/50 bg-slate-900/70 text-slate-300 backdrop-blur-md transition hover:bg-slate-800 hover:text-white"
            title="Exit to Dashboard"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>

          <div className="flex items-center gap-3 rounded-xl border border-slate-700/50 bg-slate-900/70 px-4 py-2 shadow-lg backdrop-blur-md">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
              <Compass className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">Logic Village</div>
              <div className="text-[10px] text-slate-400">Region 1 · Safe Zone</div>
            </div>
            <div className="ml-4 h-8 w-px bg-slate-700/50" />
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-slate-400">Region Progress</span>
              <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-slate-800">
                <div 
                  className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Player Status & Menus */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button 
            onClick={() => setIsMinimapOpen(!isMinimapOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700/50 bg-slate-900/70 text-slate-300 backdrop-blur-md transition hover:bg-slate-800 hover:text-white"
            title="Toggle Minimap"
          >
            <Map className="h-5 w-5" />
          </button>
          <Link
            to="/profile"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700/50 bg-slate-900/70 text-slate-300 backdrop-blur-md transition hover:bg-slate-800 hover:text-white"
            title="Profile"
          >
            <User className="h-5 w-5" />
          </Link>
        </div>
      </div>

      {/* =========================================
          FLOATING ACTION PROMPT (Bottom Center)
          ========================================= */}
      <div className="pointer-events-none absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2">
        <div className="flex items-center gap-3 rounded-full border border-slate-700/50 bg-slate-900/80 px-6 py-2.5 shadow-xl backdrop-blur-md">
          <span className="text-xs text-slate-400">Interact</span>
          <div className="flex gap-1.5">
            <kbd className="rounded border border-slate-600 bg-slate-800 px-2 py-1 font-mono text-[10px] text-slate-200 shadow-sm">E</kbd>
            <span className="text-xs text-slate-500">or</span>
            <kbd className="rounded border border-slate-600 bg-slate-800 px-2 py-1 font-mono text-[10px] text-slate-200 shadow-sm">Space</kbd>
          </div>
        </div>
      </div>

      {/* =========================================
          SLIDING QUEST SIDEBAR (Right)
          ========================================= */}
      <div 
        className={`absolute bottom-4 right-4 top-24 z-20 w-[320px] transform transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? 'translate-x-0' : 'translate-x-[calc(100%+16px)]'
        }`}
      >
        <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-700/50 bg-slate-900/90 shadow-2xl backdrop-blur-xl">
          
          {/* Sidebar Header */}
          <div className="flex items-center justify-between border-b border-slate-700/50 bg-slate-800/50 px-4 py-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-white">
              <ScrollText className="h-4 w-4 text-amber-400" /> Region Quests
            </h2>
            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-700 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Sidebar Content */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
            {regionMissions.map((m) => {
              const status = getMissionStatus(m);
              const passed = Boolean(missionAttempts[m.id]?.passed);
              return (
                <Link
                  key={m.id}
                  to={`/studio?mission=${m.id}`}
                  className="group block rounded-xl border border-slate-700/40 bg-slate-800/40 p-3 text-xs transition-all hover:border-emerald-500/40 hover:bg-slate-800/80"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-semibold text-slate-200 group-hover:text-white">{m.title}</span>
                      <div className="mt-1 flex items-center gap-2 text-[10px] text-slate-400">
                        <span className="rounded bg-slate-900/50 px-1.5 py-0.5 text-cyan-400">{m.category}</span>
                        <span className="flex items-center gap-1 text-amber-400/80">
                          <Zap className="h-2.5 w-2.5" /> +{m.reward.xp} XP
                        </span>
                      </div>
                    </div>
                    {passed ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                    ) : (
                      <span className="mt-0.5 rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-bold text-amber-400 uppercase tracking-wider">
                        {status}
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Toggle Sidebar Button (Visible when closed) */}
      {!isSidebarOpen && (
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="absolute right-4 top-24 z-20 flex items-center gap-2 rounded-l-xl border border-r-0 border-slate-700/50 bg-slate-900/90 px-3 py-4 text-xs font-semibold text-slate-300 shadow-xl backdrop-blur-md transition hover:bg-slate-800 hover:text-white"
          style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
        >
          <ChevronLeft className="h-4 w-4 rotate-90" />
          QUESTS
        </button>
      )}

      {/* =========================================
          MINIMAP POPUP (Toggleable)
          ========================================= */}
      {isMinimapOpen && (
        <div className="absolute right-16 top-24 z-30 h-64 w-64 overflow-hidden rounded-2xl border border-slate-700/50 bg-slate-900/90 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-slate-700/50 px-3 py-2">
            <span className="text-xs font-bold text-white">Map</span>
            <button onClick={() => setIsMinimapOpen(false)} className="text-slate-400 hover:text-white">
              <X className="h-3 w-3" />
            </button>
          </div>
          <div className="relative flex h-full items-center justify-center bg-[#1a2e22]">
            {/* Placeholder for actual minimap */}
            <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full border-2 border-emerald-500/20 bg-emerald-900/20">
               <Map className="h-8 w-8 text-emerald-400/50" />
               <span className="mt-2 text-[10px] text-emerald-400/50">Minimap Rendering...</span>
            </div>
            <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 animate-pulse rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
          </div>
        </div>
      )}

      {/* Custom Scrollbar Styles for Sidebar */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: rgba(71, 85, 105, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background-color: rgba(71, 85, 105, 0.8);
        }
      `}</style>
    </div>
  );

  // Use createPortal to render the game outside the main app layout (like a modal)
  if (!mounted) return null;
  return createPortal(gameContent, document.body);
};