import React, { useEffect, useState } from 'react';
import { Award, ShieldCheck, Sparkles, Swords, Backpack, Zap, Hexagon } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';

export const SkillsPage: React.FC = () => {
  const { skills, inventory } = useAppStore();
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#06080f] text-slate-200 selection:bg-cyan-500/30">
      
      {/* --- Background Ambience --- */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute left-0 top-0 h-[500px] w-[500px] -translate-x-1/4 -translate-y-1/4 rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[600px] w-[600px] translate-x-1/4 translate-y-1/4 rounded-full bg-emerald-500/5 blur-[150px]" />
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      <div className="relative z-10 mx-auto max-w-[1400px] p-6 lg:p-8 space-y-8">
        
        {/* =========================================
            HEADER
            ========================================= */}
        <div 
          className={`flex flex-col justify-between gap-4 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 backdrop-blur-md transition-all duration-700 sm:flex-row sm:items-center ${
            isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.2)]">
              <Hexagon className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight">Skill Matrix</h1>
              <p className="text-sm text-slate-400">Your technical competencies grow as you clear missions and defeat Gym Leaders.</p>
            </div>
          </div>
        </div>

        {/* =========================================
            SKILLS GRID
            ========================================= */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {skills.map((sk, idx) => {
            const pct = Math.min(100, Math.round((sk.xp / sk.maxXp) * 100));
            
            return (
              <div 
                key={sk.id} 
                className="group relative overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/40 p-5 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-cyan-500/40 hover:shadow-[0_8px_30px_rgba(34,211,238,0.1)]"
                style={{ 
                  animationDelay: `${idx * 50}ms`,
                  animationFillMode: 'both'
                }}
              >
                {/* Hover Glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                
                <div className="relative z-10">
                  {/* Top Row */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="rounded-lg bg-slate-950/50 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-cyan-300 border border-slate-800">
                      {sk.category}
                    </span>
                    <span className="flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-2 py-1 text-xs font-black text-emerald-400 border border-emerald-500/20">
                      Lv.{sk.level}
                    </span>
                  </div>

                  {/* Skill Name & Icon */}
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-800/80 text-cyan-400">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-white group-hover:text-cyan-200 transition-colors">
                        {sk.name}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-slate-400 line-clamp-2">
                        {sk.description}
                      </p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-5">
                    <div className="flex items-center justify-between text-[11px] font-medium mb-1.5">
                      <span className="text-slate-500">Progress</span>
                      <span className="text-slate-300">{sk.xp} / {sk.maxXp} XP</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-950 border border-slate-800">
                      <div 
                        className="h-full rounded-full bg-gradient-to-r from-cyan-600 to-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)] transition-all duration-1000 ease-out" 
                        style={{ width: `${pct}%` }} 
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* =========================================
            INVENTORY / BADGES SECTION
            ========================================= */}
        <div 
          className={`rounded-2xl border border-slate-800/80 bg-slate-900/40 p-6 backdrop-blur-md transition-all delay-300 duration-700 ease-out ${
            isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          <div className="mb-6 flex items-center gap-3 border-b border-slate-800 pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
              <Backpack className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Collected Loot & Badges</h2>
              <p className="text-xs text-slate-400">
                {inventory.length} item{inventory.length !== 1 ? 's' : ''} acquired from defeating Gym Leaders.
              </p>
            </div>
          </div>

          {inventory.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-700/50 bg-slate-950/30 py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-800/50 mb-3">
                <Swords className="h-8 w-8 text-slate-600" />
              </div>
              <h3 className="text-sm font-bold text-slate-300">Your inventory is empty</h3>
              <p className="mt-1 max-w-xs text-xs text-slate-500">
                Defeat Gym Leaders like Elder Markup, Architect Gridia, and Ranger Closure to collect official Devoria Badges.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {inventory.map((item, idx) => (
                <div
                  key={item.id}
                  className="group relative overflow-hidden rounded-xl border border-amber-500/30 bg-gradient-to-br from-amber-950/20 to-slate-900/40 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-amber-500/50 hover:shadow-[0_8px_30px_rgba(245,158,11,0.15)]"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  {/* Loot Glow */}
                  <div className="absolute right-0 top-0 p-4 opacity-10 transition-opacity group-hover:opacity-20">
                    <Award className="h-16 w-16 text-amber-400" />
                  </div>
                  
                  <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
                        <Zap className="h-4 w-4" />
                      </div>
                      <div className="text-sm font-bold text-amber-300">{item.name}</div>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300/80">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};