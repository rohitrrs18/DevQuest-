import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Lock, Trophy, Sparkles, Target, Flame } from 'lucide-react';
import { ACHIEVEMENTS } from '@/data/progression';
import { useAppStore } from '@/stores/useAppStore';

export const AchievementsPage: React.FC = () => {
  const { achievements } = useAppStore();
  const [isLoaded, setIsLoaded] = useState(false);
  
  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const unlockedMap = new Map(achievements.map((a) => [a.id, a.unlockedAt]));
  const progressPercent = (achievements.length / ACHIEVEMENTS.length) * 100;

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#06080f] text-slate-200 selection:bg-amber-500/30">
      
      {/* --- Background Ambience --- */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute left-0 top-0 h-[500px] w-[500px] -translate-x-1/4 -translate-y-1/4 rounded-full bg-amber-500/10 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[600px] w-[600px] translate-x-1/4 translate-y-1/4 rounded-full bg-emerald-500/5 blur-[150px]" />
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      <div className="relative z-10 mx-auto max-w-[1400px] p-6 lg:p-8 space-y-6">
        
        {/* =========================================
            HEADER & PROGRESS
            ========================================= */}
        <div 
          className={`relative overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 backdrop-blur-md transition-all duration-700 ease-out ${
            isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-amber-500/10 to-transparent pointer-events-none" />
          
          <div className="relative z-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.2)]">
                <Trophy className="h-7 w-7" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-white tracking-tight">Trophy Room</h1>
                <p className="text-sm text-slate-400">Milestones of your journey across Devoria.</p>
              </div>
            </div>

            {/* Progress Indicator */}
            <div className="w-full max-w-xs">
              <div className="flex items-center justify-between text-xs font-semibold mb-2">
                <span className="text-slate-400">Total Unlocked</span>
                <span className="text-amber-400">{achievements.length} / {ACHIEVEMENTS.length}</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-950 border border-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-300 shadow-[0_0_15px_rgba(245,158,11,0.5)] transition-all duration-1000 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* =========================================
            ACHIEVEMENTS GRID
            ========================================= */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {ACHIEVEMENTS.map((def, idx) => {
            const unlockedAt = unlockedMap.get(def.id);
            const isUnlocked = !!unlockedAt;

            return (
              <div
                key={def.id}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-5 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 ${
                  isUnlocked
                    ? 'border-amber-500/30 bg-gradient-to-br from-amber-950/20 to-slate-900/40 hover:border-amber-500/50 hover:shadow-[0_8px_30px_rgba(245,158,11,0.15)]'
                    : 'border-slate-800/60 bg-slate-900/30 opacity-70 grayscale hover:opacity-100 hover:grayscale-0'
                }`}
                style={{ 
                  animationDelay: `${idx * 50}ms`,
                  animationFillMode: 'both'
                }}
              >
                {/* Hover Glow */}
                {isUnlocked && (
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                )}

                <div className="relative z-10">
                  {/* Top Row */}
                  <div className="flex items-center justify-between mb-4">
                    <span className={`rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                      isUnlocked 
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' 
                        : 'bg-slate-800 text-slate-500 border border-slate-700'
                    }`}>
                      {def.category}
                    </span>
                    {isUnlocked ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-400 drop-shadow-[0_0_5px_rgba(16,185,129,0.5)]" />
                    ) : (
                      <Lock className="h-4 w-4 text-slate-600" />
                    )}
                  </div>

                  {/* Icon & Title */}
                  <div className="flex items-start gap-3">
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                      isUnlocked ? 'bg-amber-500/15 text-amber-400' : 'bg-slate-800/50 text-slate-600'
                    }`}>
                      <Award className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className={`text-base font-bold leading-tight ${isUnlocked ? 'text-white' : 'text-slate-400'}`}>
                        {def.title}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400 line-clamp-2">
                        {def.description}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Footer Row */}
                <div className="relative z-10 mt-5 flex items-center justify-between border-t border-slate-800/50 pt-3 text-[11px]">
                  <span className={`flex items-center gap-1 font-bold ${isUnlocked ? 'text-amber-400' : 'text-slate-500'}`}>
                    <Sparkles className="h-3 w-3" /> +{def.xpBonus} XP
                  </span>
                  {isUnlocked ? (
                    <span className="font-medium text-slate-500">
                      {new Date(unlockedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  ) : (
                    <span className="font-medium text-slate-600">Locked</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};