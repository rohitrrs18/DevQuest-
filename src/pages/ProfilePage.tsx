import React, { useState, useEffect } from 'react';
import { 
  User, 
  Shield, 
  Trophy, 
  Flame, 
  Target, 
  BookOpen, 
  Award, 
  FolderGit2,
  Sparkles,
  Save,
  Swords
} from 'lucide-react';
import { AvatarPreviewPixel } from '@/components/CharacterCreatorModal';
import { calculateLevelFromXp } from '@/data/progression';
import { useAppStore } from '@/stores/useAppStore';

export const ProfilePage: React.FC = () => {
  const {
    profile,
    gameProgress,
    missionAttempts,
    lessonProgress,
    skills,
    achievements,
    projects,
    updateProfile,
    pushToast,
  } = useAppStore();

  const [username, setUsername] = useState(profile?.username ?? '');
  const [title, setTitle] = useState(profile?.title ?? '');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  if (!profile) return null;

  const levelInfo = calculateLevelFromXp(profile.xp);
  const completedMissions = Object.values(missionAttempts).filter((m) => m.passed).length;
  const completedLessons = Object.values(lessonProgress).filter((l) => l.completed).length;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      username: username.trim() || profile.username,
      title: title.trim() || profile.title,
    });
    pushToast('Profile Updated', 'Hero identity saved locally.', 'info');
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#06080f] text-slate-200 selection:bg-emerald-500/30">
      
      {/* --- Background Ambience --- */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute left-1/4 top-0 h-[600px] w-[600px] -translate-y-1/2 rounded-full bg-amber-500/5 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 h-[500px] w-[500px] translate-x-1/2 translate-y-1/4 rounded-full bg-emerald-500/10 blur-[150px]" />
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      <div className="relative z-10 mx-auto max-w-[1400px] p-6 lg:p-8 space-y-6">
        
        {/* =========================================
            HERO BANNER (Character Sheet Header)
            ========================================= */}
        <div 
          className={`relative overflow-hidden rounded-3xl border border-slate-800/80 bg-slate-900/40 p-6 backdrop-blur-xl transition-all duration-700 ease-out lg:p-8 ${
            isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          {/* Decorative elements */}
          <div className="absolute right-0 top-0 h-full w-1/2 bg-gradient-to-l from-emerald-500/5 to-transparent pointer-events-none" />
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />
          
          <div className="relative z-10 flex flex-col items-center gap-8 md:flex-row md:items-start">
            
            {/* Avatar & Level */}
            <div className="relative shrink-0">
              <div className="relative flex h-40 w-40 items-center justify-center rounded-2xl border-2 border-emerald-500/30 bg-slate-950/80 shadow-[0_0_40px_rgba(16,185,129,0.15)]">
                <AvatarPreviewPixel avatar={profile.avatar} size={128} />
              </div>
              {/* Level Badge */}
              <div className="absolute -bottom-4 -right-4 flex h-14 w-14 flex-col items-center justify-center rounded-xl border-2 border-slate-800 bg-slate-900 shadow-xl">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Lvl</span>
                <span className="text-xl font-black text-emerald-400 leading-none">{levelInfo.level}</span>
              </div>
            </div>

            {/* Identity & Progress */}
            <div className="flex-1 text-center md:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-amber-400 mb-3">
                <Swords className="h-3.5 w-3.5" /> {levelInfo.rank}
              </div>
              <h1 className="text-4xl font-black text-white tracking-tight">{profile.username}</h1>
              <p className="mt-1 text-lg text-emerald-400/80 font-medium">{profile.title}</p>
              
              <div className="mt-6 max-w-md">
                <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-400">Experience Points</span>
                  <span className="text-emerald-400">{profile.xp} / {levelInfo.nextLevelXp} XP</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-950 border border-slate-800/50">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-emerald-400 to-cyan-400 shadow-[0_0_15px_rgba(16,185,129,0.5)] transition-all duration-1000 ease-out"
                    style={{ width: `${levelInfo.progressPercent}%` }}
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-4 text-sm text-slate-400">
                <span className="flex items-center gap-1.5 rounded-lg bg-slate-800/50 px-2.5 py-1">
                  <Flame className="h-4 w-4 text-orange-500" /> {profile.streakDays} Day Streak
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================
            STATS ROW (Glowing Stat Blocks)
            ========================================= */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard 
            icon={<Target className="h-5 w-5 text-cyan-400" />}
            label="Missions Cleared"
            value={completedMissions.toString()}
            delay="delay-100"
            isLoaded={isLoaded}
          />
          <StatCard 
            icon={<BookOpen className="h-5 w-5 text-amber-400" />}
            label="Lessons Learned"
            value={completedLessons.toString()}
            delay="delay-150"
            isLoaded={isLoaded}
          />
          <StatCard 
            icon={<Award className="h-5 w-5 text-indigo-400" />}
            label="Achievements"
            value={achievements.length.toString()}
            delay="delay-200"
            isLoaded={isLoaded}
          />
          <StatCard 
            icon={<FolderGit2 className="h-5 w-5 text-emerald-400" />}
            label="Saved Projects"
            value={projects.length.toString()}
            delay="delay-250"
            isLoaded={isLoaded}
          />
        </div>

        {/* =========================================
            MAIN GRID (Details & Skills)
            ========================================= */}
        <div className="grid gap-6 lg:grid-cols-3">
          
          {/* Edit Hero Form (2 columns wide) */}
          <form
            onSubmit={handleSaveProfile}
            className={`lg:col-span-2 rounded-2xl border border-slate-800/80 bg-slate-900/40 p-6 backdrop-blur-md transition-all delay-300 duration-700 ease-out ${
              isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
            }`}
          >
            <div className="mb-6 flex items-center gap-3 border-b border-slate-800 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800 text-slate-300">
                <User className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Hero Details</h2>
                <p className="text-xs text-slate-400">Customize your identity in Devoria.</p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">Username</label>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-xl border border-slate-700/50 bg-slate-950/50 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-500/50 focus:bg-slate-950 focus:ring-1 focus:ring-emerald-500/50"
                  placeholder="Enter username..."
                />
              </div>
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">Title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-700/50 bg-slate-950/50 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-500/50 focus:bg-slate-950 focus:ring-1 focus:ring-emerald-500/50"
                  placeholder="Enter title..."
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                className="group flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-emerald-950/50 transition-all hover:scale-105 hover:bg-emerald-500"
              >
                <Save className="h-4 w-4 transition-transform group-hover:-translate-y-0.5" />
                Save Changes
              </button>
            </div>
          </form>

          {/* Badges & Skills (1 column wide) */}
          <div 
            className={`rounded-2xl border border-slate-800/80 bg-slate-900/40 p-6 backdrop-blur-md transition-all delay-400 duration-700 ease-out ${
              isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
            }`}
          >
            <div className="mb-6 flex items-center gap-3 border-b border-slate-800 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800 text-amber-400">
                <Trophy className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">Hall of Fame</h2>
                <p className="text-xs text-slate-400">Badges & mastery.</p>
              </div>
            </div>

            {/* Badges */}
            <div className="mb-6">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">Gym Badges</h3>
              <div className="flex flex-wrap gap-2">
                {gameProgress.earnedBadges.length === 0 ? (
                  <div className="flex w-full items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-950/30 py-4 text-xs text-slate-500">
                    No badges earned yet
                  </div>
                ) : (
                  gameProgress.earnedBadges.map((b) => (
                    <div
                      key={b}
                      className="flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.1)]"
                    >
                      <Shield className="h-3.5 w-3.5" />
                      {b}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Top Skills */}
            <div>
              <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <Sparkles className="h-3.5 w-3.5 text-cyan-500" /> Top Skills
              </h3>
              <div className="space-y-3">
                {skills.slice(0, 5).map((s) => (
                  <div key={s.id} className="group">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-300 group-hover:text-white transition-colors">{s.name}</span>
                      <span className="font-mono text-cyan-400">Lv.{s.level}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-950">
                      <div 
                        className="h-full rounded-full bg-gradient-to-r from-cyan-600 to-cyan-400 opacity-70 transition-all group-hover:opacity-100" 
                        style={{ width: `${Math.min(100, Math.round((s.xp / s.maxXp) * 100))}%` }} 
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

// Sub-component for the glowing stat cards
const StatCard = ({ icon, label, value, delay, isLoaded }: { icon: React.ReactNode, label: string, value: string, delay: string, isLoaded: boolean }) => (
  <div className={`group relative overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/40 p-5 backdrop-blur-md transition-all hover:border-slate-700 hover:bg-slate-900/60 ${delay} duration-700 ease-out ${isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
    <div className="absolute right-0 top-0 p-4 opacity-5 transition-opacity group-hover:opacity-10">
      {React.cloneElement(icon as React.ReactElement, { className: 'h-16 w-16' })}
    </div>
    <div className="relative z-10 flex items-center justify-between text-xs font-medium text-slate-400 mb-3">
      <span>{label}</span>
      <div className="rounded-lg bg-slate-800/50 p-1.5">{icon}</div>
    </div>
    <div className="relative z-10 text-3xl font-black text-white">{value}</div>
  </div>
);