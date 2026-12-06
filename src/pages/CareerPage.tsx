import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Briefcase, 
  CheckCircle2, 
  Code2, 
  MessageSquareWarning, 
  Building2, 
  ArrowRight,
  Zap,
  Clock,
  Sparkles,
  AlertTriangle
} from 'lucide-react';
import { CAREER_TASKS } from '@/data/careerTasks';
import { useAppStore } from '@/stores/useAppStore';

export const CareerPage: React.FC = () => {
  const navigate = useNavigate();
  const { careerSimulations, openCareerInStudio } = useAppStore();
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const handleOpen = async (taskId: string) => {
    await openCareerInStudio(taskId);
    navigate(`/studio?career=${taskId}`);
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#06080f] text-slate-200 selection:bg-indigo-500/30">
      
      {/* --- Background Ambience --- */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute left-0 top-0 h-[500px] w-[500px] -translate-x-1/4 -translate-y-1/4 rounded-full bg-indigo-500/10 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[600px] w-[600px] translate-x-1/4 translate-y-1/4 rounded-full bg-emerald-500/5 blur-[150px]" />
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      <div className="relative z-10 mx-auto max-w-[1400px] p-6 lg:p-8 space-y-6">
        
        {/* =========================================
            HEADER
            ========================================= */}
        <div 
          className={`flex flex-col justify-between gap-4 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 backdrop-blur-md transition-all duration-700 sm:flex-row sm:items-center ${
            isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.2)]">
              <Briefcase className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight">Client Hub</h1>
              <p className="text-sm text-slate-400">
                Take on freelance briefs, startup sprints, on-call tickets, and technical interviews.
              </p>
            </div>
          </div>
        </div>

        {/* =========================================
            CAREER TASKS GRID
            ========================================= */}
        <div className="grid gap-6 lg:grid-cols-2">
          {CAREER_TASKS.map((task, idx) => {
            const sim = careerSimulations[task.id];
            const stage = sim?.stage ?? 'BRIEFED';
            const isDelivered = stage === 'DELIVERED';
            const isChangeRequest = stage === 'CHANGE_REQUEST';

            return (
              <div
                key={task.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/40 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500/40 hover:bg-slate-900/60 hover:shadow-[0_8px_30px_rgba(0,0,0,0.5)]"
                style={{ 
                  animationDelay: `${idx * 100}ms`,
                  animationFillMode: 'both'
                }}
              >
                {/* Hover Glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                <div className="relative z-10 p-6">
                  {/* Top Row: Badges */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="flex items-center gap-1.5 rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                      <Building2 className="h-3.5 w-3.5" /> {task.mode}
                    </span>
                    
                    <span
                      className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border ${
                        isDelivered
                          ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
                          : isChangeRequest
                            ? 'border-amber-500/30 bg-amber-500/10 text-amber-400 animate-pulse'
                            : 'border-slate-700 bg-slate-800 text-slate-400'
                      }`}
                    >
                      {isDelivered ? <CheckCircle2 className="h-3 w-3" /> : isChangeRequest ? <AlertTriangle className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                      {stage.replace('_', ' ')}
                    </span>
                  </div>

                  {/* Title & Role */}
                  <h2 className="text-xl font-bold text-white group-hover:text-indigo-200 transition-colors">
                    {task.title}
                  </h2>
                  <div className="mt-1 flex items-center gap-2 text-sm font-medium text-cyan-400/80">
                    {task.clientOrCompany} <span className="h-1 w-1 rounded-full bg-slate-600" /> {task.roleTitle}
                  </div>
                  
                  {/* Brief */}
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">
                    {task.brief}
                  </p>

                  {/* Checklist */}
                  <ul className="mt-4 space-y-2">
                    {task.tasksChecklist.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                        <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
                        {item}
                      </li>
                    ))}
                  </ul>

                  {/* Change Request Alert */}
                  {isChangeRequest && (
                    <div className="mt-5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4">
                      <div className="flex items-center gap-2 font-bold text-amber-400 text-sm">
                        <MessageSquareWarning className="h-4 w-4" /> Pending Client Change Request
                      </div>
                      <p className="mt-1.5 text-xs text-amber-200/80 leading-relaxed">
                        {task.changeRequest.clientMessage}
                      </p>
                    </div>
                  )}

                  {/* Client Log */}
                  {sim?.clientFeedback && sim.clientFeedback.length > 0 && (
                    <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/50 p-3">
                      <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">Recent Client Log</div>
                      <div className="space-y-1.5">
                        {sim.clientFeedback.slice(-2).map((msg, i) => (
                          <div key={i} className="flex gap-2 text-xs text-slate-400">
                            <span className="text-slate-600">›</span> {msg}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* =========================================
                    FOOTER: Tech & Actions
                    ========================================= */}
                <div className="relative z-10 mt-auto border-t border-slate-800/80 bg-slate-900/40 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-1.5">
                    {task.technologies.map((t) => (
                      <span key={t} className="rounded-md bg-slate-800 px-2 py-1 text-[10px] font-medium text-slate-300">
                        {t}
                      </span>
                    ))}
                  </div>

                  <button
                    onClick={() => void handleOpen(task.id)}
                    className={`group/btn flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold transition-all ${
                      isDelivered 
                        ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                        : isChangeRequest
                          ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                          : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.3)]'
                    }`}
                  >
                    {isDelivered ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" /> Delivered (+{task.rewardXp} XP)
                      </>
                    ) : (
                      <>
                        <Code2 className="h-4 w-4 transition-transform group-hover/btn:scale-110" />
                        {isChangeRequest ? 'Handle Change Request' : 'Open Assignment'}
                      </>
                    )}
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