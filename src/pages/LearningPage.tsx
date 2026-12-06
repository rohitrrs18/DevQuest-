import React, { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  BookOpen, 
  CheckCircle2, 
  ChevronLeft, 
  ChevronRight, 
  Code2, 
  FileText, 
  HelpCircle, 
  PlayCircle,
  Scroll,
  Sparkles,
  Trophy,
  NotebookPen,
  Lock
} from 'lucide-react';
import { COURSES } from '@/data/courses';
import { useAppStore } from '@/stores/useAppStore';
import type { CourseDefinition, LessonDefinition } from '@/types';

export const LearningPage: React.FC = () => {
  const { lessonProgress, quizAttempts, markLessonCompleted, saveLessonNotes, submitQuizAttempt } = useAppStore();

  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  // Default to the most recently visited course/lesson if available
  const lastVisited = useMemo(() => {
    const entries = Object.values(lessonProgress).sort((a, b) => b.lastVisitedAt - a.lastVisitedAt);
    return entries[0];
  }, [lessonProgress]);

  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    lastVisited?.courseId ?? COURSES[0].id,
  );
  const selectedCourse: CourseDefinition =
    COURSES.find((c) => c.id === selectedCourseId) ?? COURSES[0];

  const allLessons = useMemo(
    () => selectedCourse.modules.flatMap((m) => m.lessons),
    [selectedCourse],
  );

  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    lastVisited && lastVisited.courseId === selectedCourse.id
      ? lastVisited.lessonId
      : allLessons[0]?.id ?? '',
  );

  const activeLesson: LessonDefinition =
    allLessons.find((l) => l.id === selectedLessonId) ?? allLessons[0];

  const [slideIdx, setSlideIdx] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<{ score: number; passed: boolean; total: number } | null>(null);

  const lessonKey = activeLesson ? `${selectedCourse.id}:${activeLesson.id}` : '';
  const currentProgress = lessonProgress[lessonKey];
  const [notesDraft, setNotesDraft] = useState<string>(currentProgress?.notes ?? '');

  const handleSelectCourse = (courseId: string) => {
    setSelectedCourseId(courseId);
    const c = COURSES.find((x) => x.id === courseId) ?? COURSES[0];
    const first = c.modules[0]?.lessons[0];
    if (first) {
      setSelectedLessonId(first.id);
      setSlideIdx(0);
      setQuizAnswers({});
      setQuizResult(null);
      setNotesDraft(lessonProgress[`${courseId}:${first.id}`]?.notes ?? '');
    }
  };

  const handleSelectLesson = (lesson: LessonDefinition) => {
    setSelectedLessonId(lesson.id);
    setSlideIdx(0);
    setQuizAnswers({});
    setQuizResult(null);
    setNotesDraft(lessonProgress[`${selectedCourse.id}:${lesson.id}`]?.notes ?? '');
  };

  const handleSubmitQuiz = async () => {
    if (!activeLesson?.quiz) return;
    const questions = activeLesson.quiz;
    let correct = 0;
    const answersArr = questions.map((q, idx) => {
      const chosen = quizAnswers[q.id] ?? -1;
      if (chosen === q.correctIndex) correct += 1;
      return idx === -1 ? -1 : chosen;
    });
    const score = Math.round((correct / questions.length) * 100);
    const passed = score >= 60;
    setQuizResult({ score, passed, total: questions.length });
    await submitQuizAttempt({
      id: `qa-${Date.now()}`,
      courseId: selectedCourse.id,
      lessonId: activeLesson.id,
      score,
      totalQuestions: questions.length,
      passed,
      answers: answersArr,
      attemptedAt: Date.now(),
    });
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#06080f] text-slate-200 selection:bg-emerald-500/30">
      
      {/* --- Background Ambience --- */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute left-1/4 top-0 h-[500px] w-[500px] -translate-y-1/2 rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 h-[600px] w-[600px] translate-x-1/2 translate-y-1/4 rounded-full bg-emerald-500/10 blur-[150px]" />
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      <div className="relative z-10 mx-auto max-w-[1600px] p-4 lg:p-6 xl:p-8">
        
        {/* =========================================
            HEADER
            ========================================= */}
        <div 
          className={`mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-md transition-all duration-700 lg:flex-row lg:items-center ${
            isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.2)]">
              <BookOpen className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight">Learning Academy</h1>
              <p className="text-sm text-slate-400">Master the core software engineering disciplines.</p>
            </div>
          </div>
          
          {lastVisited && (
            <button
              onClick={() => {
                setSelectedCourseId(lastVisited.courseId);
                setSelectedLessonId(lastVisited.lessonId);
              }}
              className="group flex items-center justify-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-5 py-2.5 text-xs font-bold text-cyan-300 transition-all hover:bg-cyan-500/20 hover:scale-105"
            >
              <PlayCircle className="h-4 w-4 transition-transform group-hover:scale-110" /> Resume Last Lesson
            </button>
          )}
        </div>

        {/* =========================================
            COURSE SELECTOR (Horizontal Scroll)
            ========================================= */}
        <div className="mb-6 flex gap-3 overflow-x-auto pb-2 custom-scrollbar-horizontal">
          {COURSES.map((course) => {
            const courseLessons = course.modules.flatMap((m) => m.lessons);
            const doneCount = courseLessons.filter(
              (l) => lessonProgress[`${course.id}:${l.id}`]?.completed,
            ).length;
            const isSelected = course.id === selectedCourse.id;

            return (
              <button
                key={course.id}
                onClick={() => handleSelectCourse(course.id)}
                className={`group relative min-w-[240px] shrink-0 overflow-hidden rounded-xl border p-4 text-left transition-all duration-300 ${
                  isSelected
                    ? 'border-cyan-500/50 bg-cyan-500/10 shadow-[0_0_20px_rgba(34,211,238,0.1)]'
                    : 'border-slate-800 bg-slate-900/40 hover:border-slate-700 hover:bg-slate-800/60'
                }`}
              >
                <div className="relative z-10">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className={`rounded px-2 py-0.5 font-bold uppercase tracking-wider ${isSelected ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-800 text-slate-400'}`}>
                      {course.level}
                    </span>
                    <span className={isSelected ? 'text-cyan-300' : 'text-slate-500'}>
                      {doneCount}/{courseLessons.length}
                    </span>
                  </div>
                  <div className={`text-sm font-bold ${isSelected ? 'text-white' : 'text-slate-200'}`}>{course.title}</div>
                  <div className="mt-1 text-[11px] text-slate-400 line-clamp-1">{course.subtitle}</div>
                  
                  {/* Mini Progress Bar */}
                  <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-slate-950/50">
                    <div 
                      className={`h-full rounded-full ${isSelected ? 'bg-cyan-400' : 'bg-slate-600'}`} 
                      style={{ width: `${(doneCount / courseLessons.length) * 100}%` }} 
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* =========================================
            MAIN CONTENT AREA (Split View)
            ========================================= */}
        <div className="grid gap-6 lg:grid-cols-[320px_1fr] items-start">
          
          {/* LEFT SIDEBAR: QUEST BOOK (Modules & Lessons) */}
          <div 
            className={`sticky top-6 flex max-h-[calc(100vh-120px)] flex-col overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/60 backdrop-blur-md transition-all delay-100 duration-700 ${
              isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
            }`}
          >
            <div className="border-b border-slate-800/80 p-4">
              <h2 className="flex items-center gap-2 text-sm font-bold text-white">
                <Scroll className="h-4 w-4 text-emerald-400" /> Quest Book
              </h2>
            </div>
            
            <div className="flex-1 overflow-y-auto p-3 space-y-6 custom-scrollbar">
              {selectedCourse.modules.map((mod, modIdx) => (
                <div key={mod.id}>
                  <h3 className="mb-2 flex items-center gap-2 px-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 text-[10px] text-slate-300">
                      {modIdx + 1}
                    </span>
                    {mod.title}
                  </h3>
                  <div className="space-y-1">
                    {mod.lessons.map((lesson) => {
                      const done = lessonProgress[`${selectedCourse.id}:${lesson.id}`]?.completed;
                      const active = lesson.id === activeLesson?.id;
                      return (
                        <button
                          key={lesson.id}
                          onClick={() => handleSelectLesson(lesson)}
                          className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs transition-all ${
                            active
                              ? 'bg-emerald-500/15 border border-emerald-500/30 text-white shadow-[0_0_10px_rgba(16,185,129,0.1)]'
                              : 'border border-transparent text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                          }`}
                        >
                          <span className="flex items-center gap-3 truncate">
                            <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500 group-hover:text-slate-300'}`}>
                              {lesson.type === 'quiz' ? (
                                <HelpCircle className="h-3.5 w-3.5" />
                              ) : (
                                <FileText className="h-3.5 w-3.5" />
                              )}
                            </div>
                            <span className="truncate font-medium">{lesson.title}</span>
                          </span>
                          {done && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT SIDE: READING PANE (Active Lesson) */}
          {activeLesson && (
            <div 
              className={`relative flex flex-col overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/60 backdrop-blur-md transition-all delay-200 duration-700 ${
                isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
              }`}
            >
              {/* Lesson Header */}
              <div className="border-b border-slate-800/80 bg-slate-900/80 p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 mb-2">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>{selectedCourse.title}</span>
                      <span className="text-slate-600">•</span>
                      <span>{activeLesson.durationMinutes} min read</span>
                    </div>
                    <h2 className="text-2xl font-black text-white">{activeLesson.title}</h2>
                  </div>

                  <div className="flex items-center gap-3">
                    {activeLesson.linkedMissionId && (
                      <Link
                        to={`/studio?mission=${activeLesson.linkedMissionId}`}
                        className="flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-xs font-bold text-cyan-300 transition hover:bg-cyan-500/20"
                      >
                        <Code2 className="h-4 w-4" /> Practice in Studio
                      </Link>
                    )}
                    {activeLesson.type !== 'quiz' && (
                      <button
                        onClick={() => void markLessonCompleted(selectedCourse.id, activeLesson.id, notesDraft)}
                        className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                          currentProgress?.completed
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-lg shadow-emerald-950/50'
                        }`}
                      >
                        {currentProgress?.completed ? (
                          <>Completed <CheckCircle2 className="h-4 w-4" /></>
                        ) : (
                          <>Mark Complete (+25 XP)</>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Lesson Body */}
              <div className="flex-1 p-6 lg:p-8 space-y-8">
                
                {/* Main Text */}
                <div className="prose prose-invert max-w-none prose-p:text-slate-300 prose-p:leading-relaxed">
                  <p className="text-base">{activeLesson.content}</p>
                </div>

                {/* Interactive Slides (Styled as a terminal/datapad) */}
                {activeLesson.slides && activeLesson.slides.length > 0 && (
                  <div className="relative overflow-hidden rounded-xl border border-slate-700 bg-slate-950/80 shadow-inner">
                    {/* Decorative top bar */}
                    <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/50 px-4 py-2">
                      <div className="flex gap-1.5">
                        <div className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                        <div className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
                        <div className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
                      </div>
                      <span className="text-[10px] font-mono text-slate-500">
                        DATA_SLIDE_{slideIdx + 1}.log
                      </span>
                    </div>
                    
                    <div className="p-5">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="text-sm font-bold text-cyan-300">{activeLesson.slides[slideIdx]?.title}</span>
                        <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
                          {slideIdx + 1} / {activeLesson.slides.length}
                        </span>
                      </div>
                      <p className="text-sm text-slate-300 leading-relaxed">{activeLesson.slides[slideIdx]?.body}</p>
                      
                      {activeLesson.slides[slideIdx]?.codeExample && (
                        <pre className="mt-4 overflow-x-auto rounded-lg border border-slate-800 bg-[#0b101b] p-4 font-mono text-xs text-emerald-300">
                          {activeLesson.slides[slideIdx]?.codeExample}
                        </pre>
                      )}
                      
                      <div className="mt-5 flex justify-between items-center">
                        <button
                          disabled={slideIdx === 0}
                          onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                          className="flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:bg-slate-700 disabled:opacity-30"
                        >
                          <ChevronLeft className="h-4 w-4" /> Previous
                        </button>
                        
                        {/* Slide Progress Dots */}
                        <div className="flex gap-1.5">
                          {activeLesson.slides.map((_, i) => (
                            <div key={i} className={`h-1.5 w-1.5 rounded-full ${i === slideIdx ? 'bg-cyan-400' : 'bg-slate-700'}`} />
                          ))}
                        </div>

                        <button
                          disabled={slideIdx >= activeLesson.slides.length - 1}
                          onClick={() => setSlideIdx((i) => Math.min((activeLesson.slides?.length ?? 1) - 1, i + 1))}
                          className="flex items-center gap-1 rounded-lg bg-cyan-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-cyan-500 disabled:opacity-30"
                        >
                          Next <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Static Code Snippet */}
                {activeLesson.codeSnippet && (
                  <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#0b101b]">
                    <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 bg-slate-900/30">
                      <span className="text-xs font-mono text-slate-400">example.js</span>
                      <Code2 className="h-3.5 w-3.5 text-slate-600" />
                    </div>
                    <pre className="overflow-x-auto p-4 font-mono text-xs text-emerald-300">
                      {activeLesson.codeSnippet}
                    </pre>
                  </div>
                )}

                {/* Quiz Section (Gamified) */}
                {activeLesson.type === 'quiz' && activeLesson.quiz && (
                  <div className="rounded-2xl border border-amber-500/30 bg-slate-900/80 overflow-hidden shadow-[0_0_30px_rgba(245,158,11,0.05)]">
                    <div className="border-b border-amber-500/20 bg-amber-500/10 px-6 py-4">
                      <h3 className="flex items-center gap-2 text-sm font-bold text-amber-400">
                        <Trophy className="h-5 w-5" /> Knowledge Check
                      </h3>
                      <p className="mt-1 text-xs text-amber-200/60">Answer all questions to prove your mastery. Score 60% or higher to pass.</p>
                    </div>
                    
                    <div className="p-6 space-y-8">
                      {activeLesson.quiz.map((q, qIdx) => (
                        <div key={q.id} className="space-y-3">
                          <div className="flex items-start gap-3">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-xs font-bold text-slate-300">
                              {qIdx + 1}
                            </span>
                            <div className="text-sm font-semibold text-white pt-0.5">{q.prompt}</div>
                          </div>
                          
                          <div className="ml-9 space-y-2">
                            {q.options.map((opt, optIdx) => {
                              const selected = quizAnswers[q.id] === optIdx;
                              const showCorrect = quizResult && optIdx === q.correctIndex;
                              const showWrong = quizResult && selected && optIdx !== q.correctIndex;
                              
                              let btnClass = 'border-slate-700 bg-slate-800/50 text-slate-300 hover:border-slate-500 hover:bg-slate-800';
                              if (showCorrect) btnClass = 'border-emerald-500/50 bg-emerald-500/20 text-emerald-200';
                              else if (showWrong) btnClass = 'border-rose-500/50 bg-rose-500/20 text-rose-200';
                              else if (selected) btnClass = 'border-cyan-500/50 bg-cyan-500/10 text-white ring-1 ring-cyan-500/50';

                              return (
                                <button
                                  key={optIdx}
                                  onClick={() => !quizResult && setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                                  disabled={!!quizResult}
                                  className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all ${btnClass}`}
                                >
                                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-bold ${
                                    selected ? 'border-current bg-current/20' : 'border-slate-600'
                                  }`}>
                                    {String.fromCharCode(65 + optIdx)}
                                  </span>
                                  <span>{opt}</span>
                                </button>
                              );
                            })}
                          </div>
                          
                          {quizResult && (
                            <div className="ml-9 rounded-lg bg-slate-950/50 p-3 text-xs text-cyan-300/80 border border-slate-800">
                              <strong className="text-cyan-400">Explanation:</strong> {q.explanation}
                            </div>
                          )}
                        </div>
                      ))}

                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
                        {!quizResult ? (
                          <button
                            onClick={handleSubmitQuiz}
                            className="w-full sm:w-auto rounded-xl bg-amber-500 px-8 py-3 text-sm font-black text-slate-950 transition hover:bg-amber-400 hover:scale-105 shadow-lg shadow-amber-900/30"
                          >
                            Submit Answers
                          </button>
                        ) : (
                          <div className="flex items-center gap-4">
                            <div className={`text-2xl font-black ${quizResult.passed ? 'text-emerald-400' : 'text-rose-400'}`}>
                              {quizResult.score}%
                            </div>
                            <div>
                              <div className={`text-sm font-bold ${quizResult.passed ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {quizResult.passed ? 'PASSED (+40 XP)!' : 'FAILED'}
                              </div>
                              <div className="text-xs text-slate-400">
                                {quizResult.passed ? 'Great job, Engineer.' : 'Score >= 60% required to pass.'}
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {quizAttempts.some((a) => a.lessonId === activeLesson.id) && (
                          <div className="text-xs text-slate-500">
                            Personal Best: <strong className="text-slate-300">{Math.max(...quizAttempts.filter((a) => a.lessonId === activeLesson.id).map((a) => a.score))}%</strong>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Notes Section */}
                <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-300">
                      <NotebookPen className="h-4 w-4 text-emerald-400" /> Personal Study Notes
                    </label>
                    <button
                      onClick={() => void saveLessonNotes(selectedCourse.id, activeLesson.id, notesDraft)}
                      className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
                    >
                      Save Notes
                    </button>
                  </div>
                  <textarea
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    onBlur={() => void saveLessonNotes(selectedCourse.id, activeLesson.id, notesDraft)}
                    rows={4}
                    placeholder="Jot down key takeaways, code snippets, or questions here..."
                    className="w-full resize-none rounded-xl border border-slate-700/50 bg-slate-950/50 p-4 text-sm text-slate-200 outline-none transition focus:border-emerald-500/50 focus:bg-slate-950 focus:ring-1 focus:ring-emerald-500/50 custom-scrollbar"
                  />
                </div>

              </div>
            </div>
          )}
        </div>
      </div>

      {/* Custom Scrollbar Styles */}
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
        .custom-scrollbar-horizontal::-webkit-scrollbar {
          height: 6px;
        }
        .custom-scrollbar-horizontal::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar-horizontal::-webkit-scrollbar-thumb {
          background-color: rgba(71, 85, 105, 0.5);
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
};