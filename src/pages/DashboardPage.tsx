import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  Flame,
  Gamepad2,
  Lock,
  ScrollText,
  Sparkles,
  TrendingUp,
  ChevronRight,
  Shield,
  Zap,
  Target
} from 'lucide-react';
import { COURSES } from '@/data/courses';
import { MISSIONS } from '@/data/missions';
import { calculateLevelFromXp } from '@/data/progression';
import { REGIONS } from '@/data/regions';
import { useAppStore } from '@/stores/useAppStore';

export const DashboardPage: React.FC = () => {
  const {
    profile,
    gameProgress,
    missionAttempts,
    lessonProgress,
    skills,
    achievements,
    projects,
    dailyQuests,
    getMissionStatus,
  } = useAppStore();

  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Trigger entrance animations
    setIsLoaded(true);
  }, []);

  const levelInfo = calculateLevelFromXp(profile?.xp ?? 0);
  const completedMissions = Object.values(missionAttempts).filter((a) => a.passed).length;
  const completedLessons = Object.values(lessonProgress).filter((l) => l.completed).length;
  const totalLessons = COURSES.reduce(
    (sum, c) => sum + c.modules.reduce((mSum, m) => mSum + m.lessons.length, 0),
    0,
  );
  const nextAvailableMissions = MISSIONS.filter((m) => getMissionStatus(m) !== 'PASSED' && getMissionStatus(m) !== 'LOCKED').slice(0, 4);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#06080f] text-slate-200 selection:bg-emerald-500/30">
      
      {/* --- Background Ambience --- */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute left-0 top-0 h-[500px] w-[500px] -translate-x-1/3 -translate-y-1/3 rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[600px] w-[600px] translate-x-1/4 translate-y-1/4 rounded-full bg-cyan-500/10 blur-[150px]" />
        <div className="absolute left-1/2 top-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/5 blur-[100px]" />
        {/* Subtle Grid */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1600px] p-6 lg:p-8 space-y-6">
        
        {/* =========================================
            HERO BANNER (Player Card)
            ========================================= */}
        <div 
          className={`relative overflow-hidden rounded-3xl border border-slate-800/80 bg-slate-900/40 p-6 backdrop-blur-xl transition-all duration-700 ease-out lg:p-8 ${
            isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          {/* Banner Decorative Elements */}
          <div className="absolute right-0 top-0 h-full w-1/2 bg-gradient-to-l from-emerald-500/10 to-transparent pointer-events-none" />
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-emerald-500/20 blur-3xl" />
          
          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-center gap-6">
              {/* Avatar Ring */}
              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-emerald-500/50 bg-slate-950 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
                <Shield className="h-10 w-10 text-emerald-400" />
                <div className="absolute -bottom-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full border border-slate-700 bg-slate-800 text-[10px] font-bold text-white">
                  {levelInfo.level}
                </div>
              </div>
              
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-emerald-400">
                  <Sparkles className="h-3.5 w-3.5" /> Command Center
                </div>
                <h1 className="mt-1 text-3xl font-black text-white">
                  Welcome back, {profile?.username ?? 'Engineer'}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-slate-400">
                  <span className="flex items-center gap-1.5">
                    Rank: <strong className="text-amber-300">{levelInfo.rank}</strong>
                  </span>
                  <span className="h-1 w-1 rounded-full bg-slate-700" />
                  <span className="flex items-center gap-1.5 text-orange-400">
                    <Flame className="h-4 w-4" /> {profile?.streakDays ?? 1} Day Streak
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3">
              <Link
                to="/world"
                className="group relative flex items-center gap-2 overflow-hidden rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-950/50 transition-all hover:scale-105 hover:bg-emerald-500"
              >
                <Gamepad2 className="h-5 w-5 transition-transform group-hover:-rotate-12" />
                <span className="relative z-10">Enter Devoria</span>
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              </Link>
              <Link
                to="/studio"
                className="group flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-6 py-3 text-sm font-bold text-slate-100 backdrop-blur-sm transition-all hover:scale-105 hover:bg-slate-700 hover:border-cyan-500/50"
              >
                <Code2 className="h-5 w-5 text-cyan-400" />
                <span>Open Studio</span>
              </Link>
            </div>
          </div>
        </div>

        {/* =========================================
            STATS ROW
            ========================================= */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {/* XP Card */}
          <div className="group relative overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/40 p-5 backdrop-blur-md transition-all hover:border-emerald-500/30 hover:bg-slate-900/60">
            <div className="absolute right-0 top-0 p-4 opacity-10 transition-opacity group-hover:opacity-20">
              <TrendingUp className="h-16 w-16 text-emerald-400" />
            </div>
            <div className="relative z-10 flex items-center justify-between text-xs font-medium text-slate-400">
              <span>Total Experience</span>
              <TrendingUp className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="relative z-10 mt-2 text-3xl font-black text-white">{profile?.xp ?? 0} <span className="text-sm font-medium text-slate-500">XP</span></div>
            <div className="relative z-10 mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-950">
              <div 
                className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-all duration-1000 ease-out" 
                style={{ width: `${levelInfo.progressPercent}%` }} 
              />
            </div>
            <div className="relative z-10 mt-2 text-[11px] text-slate-500">
              {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP to next level
            </div>
          </div>

          {/* Missions Card */}
          <div className="group relative overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/40 p-5 backdrop-blur-md transition-all hover:border-cyan-500/30 hover:bg-slate-900/60">
            <div className="absolute right-0 top-0 p-4 opacity-10 transition-opacity group-hover:opacity-20">
              <Target className="h-16 w-16 text-cyan-400" />
            </div>
            <div className="relative z-10 flex items-center justify-between text-xs font-medium text-slate-400">
              <span>Missions Passed</span>
              <ScrollText className="h-4 w-4 text-cyan-400" />
            </div>
            <div className="relative z-10 mt-2 text-3xl font-black text-white">
              {completedMissions} <span className="text-sm font-medium text-slate-500">/ {MISSIONS.length}</span>
            </div>
            <div className="relative z-10 mt-4 flex items-center gap-2">
              <Award className="h-4 w-4 text-amber-400" />
              <span className="text-xs text-slate-300">{gameProgress.earnedBadges.length} Gym Badges</span>
            </div>
          </div>

          {/* Learning Card */}
          <div className="group relative overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/40 p-5 backdrop-blur-md transition-all hover:border-amber-500/30 hover:bg-slate-900/60">
            <div className="absolute right-0 top-0 p-4 opacity-10 transition-opacity group-hover:opacity-20">
              <BookOpen className="h-16 w-16 text-amber-400" />
            </div>
            <div className="relative z-10 flex items-center justify-between text-xs font-medium text-slate-400">
              <span>Learning Progress</span>
              <BookOpen className="h-4 w-4 text-amber-400" />
            </div>
            <div className="relative z-10 mt-2 text-3xl font-black text-white">
              {completedLessons} <span className="text-sm font-medium text-slate-500">/ {totalLessons}</span>
            </div>
            <div className="relative z-10 mt-4 flex items-center gap-2">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-950">
                <div 
                  className="h-full bg-amber-500" 
                  style={{ width: `${totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0}%` }} 
                />
              </div>
            </div>
          </div>

          {/* Achievements Card */}
          <div className="group relative overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/40 p-5 backdrop-blur-md transition-all hover:border-indigo-500/30 hover:bg-slate-900/60">
            <div className="absolute right-0 top-0 p-4 opacity-10 transition-opacity group-hover:opacity-20">
              <Award className="h-16 w-16 text-indigo-400" />
            </div>
            <div className="relative z-10 flex items-center justify-between text-xs font-medium text-slate-400">
              <span>Achievements</span>
              <Award className="h-4 w-4 text-indigo-400" />
            </div>
            <div className="relative z-10 mt-2 text-3xl font-black text-white">{achievements.length}</div>
            <div className="relative z-10 mt-4 text-xs text-slate-400">
              <strong className="text-indigo-300">{projects.filter((p) => p.isPortfolioVisible).length}</strong> Portfolio Projects
            </div>
          </div>
        </div>

        {/* =========================================
            MAIN CONTENT GRID (Quests & Missions)
            ========================================= */}
        <div className="grid gap-6 lg:grid-cols-2">
          
          {/* Daily Quests */}
          <div 
            className={`rounded-2xl border border-slate-800/80 bg-slate-900/40 p-5 backdrop-blur-md transition-all delay-100 duration-700 ease-out ${
              isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
            }`}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                <Flame className="h-4 w-4 text-orange-400" /> Daily Quests
              </h2>
              <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-semibold text-slate-400">Resets Daily</span>
            </div>
            
            <div className="space-y-3">
              {dailyQuests.map((q) => (
                <div
                  key={q.id}
                  className="group relative overflow-hidden rounded-xl border border-slate-800 bg-slate-950/50 p-3.5 transition-all hover:bg-slate-800/50"
                >
                  {/* Progress bar background fill */}
                  <div 
                    className="absolute bottom-0 left-0 top-0 bg-emerald-500/5 transition-all duration-1000" 
                    style={{ width: `${(q.currentCount / q.targetCount) * 100}%` }}
                  />
                  
                  <div className="relative z-10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${q.completed ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
                        {q.completed ? <CheckCircle2 className="h-4 w-4" /> : <Target className="h-4 w-4" />}
                      </div>
                      <div>
                        <div className={`text-sm font-semibold ${q.completed ? 'text-slate-400 line-through' : 'text-white'}`}>
                          {q.title}
                        </div>
                        <div className="text-[11px] text-slate-400">{q.description}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-emerald-400">+{q.xpReward} XP</div>
                      <div className="text-[10px] font-medium text-slate-500">{q.currentCount} / {q.targetCount}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Missions */}
          <div 
            className={`rounded-2xl border border-slate-800/80 bg-slate-900/40 p-5 backdrop-blur-md transition-all delay-200 duration-700 ease-out ${
              isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
            }`}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                <Zap className="h-4 w-4 text-cyan-400" /> Recommended Missions
              </h2>
              <Link to="/missions" className="flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300">
                View all <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
            
            <div className="space-y-2.5">
              {nextAvailableMissions.map((m) => (
                <Link
                  key={m.id}
                  to={`/studio?mission=${m.id}`}
                  className="group flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/50 p-3.5 transition-all hover:border-cyan-500/50 hover:bg-slate-800/50"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-cyan-400 group-hover:bg-cyan-500/20 group-hover:text-cyan-300 transition-colors">
                      <Code2 className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white group-hover:text-cyan-300 transition-colors">{m.title}</div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400">
                        <span className="capitalize">{m.regionId.replace('-', ' ')}</span>
                        <span className="h-1 w-1 rounded-full bg-slate-600" />
                        <span>{m.difficulty}</span>
                      </div>
                    </div>
                  </div>
                  <span className="rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-400 group-hover:bg-emerald-500/20">
                    +{m.reward.xp} XP
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* =========================================
            WORLD MAP PREVIEW
            ========================================= */}
        <div 
          className={`rounded-2xl border border-slate-800/80 bg-slate-900/40 p-5 backdrop-blur-md transition-all delay-300 duration-700 ease-out ${
            isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                <Gamepad2 className="h-4 w-4 text-emerald-400" /> World Map Progression
              </h2>
              <p className="text-xs text-slate-400 mt-1">Explore 13 regions of Devoria. Clear missions to unlock new areas.</p>
            </div>
            <Link to="/world" className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-700">
              Explore Map
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {REGIONS.map((region) => {
              const regionMissions = MISSIONS.filter((m) => m.regionId === region.id);
              const regionPassed = regionMissions.filter((m) => missionAttempts[m.id]?.passed).length;

              return (
                <div
                  key={region.id}
                  className={`relative overflow-hidden rounded-xl border p-4 transition-all ${
                    region.playableInRelease
                      ? 'border-slate-700 bg-slate-950/80 hover:border-emerald-500/40'
                      : 'border-slate-800/50 bg-slate-950/30 opacity-60 grayscale'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500">REGION {region.order}</span>
                    {region.playableInRelease ? (
                      <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-400">
                        Playable
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                        <Lock className="h-2.5 w-2.5" /> Locked
                      </span>
                    )}
                  </div>
                  <div className="mt-2 text-sm font-bold text-white">{region.name}</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">{region.discipline}</div>
                  
                  {regionMissions.length > 0 && (
                    <div className="mt-3 flex items-center gap-2">
                      <div className="h-1 w-full overflow-hidden rounded-full bg-slate-800">
                        <div 
                          className="h-full bg-emerald-500" 
                          style={{ width: `${(regionPassed / regionMissions.length) * 100}%` }} 
                        />
                      </div>
                      <span className="text-[10px] font-semibold text-cyan-300">{regionPassed}/{regionMissions.length}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* =========================================
            SKILL SNAPSHOT
            ========================================= */}
        <div 
          className={`rounded-2xl border border-slate-800/80 bg-slate-900/40 p-5 backdrop-blur-md transition-all delay-400 duration-700 ease-out ${
            isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-white">Developer Skill Tree</h2>
            <Link to="/skills" className="flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300">
              View Inventory <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {skills.slice(0, 4).map((sk) => (
              <div key={sk.id} className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
                <div className="flex items-center justify-between text-sm font-semibold text-white">
                  <span>{sk.name}</span>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-emerald-400">Lv.{sk.level}</span>
                </div>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-600 to-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.4)]"
                    style={{ width: `${Math.min(100, Math.round((sk.xp / sk.maxXp) * 100))}%` }}
                  />
                </div>
                <div className="mt-2 flex justify-between text-[10px] text-slate-500">
                  <span>{sk.xp} XP</span>
                  <span>{sk.maxXp} XP</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};