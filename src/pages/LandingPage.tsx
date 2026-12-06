import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Compass, Gamepad2, Sparkles, Swords, Zap } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';

export const LandingPage: React.FC = () => {
  const { profile } = useAppStore();
  const [isLoaded, setIsLoaded] = useState(false);
  const [particles, setParticles] = useState<Array<{ id: number; left: string; delay: string; duration: string; size: string }>>([]);

  useEffect(() => {
    // Trigger entrance animations after mount
    setIsLoaded(true);

    // Generate floating particle data once
    const newParticles = Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 5}s`,
      duration: `${5 + Math.random() * 10}s`,
      size: `${1 + Math.random() * 3}px`,
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#06080f] text-white">
      {/* ---- Animated Background ---- */}
      <div className="pointer-events-none absolute inset-0">
        {/* Pulsing radial glows */}
        <div className="absolute left-1/4 top-0 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 animate-pulse-slow rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 h-[500px] w-[500px] translate-x-1/2 translate-y-1/2 animate-pulse-slower rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute left-1/2 top-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 animate-pulse rounded-full bg-purple-500/5 blur-[100px]" />

        {/* Star field / particles */}
        {particles.map((p) => (
          <div
            key={p.id}
            className="absolute bottom-0 animate-float-up rounded-full bg-emerald-300/40"
            style={{
              left: p.left,
              width: p.size,
              height: p.size,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          />
        ))}

        {/* Subtle grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
            backgroundSize: '50px 50px',
          }}
        />
      </div>

      {/* ---- Header ---- */}
      <header
        className={`relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6 transition-all duration-1000 ease-out ${
          isLoaded ? 'translate-y-0 opacity-100' : '-translate-y-8 opacity-0'
        }`}
      >
        <div className="group flex items-center gap-3">
          <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12">
            <Compass className="h-6 w-6 animate-spin-slow" />
            <span className="absolute inset-0 animate-ping-slow rounded-xl bg-emerald-500/20" />
          </div>
          <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-2xl font-black tracking-widest text-transparent">
            DEVQUEST
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            className="rounded-lg border border-slate-700/80 px-5 py-2.5 text-xs font-semibold text-slate-300 transition-all duration-300 hover:scale-105 hover:border-emerald-500/50 hover:bg-slate-800/50 hover:text-white"
          >
            Dashboard
          </Link>
          <Link
            to="/world"
            className="group relative overflow-hidden rounded-lg bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white transition-all duration-300 hover:scale-105 hover:bg-emerald-500 hover:shadow-lg hover:shadow-emerald-500/30"
          >
            <span className="relative z-10">{profile ? 'Continue Quest' : 'Enter Devoria'}</span>
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
          </Link>
        </div>
      </header>

      {/* ---- Hero ---- */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-20 text-center">
        <div
          className={`transition-all delay-200 duration-1000 ease-out ${
            isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          {/* Badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-300 shadow-lg shadow-emerald-900/30 backdrop-blur-sm">
            <Sparkles className="h-4 w-4 animate-pulse text-emerald-400" />
            <span className="tracking-wide">A 16-Bit Coding Adventure</span>
          </div>

          {/* Title */}
          <h1 className="mx-auto max-w-4xl text-5xl font-black leading-tight tracking-tight sm:text-6xl lg:text-7xl">
            <span className="block text-white drop-shadow-[0_0_30px_rgba(16,185,129,0.3)]">
              Code. Battle.
            </span>
            <span className="mt-2 block bg-gradient-to-r from-emerald-400 via-cyan-400 to-emerald-400 bg-[length:200%_auto] bg-clip-text text-transparent animate-gradient">
              Level Up.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
            Dive into Devoria — a pixel-art RPG where you write real code, defeat Gym Leaders,
            and become a legendary developer. No tutorials, just quests.
          </p>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              to="/world"
              className="group relative flex items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-10 py-4 text-base font-bold text-white shadow-xl shadow-emerald-950/60 transition-all duration-300 hover:scale-105 hover:shadow-emerald-500/40"
            >
              <Gamepad2 className="h-5 w-5 transition-transform duration-300 group-hover:-rotate-12" />
              <span className="relative z-10">Start Adventure</span>
              {/* Shine sweep */}
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              {/* Glow ring */}
              <span className="absolute inset-0 rounded-2xl ring-2 ring-emerald-400/0 transition-all duration-300 group-hover:ring-emerald-400/50" />
            </Link>

            <Link
              to="/studio"
              className="group flex items-center gap-3 rounded-2xl border-2 border-slate-700/80 bg-slate-900/60 px-8 py-4 text-base font-bold text-slate-200 backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:border-cyan-500/50 hover:bg-slate-800/80 hover:text-white hover:shadow-lg hover:shadow-cyan-500/20"
            >
              <Swords className="h-5 w-5 text-cyan-400 transition-transform duration-300 group-hover:rotate-12" />
              <span>Enter Studio</span>
            </Link>
          </div>

          {/* Quick stats / badges */}
          <div className="mt-14 flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-slate-500">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-emerald-500" />
              <span>24+ Missions</span>
            </div>
            <div className="h-1 w-1 rounded-full bg-slate-700" />
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-cyan-500" />
              <span>6 Gym Badges</span>
            </div>
            <div className="h-1 w-1 rounded-full bg-slate-700" />
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-purple-400" />
              <span>3 Villages to Explore</span>
            </div>
          </div>
        </div>

        {/* Floating terminal-style hint at bottom */}
        <div
          className={`absolute bottom-6 left-1/2 -translate-x-1/2 transition-all delay-700 duration-1000 ease-out ${
            isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          <div className="flex items-center gap-2 rounded-full border border-slate-800/60 bg-slate-900/40 px-5 py-2 font-mono text-[11px] text-slate-500 backdrop-blur-sm">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            <span>Press</span>
            <kbd className="rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-slate-300">WASD</kbd>
            <span>to move</span>
            <span className="mx-1 text-slate-700">|</span>
            <kbd className="rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-slate-300">E</kbd>
            <span>to interact</span>
          </div>
        </div>
      </main>

      {/* ---- Custom keyframes injected via style tag for portability ---- */}
      <style>{`
        @keyframes float-up {
          0% { transform: translateY(0) translateX(0); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(-100vh) translateX(30px); opacity: 0; }
        }
        @keyframes gradient-shift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes ping-slow {
          0% { transform: scale(1); opacity: 0.5; }
          75%, 100% { transform: scale(1.6); opacity: 0; }
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 0.8; }
        }
        @keyframes pulse-slower {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.7; }
        }
        .animate-float-up {
          animation-name: float-up;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }
        .animate-gradient {
          animation: gradient-shift 6s ease infinite;
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
        .animate-ping-slow {
          animation: ping-slow 3s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
        .animate-pulse-slow {
          animation: pulse-slow 6s ease-in-out infinite;
        }
        .animate-pulse-slower {
          animation: pulse-slower 8s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};