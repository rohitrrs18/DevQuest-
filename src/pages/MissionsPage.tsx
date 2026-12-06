import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  CheckCircle2, 
  Code2, 
  Lock, 
  Swords, 
  ScrollText, 
  Filter, 
  Zap, 
  Target,
  Shield,
  ChevronRight
} from 'lucide-react';
import { MISSIONS } from '@/data/missions';
import { REGIONS } from '@/data/regions';
import { useAppStore } from '@/stores/useAppStore';
import type { MissionCategory } from '@/types';

export const MissionsPage: React.FC = () => {
  const navigate = useNavigate();
  const { getMissionStatus, missionAttempts, openMissionInStudio } = useAppStore();
  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | MissionCategory>('all');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const filtered = MISSIONS.filter((m) => {
    if (regionFilter !== 'all' && m.regionId !== regionFilter) return false;
    if (categoryFilter !== 'all' && m.category !== categoryFilter) return false;
    return true;
  });

  const bossMissions = MISSIONS.filter((m) => m.isBoss);

  const handleLaunch = async (missionId: string) => {
    await openMissionInStudio(missionId);
    navigate(`/studio?mission=${missionId}`);
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#06080f] text-slate-200 selection:bg-emerald-500/30">
      
      {/* --- Background Ambience --- */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute left-1/4 top-0 h-[500px] w-[500px] -translate-y-1/2 rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 h-[600px] w-[600px] translate-x-1/2 translate-y-1/4 rounded-full bg-amber-500/5 blur-[150px]" />
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      <div className="relative z-10 mx-auto max-w-[1400px] p-6 lg:p-8 space-y-8">
        
        {/* =========================================
            HEADER & FILTERS
            ========================================= */}
        <div 
          className={`flex flex-col justify-between gap-5 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 backdrop-blur-md transition-all duration-700 lg:flex-row lg:items-center ${
            isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
              <ScrollText className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight">Mission Journal</h1>
              <p className="text-sm text-slate-400">
                {MISSIONS.length} quests across Devoria. Prove your code, earn XP, and defeat Gym Leaders.
              </p>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <select
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                className="appearance-none rounded-xl border border-slate-700/50 bg-slate-950/50 py-2.5 pl-10 pr-8 text-sm font-medium text-slate-200 outline-none transition focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
              >
                <option value="all">All Regions</option>
                {REGIONS.slice(0, 4).map((r) => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'all' | MissionCategory)}
              className="appearance-none rounded-xl border border-slate-700/50 bg-slate-950/50 px-4 py-2.5 text-sm font-medium text-slate-200 outline-none transition focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
            >
              <option value="all">All Categories</option>
              <option value="learning">Learning</option>
              <option value="coding">Coding</option>
              <option value="debugging">Debugging</option>
              <option value="boss">Gym Boss</option>
            </select>
          </div>
        </div>

        {/* =========================================
            GYM LEADER BOSSES BANNER
            ========================================= */}
        <section 
          className={`relative overflow-hidden rounded-3xl border border-amber-500/30 bg-gradient-to-br from-amber-950/40 via-slate-900/80 to-slate-900/80 p-6 backdrop-blur-md transition-all delay-100 duration-700 ease-out ${
            isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          {/* Decorative elements */}
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl" />
          
          <div className="relative z-10 mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
              <Swords className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-amber-300 uppercase tracking-wider">Gym Leader Boss Challenges</h2>
              <p className="text-xs text-amber-200/60">Defeat the masters of Devoria to earn exclusive Badges.</p>
            </div>
          </div>

          <div className="relative z-10 grid gap-4 md:grid-cols-3">
            {bossMissions.map((boss) => {
              const passed = Boolean(missionAttempts[boss.id]?.passed);
              const status = getMissionStatus(boss);
              return (
                <div
                  key={boss.id}
                  className="group flex flex-col justify-between rounded-2xl border border-amber-500/30 bg-slate-950/60 p-5 transition-all hover:-translate-y-1 hover:border-amber-500/50 hover:shadow-[0_8px_30px_rgba(245,158,11,0.15)]"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="flex items-center gap-1.5 font-bold text-amber-300">
                        <Shield className="h-3.5 w-3.5" /> {boss.bossData?.leaderName}
                      </span>
                      {passed ? (
                        <span className="flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-0.5 text-emerald-400 font-semibold border border-emerald-500/20">
                          <CheckCircle2 className="h-3 w-3" /> Defeated
                        </span>
                      ) : (
                        <span className="rounded-md bg-slate-800 px-2 py-0.5 text-slate-400 font-medium">{status}</span>
                      )}
                    </div>
                    
                    <h3 className="text-base font-bold text-white group-hover:text-amber-200 transition-colors">{boss.title}</h3>
                    
                    <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                      <span className="rounded-md bg-amber-500/10 px-2 py-1 font-semibold text-amber-300 border border-amber-500/20">
                        Badge: {boss.bossData?.badgeName}
                      </span>
                      <span className="flex items-center gap-1 rounded-md bg-slate-800 px-2 py-1 font-medium text-slate-300">
                        <Zap className="h-3 w-3 text-emerald-400" /> +{boss.reward.xp} XP
                      </span>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => void handleLaunch(boss.id)}
                    className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-black transition-all ${
                      passed 
                        ? 'border border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20' 
                        : 'bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                    }`}
                  >
                    {passed ? 'Replay Boss Battle' : 'Challenge Gym Leader'}
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* =========================================
            STANDARD MISSIONS GRID
            ========================================= */}
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((m, idx) => {
            const status = getMissionStatus(m);
            const attempt = missionAttempts[m.id];
            const isLocked = status === 'LOCKED';

            return (
              <div
                key={m.id}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-5 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 ${
                  attempt?.passed
                    ? 'border-emerald-500/30 bg-emerald-950/10 hover:border-emerald-500/50 hover:shadow-[0_8px_30px_rgba(16,185,129,0.1)]'
                    : isLocked
                      ? 'border-slate-800/60 bg-slate-900/20 opacity-60 grayscale'
                      : 'border-slate-800/80 bg-slate-900/40 hover:border-emerald-500/30 hover:bg-slate-900/60 hover:shadow-[0_8px_30px_rgba(0,0,0,0.5)]'
                }`}
                style={{ 
                  animationDelay: `${idx * 30}ms`,
                  animationFillMode: 'both'
                }}
              >
                {/* Hover Glow */}
                {!isLocked && (
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                )}

                <div className="relative z-10">
                  {/* Top Row: Badges */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-md bg-slate-950/50 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-cyan-400 border border-slate-800">
                        {m.category}
                      </span>
                      <span className="rounded-md bg-slate-800/80 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {m.runtime}
                      </span>
                    </div>
                    
                    <span
                      className={`flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${
                        status === 'PASSED'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : status === 'LOCKED'
                            ? 'bg-slate-800 text-slate-500'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}
                    >
                      {status === 'PASSED' && <CheckCircle2 className="h-3 w-3" />}
                      {status === 'LOCKED' && <Lock className="h-3 w-3" />}
                      {status === 'AVAILABLE' && <Target className="h-3 w-3" />}
                      {status}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white group-hover:text-emerald-200 transition-colors">{m.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400 line-clamp-2">{m.description}</p>
                </div>

                {/* Footer: Rewards & Action */}
                <div className="relative z-10 mt-5 flex items-center justify-between border-t border-slate-800/80 pt-4">
                  <div className="flex items-center gap-3 text-xs">
                    <span className="flex items-center gap-1 font-bold text-emerald-400">
                      <Zap className="h-3.5 w-3.5" /> +{m.reward.xp} XP
                    </span>
                    {attempt && attempt.score > 0 && (
                      <span className="rounded-md bg-slate-800/80 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                        Best: {attempt.score}%
                      </span>
                    )}
                  </div>

                  <button
                    disabled={isLocked}
                    onClick={() => void handleLaunch(m.id)}
                    className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                      isLocked
                        ? 'cursor-not-allowed bg-slate-800 text-slate-500'
                        : attempt?.passed
                          ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                          : 'bg-emerald-600 text-white hover:bg-emerald-500 hover:shadow-lg hover:shadow-emerald-900/50'
                    }`}
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    {attempt?.passed ? 'Review Code' : isLocked ? 'Locked' : 'Start Mission'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};