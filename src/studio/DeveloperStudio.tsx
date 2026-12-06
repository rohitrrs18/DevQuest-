import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Eye,
  FileText,
  Lightbulb,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Save,
  Send,
  Square,
  Swords,
  Terminal,
  Trophy,
  XCircle,
} from 'lucide-react';
import { getMissionById } from '@/data/missions';
import { getCareerTaskById } from '@/data/careerTasks';
import { evaluateProjectSubmission } from '@/missions/evaluation/evaluator';
import { useAppStore } from '@/stores/useAppStore';
import { MonacoEditorPane } from '@/studio/editor/MonacoEditorPane';
import { FileExplorer } from '@/studio/explorer/FileExplorer';
import { SandboxedPreview } from '@/studio/preview/SandboxedPreview';
import { buildSandboxedPreviewHtml } from '@/studio/runner/htmlPreviewBuilder';
import { runInJsWorker } from '@/studio/runner/jsWorkerRunner';
import { runPythonCode } from '@/studio/runner/pythonRunner';
import { runSqlQuery, type SqlExecutionResult } from '@/studio/runner/sqlRunner';
import type { ProjectFileItem, SubmissionRecord } from '@/types';

interface ConsoleEntry {
  id: string;
  level: 'log' | 'info' | 'warn' | 'error' | 'system';
  message: string;
  timestamp: string;
}

export const DeveloperStudio: React.FC = () => {
  const {
    projects,
    activeProjectId,
    activeProjectFiles,
    missionAttempts,
    careerSimulations,
    settings,
    loadProjectFiles,
    saveProjectFile,
    createProjectFile,
    renameProjectFile,
    deleteProjectFile,
    resetMissionProject,
    recordMissionSubmission,
    recordCareerSubmission,
    unlockMissionHint,
    createScratchProject,
    pushToast,
  } = useAppStore();

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) ?? null,
    [projects, activeProjectId],
  );
  const linkedMission = activeProject?.missionId ? getMissionById(activeProject.missionId) : undefined;
  const linkedCareer = activeProject?.careerTaskId
    ? getCareerTaskById(activeProject.careerTaskId)
    : undefined;
  const careerSim = linkedCareer ? careerSimulations[linkedCareer.id] : undefined;

  const [openTabIds, setOpenTabIds] = useState<string[]>([]);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [draftContents, setDraftContents] = useState<Record<string, string>>({});

  const [rightTab, setRightTab] = useState<'preview' | 'requirements' | 'hints'>('preview');
  const [bottomTab, setBottomTab] = useState<'console' | 'tests'>('console');
  const [consoleLogs, setConsoleLogs] = useState<ConsoleEntry[]>([]);
  const [sqlResult, setSqlResult] = useState<SqlExecutionResult | null>(null);
  const [previewKey, setPreviewKey] = useState(1);
  const [previewDoc, setPreviewDoc] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastSubmission, setLastSubmission] = useState<SubmissionRecord | null>(null);
  const [showBossModal, setShowBossModal] = useState<'intro' | 'victory' | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Resizable panel dimensions
  const [leftWidth, setLeftWidth] = useState(220);
  const [rightWidth, setRightWidth] = useState(380);
  const [bottomHeight, setBottomHeight] = useState(200);

  const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync tabs & initial preview when active project changes
  useEffect(() => {
    if (activeProjectFiles.length === 0) {
      setOpenTabIds([]);
      setActiveFileId(null);
      setDraftContents({});
      return;
    }
    const nextDrafts: Record<string, string> = {};
    for (const f of activeProjectFiles) {
      nextDrafts[f.id] = f.content;
    }
    setDraftContents(nextDrafts);
    setOpenTabIds(activeProjectFiles.map((f) => f.id));
    setActiveFileId((prev) =>
      prev && activeProjectFiles.some((f) => f.id === prev) ? prev : activeProjectFiles[0].id,
    );
    setLastSubmission(null);
    setSqlResult(null);

    if (activeProject?.runtime === 'web') {
      setPreviewDoc(buildSandboxedPreviewHtml(activeProjectFiles));
      setRightTab('preview');
    } else {
      setRightTab(linkedMission || linkedCareer ? 'requirements' : 'preview');
    }
    if (linkedMission?.isBoss && !missionAttempts[linkedMission.id]?.passed) {
      setShowBossModal('intro');
    } else {
      setShowBossModal(null);
    }
  }, [activeProjectId]);

  // Keep open tabs aligned if files are created/deleted
  useEffect(() => {
    setOpenTabIds((prev) => {
      const valid = prev.filter((id) => activeProjectFiles.some((f) => f.id === id));
      for (const f of activeProjectFiles) {
        if (!valid.includes(f.id)) valid.push(f.id);
      }
      return valid;
    });
    if (activeFileId && !activeProjectFiles.some((f) => f.id === activeFileId)) {
      setActiveFileId(activeProjectFiles[0]?.id ?? null);
    }
  }, [activeProjectFiles]);

  const effectiveFiles: ProjectFileItem[] = useMemo(
    () =>
      activeProjectFiles.map((f) => ({
        ...f,
        content: draftContents[f.id] ?? f.content,
      })),
    [activeProjectFiles, draftContents],
  );

  const activeFile = effectiveFiles.find((f) => f.id === activeFileId) ?? null;

  const appendLog = useCallback((level: ConsoleEntry['level'], message: string) => {
    setConsoleLogs((prev) => [
      ...prev.slice(-150),
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        level,
        message,
        timestamp: new Date().toLocaleTimeString(),
      },
    ]);
  }, []);

  const handleSaveAll = useCallback(async () => {
    for (const f of effectiveFiles) {
      const stored = activeProjectFiles.find((sf) => sf.id === f.id);
      if (stored && stored.content !== f.content) {
        await saveProjectFile(f);
      }
    }
  }, [effectiveFiles, activeProjectFiles, saveProjectFile]);

  const handleCodeChange = (newValue: string) => {
    if (!activeFile) return;
    setDraftContents((prev) => ({ ...prev, [activeFile.id]: newValue }));

    if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
    autosaveTimerRef.current = setTimeout(() => {
      void saveProjectFile({ ...activeFile, content: newValue });
    }, settings.autosaveIntervalMs);
  };

  const handleRun = async () => {
    if (!activeProject) return;
    await handleSaveAll();
    setIsRunning(true);
    setBottomTab('console');
    setConsoleLogs([]);
    appendLog('system', `Running ${activeProject.title} (${activeProject.runtime})...`);

    try {
      if (activeProject.runtime === 'web') {
        setPreviewDoc(buildSandboxedPreviewHtml(effectiveFiles));
        setPreviewKey((k) => k + 1);
        setRightTab('preview');
      } else if (activeProject.runtime === 'javascript' || activeProject.runtime === 'typescript') {
        const isTs =
          activeProject.runtime === 'typescript' ||
          effectiveFiles.some((f) => f.language === 'typescript');
        const combined = effectiveFiles
          .filter((f) => f.language === 'javascript' || f.language === 'typescript')
          .map((f) => f.content)
          .join('\n');
        const res = await runInJsWorker(combined, { isTypeScript: isTs });
        for (const l of res.logs) appendLog(l.level, l.message);
        if (res.error) appendLog('error', res.error);
        appendLog('system', `Finished in ${res.durationMs}ms.`);
      } else if (activeProject.runtime === 'sql') {
        const sqlFile = effectiveFiles.find((f) => f.language === 'sql') ?? effectiveFiles[0];
        const res = await runSqlQuery(sqlFile?.content ?? '');
        setSqlResult(res);
        setRightTab('preview');
        if (res.error) {
          appendLog('error', res.error);
        } else {
          appendLog('info', `SQL query returned ${res.rows.length} row(s) in ${res.durationMs}ms.`);
        }
      } else if (activeProject.runtime === 'python') {
        const pyFile = effectiveFiles.find((f) => f.language === 'python') ?? effectiveFiles[0];
        const res = await runPythonCode(pyFile?.content ?? '');
        for (const line of res.stdout) appendLog('log', line);
        if (res.error) appendLog('error', res.error);
        appendLog('system', `Python finished in ${res.durationMs}ms.`);
      }
    } finally {
      setIsRunning(false);
    }
  };

  const handleStop = () => {
    setIsRunning(false);
    setPreviewDoc('<!doctype html><html><body style="background:#0b101b;color:#94a3b8;font-family:sans-serif;padding:24px;">Execution stopped.</body></html>');
    setPreviewKey((k) => k + 1);
    appendLog('system', 'Execution stopped by user.');
  };

  const handleSubmit = async () => {
    if (!activeProject) return;
    await handleSaveAll();
    await handleRun();

    const missionTests = linkedMission?.acceptanceTests;
    const careerTests = linkedCareer
      ? careerSim?.stage === 'CHANGE_REQUEST' || careerSim?.stage === 'DELIVERED'
        ? [...linkedCareer.acceptanceTests, linkedCareer.changeRequest.additionalTest]
        : linkedCareer.acceptanceTests
      : undefined;

    const testsToRun = missionTests ?? careerTests;
    if (!testsToRun) {
      pushToast('Saved!', 'Sandbox project saved locally to IndexedDB.', 'info');
      return;
    }

    setIsSubmitting(true);
    try {
      const submission = await evaluateProjectSubmission({
        missionId: linkedMission?.id ?? linkedCareer?.id ?? activeProject.id,
        projectId: activeProject.id,
        files: effectiveFiles,
        tests: testsToRun,
      });
      setLastSubmission(submission);
      setBottomTab('tests');

      if (linkedMission) {
        await recordMissionSubmission(submission, linkedMission);
        if (submission.passed && linkedMission.isBoss) {
          setShowBossModal('victory');
        }
      } else if (linkedCareer) {
        await recordCareerSubmission(linkedCareer.id, submission.passed, submission.score);
      }

      if (submission.passed) {
        appendLog('info', `SUBMISSION PASSED (${submission.score}%)`);
      } else {
        appendLog('error', `Submission scored ${submission.score}%. Fix failing checks and retry.`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const startResize = (
    axis: 'left' | 'right' | 'bottom',
    startClient: number,
    initialSize: number,
  ) => {
    const onMove = (ev: MouseEvent) => {
      const delta = (axis === 'bottom' ? ev.clientY : ev.clientX) - startClient;
      if (axis === 'left') setLeftWidth(Math.max(150, Math.min(360, initialSize + delta)));
      if (axis === 'right') setRightWidth(Math.max(260, Math.min(600, initialSize - delta)));
      if (axis === 'bottom') setBottomHeight(Math.max(120, Math.min(360, initialSize - delta)));
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const handleCreateSandbox = async () => {
    const title = `Sandbox ${projects.length + 1}`;
    await createScratchProject(title, 'web');
  };

  if (!activeProject) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/70 p-10 text-center">
        <Terminal className="mb-3 h-10 w-10 text-emerald-400" />
        <h2 className="text-lg font-bold text-white">No Active Studio Project</h2>
        <p className="mt-1 max-w-md text-sm text-slate-400">
          Accept a quest from an NPC, pick a mission, or spin up a fresh multi-file Web/JS/SQL/Python sandbox.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => createScratchProject('Web Sandbox', 'web')}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            New HTML/CSS/JS Sandbox
          </button>
          <button
            onClick={() => createScratchProject('JS Sandbox', 'javascript')}
            className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            New JavaScript Sandbox
          </button>
          <button
            onClick={() => createScratchProject('SQL Sandbox', 'sql')}
            className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            New SQLite Sandbox
          </button>
        </div>
      </div>
    );
  }

  const unlockedHintsCount = linkedMission ? missionAttempts[linkedMission.id]?.unlockedHints ?? 0 : 0;

  return (
    <div
      className={`flex flex-col overflow-hidden border border-slate-800 bg-[#0b101b] ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none' : 'h-[calc(100vh-8.5rem)] min-h-[560px] rounded-xl'
      }`}
    >
      {/* IDE Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-3 py-2">
        <div className="flex items-center gap-2">
          <select
            aria-label="Active Project"
            value={activeProject.id}
            onChange={(e) => void loadProjectFiles(e.target.value)}
            className="max-w-[230px] rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs font-medium text-slate-100 outline-none"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
          <button
            onClick={handleCreateSandbox}
            className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-700"
          >
            + Sandbox
          </button>
          {linkedMission?.isBoss && (
            <span className="flex items-center gap-1 rounded bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-300">
              <Swords className="h-3 w-3" /> Boss Trial
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={handleRun}
            disabled={isRunning}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-60"
          >
            <Play className="h-3.5 w-3.5" /> Run
          </button>
          <button
            onClick={handleStop}
            className="flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-700"
          >
            <Square className="h-3 w-3" /> Stop
          </button>
          <button
            onClick={() => {
              void handleSaveAll();
              pushToast('Saved', 'Project files persisted to IndexedDB.', 'info');
            }}
            className="flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200 hover:bg-slate-700"
          >
            <Save className="h-3.5 w-3.5" /> Save
          </button>
          {linkedMission && (
            <button
              onClick={() => void resetMissionProject(linkedMission.id)}
              className="flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-700"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          )}
          {(linkedMission || linkedCareer) && (
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex items-center gap-1.5 rounded-lg bg-cyan-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-cyan-500 disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" /> {isSubmitting ? 'Grading...' : 'Submit'}
            </button>
          )}
          <button
            onClick={() => setIsFullscreen((f) => !f)}
            title="Toggle Fullscreen"
            className="rounded-lg bg-slate-800 p-1.5 text-slate-300 hover:bg-slate-700"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Main 3-column IDE workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* LEFT: Explorer */}
        <div style={{ width: leftWidth }} className="hidden shrink-0 border-r border-slate-800 md:block">
          <FileExplorer
            files={effectiveFiles}
            activeFileId={activeFileId}
            onSelectFile={setActiveFileId}
            onCreateFile={(path, lang) => void createProjectFile(activeProject.id, path, lang, '')}
            onRenameFile={(id, nextPath) => void renameProjectFile(id, nextPath)}
            onDeleteFile={(id) => void deleteProjectFile(id)}
          />
        </div>

        {/* Left Resize Handle */}
        <div
          onMouseDown={(e) => startResize('left', e.clientX, leftWidth)}
          className="hidden w-1 cursor-col-resize bg-transparent hover:bg-cyan-500/50 md:block"
        />

        {/* CENTER: Tabs + Monaco + Bottom Console/Tests */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* File Tabs */}
          <div className="flex items-center overflow-x-auto border-b border-slate-800 bg-slate-900/70">
            {openTabIds
              .map((id) => effectiveFiles.find((f) => f.id === id))
              .filter((f): f is ProjectFileItem => Boolean(f))
              .map((file) => (
                <button
                  key={file.id}
                  onClick={() => setActiveFileId(file.id)}
                  className={`flex items-center gap-2 border-r border-slate-800 px-3 py-1.5 font-mono text-xs transition ${
                    file.id === activeFileId
                      ? 'border-t-2 border-t-emerald-400 bg-[#1e1e1e] text-white'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                  }`}
                >
                  <span>{file.path}</span>
                </button>
              ))}
          </div>

          {/* Monaco Code Editor */}
          <div className="min-h-0 flex-1">
            <MonacoEditorPane
              file={activeFile}
              fontSize={settings.editorFontSize}
              tabSize={settings.editorTabSize}
              wordWrap={settings.wordWrap}
              onChange={handleCodeChange}
              onSaveShortcut={() => {
                void handleSaveAll();
                pushToast('Saved', 'Project saved.', 'info');
              }}
            />
          </div>

          {/* Bottom Resize Handle */}
          <div
            onMouseDown={(e) => startResize('bottom', e.clientY, bottomHeight)}
            className="h-1 cursor-row-resize bg-slate-800 hover:bg-cyan-500/50"
          />

          {/* BOTTOM: Console & Automated Test Results */}
          <div style={{ height: bottomHeight }} className="flex flex-col bg-slate-950">
            <div className="flex items-center justify-between border-b border-slate-800 px-3 py-1">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setBottomTab('console')}
                  className={`rounded px-2.5 py-1 text-xs font-medium ${
                    bottomTab === 'console'
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Console ({consoleLogs.length})
                </button>
                <button
                  onClick={() => setBottomTab('tests')}
                  className={`rounded px-2.5 py-1 text-xs font-medium ${
                    bottomTab === 'tests'
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Test Results {lastSubmission ? `(${lastSubmission.score}%)` : ''}
                </button>
              </div>
              {bottomTab === 'console' && (
                <button
                  onClick={() => setConsoleLogs([])}
                  className="text-[11px] text-slate-400 hover:text-white"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-3 font-mono text-xs">
              {bottomTab === 'console' ? (
                consoleLogs.length === 0 ? (
                  <p className="text-slate-500">Click Run to execute code in the isolated sandbox.</p>
                ) : (
                  <div className="space-y-1">
                    {consoleLogs.map((log) => (
                      <div
                        key={log.id}
                        className={`flex gap-2 ${
                          log.level === 'error'
                            ? 'text-rose-400'
                            : log.level === 'warn'
                              ? 'text-amber-300'
                              : log.level === 'info'
                                ? 'text-emerald-300'
                                : log.level === 'system'
                                  ? 'text-cyan-400'
                                  : 'text-slate-200'
                        }`}
                      >
                        <span className="shrink-0 text-slate-600">[{log.timestamp}]</span>
                        <span className="whitespace-pre-wrap break-all">{log.message}</span>
                      </div>
                    ))}
                  </div>
                )
              ) : !lastSubmission ? (
                <p className="text-slate-400">
                  Click <strong>Submit</strong> in the toolbar to run automated acceptance tests and rubric scoring.
                </p>
              ) : (
                <div className="space-y-3 font-sans">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900 p-2.5">
                    <div className="flex items-center gap-2">
                      {lastSubmission.passed ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                      ) : (
                        <XCircle className="h-5 w-5 text-rose-400" />
                      )}
                      <span className="text-sm font-bold text-white">
                        {lastSubmission.passed ? 'PASSED' : 'NEEDS WORK'} — {lastSubmission.score}%
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 text-[11px] text-slate-300">
                      <span>Func: {lastSubmission.breakdown.functionality}%</span>
                      <span>Req: {lastSubmission.breakdown.requirements}%</span>
                      <span>Quality: {lastSubmission.breakdown.codeQuality}%</span>
                      <span>Edge: {lastSubmission.breakdown.edgeCases}%</span>
                      <span>Docs: {lastSubmission.breakdown.documentation}%</span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {lastSubmission.results.map((r) => (
                      <div
                        key={r.testId}
                        className={`rounded-lg border px-3 py-2 text-xs ${
                          r.passed
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                            : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
                        }`}
                      >
                        <div className="flex items-center justify-between font-semibold">
                          <span>
                            {r.passed ? '✓' : '✗'} {r.label}
                          </span>
                          <span className="uppercase text-[10px] opacity-75">{r.category}</span>
                        </div>
                        <p className="mt-0.5 text-[11px] opacity-90">{r.message}</p>
                        {!r.passed && r.hint && (
                          <p className="mt-1 text-[11px] text-amber-300">Hint: {r.hint}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Resize Handle */}
        <div
          onMouseDown={(e) => startResize('right', e.clientX, rightWidth)}
          className="hidden w-1 cursor-col-resize bg-transparent hover:bg-cyan-500/50 lg:block"
        />

        {/* RIGHT: Live Preview / Mission Requirements / Hints */}
        <div
          style={{ width: rightWidth }}
          className="hidden shrink-0 flex-col border-l border-slate-800 bg-slate-900/80 lg:flex"
        >
          <div className="flex border-b border-slate-800">
            <button
              onClick={() => setRightTab('preview')}
              className={`flex flex-1 items-center justify-center gap-1.5 py-2 text-xs font-medium ${
                rightTab === 'preview'
                  ? 'border-b-2 border-cyan-400 text-cyan-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Eye className="h-3.5 w-3.5" /> Output
            </button>
            <button
              onClick={() => setRightTab('requirements')}
              className={`flex flex-1 items-center justify-center gap-1.5 py-2 text-xs font-medium ${
                rightTab === 'requirements'
                  ? 'border-b-2 border-emerald-400 text-emerald-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileText className="h-3.5 w-3.5" /> Brief
            </button>
            <button
              onClick={() => setRightTab('hints')}
              className={`flex flex-1 items-center justify-center gap-1.5 py-2 text-xs font-medium ${
                rightTab === 'hints'
                  ? 'border-b-2 border-amber-400 text-amber-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Lightbulb className="h-3.5 w-3.5" /> Hints
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            {rightTab === 'preview' && (
              activeProject.runtime === 'web' ? (
                <SandboxedPreview
                  srcDoc={previewDoc}
                  previewKey={previewKey}
                  onConsoleMessage={(entry) => appendLog(entry.level, entry.message)}
                />
              ) : activeProject.runtime === 'sql' ? (
                <div className="p-4 text-xs">
                  <h4 className="mb-2 font-semibold text-amber-300">SQLite WebAssembly Result</h4>
                  {!sqlResult ? (
                    <p className="text-slate-400">
                      Click <strong>Run</strong> to execute your SQL query against the embedded SQLite tables (<code>heroes</code>, <code>quests</code>).
                    </p>
                  ) : sqlResult.error ? (
                    <div className="rounded border border-rose-500/40 bg-rose-500/10 p-3 text-rose-300">
                      {sqlResult.error}
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded border border-slate-800">
                      <table className="w-full text-left">
                        <thead className="bg-slate-800 text-slate-200">
                          <tr>
                            {sqlResult.columns.map((c) => (
                              <th key={c} className="px-2.5 py-1.5 font-mono">{c}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                          {sqlResult.rows.map((row, idx) => (
                            <tr key={idx} className="bg-slate-950/60">
                              {row.map((cell, ci) => (
                                <td key={ci} className="px-2.5 py-1.5 font-mono text-slate-300">
                                  {String(cell)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-4 text-xs text-slate-300 space-y-2">
                  <p className="font-semibold text-emerald-300">
                    Isolated {activeProject.runtime.toUpperCase()} Runner
                  </p>
                  <p className="text-slate-400">
                    Output and logs appear in the Console panel below. Click <strong>Submit</strong> to execute automated tests.
                  </p>
                </div>
              )
            )}

            {rightTab === 'requirements' && (
              <div className="space-y-4 p-4 text-xs">
                {linkedMission ? (
                  <>
                    <div>
                      <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-300">
                        {linkedMission.difficulty} · {linkedMission.reward.xp} XP
                      </span>
                      <h3 className="mt-2 text-sm font-bold text-white">{linkedMission.title}</h3>
                      <p className="mt-1 text-slate-300 leading-relaxed">{linkedMission.story}</p>
                    </div>
                    <div>
                      <h4 className="mb-1.5 font-semibold text-cyan-300">Requirements</h4>
                      <ul className="space-y-1.5 text-slate-300">
                        {linkedMission.requirements.map((req, i) => (
                          <li key={i} className="flex gap-2">
                            <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                            <span>{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="mb-1.5 font-semibold text-amber-300">Technical Constraints</h4>
                      <ul className="list-disc pl-4 space-y-1 text-slate-400">
                        {linkedMission.technicalConstraints.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  </>
                ) : linkedCareer ? (
                  <>
                    <div>
                      <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-indigo-300">
                        {linkedCareer.clientOrCompany}
                      </span>
                      <h3 className="mt-2 text-sm font-bold text-white">{linkedCareer.title}</h3>
                      <p className="mt-1 text-slate-300 leading-relaxed">{linkedCareer.brief}</p>
                    </div>

                    {careerSim?.stage === 'CHANGE_REQUEST' && (
                      <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-amber-200">
                        <p className="font-bold">Client Change Request!</p>
                        <p className="mt-1">{linkedCareer.changeRequest.clientMessage}</p>
                        <p className="mt-1.5 font-semibold text-white">
                          Action: {linkedCareer.changeRequest.additionalRequirement}
                        </p>
                      </div>
                    )}

                    <div>
                      <h4 className="mb-1.5 font-semibold text-cyan-300">Tasks Checklist</h4>
                      <ul className="space-y-1.5 text-slate-300">
                        {linkedCareer.tasksChecklist.map((t, i) => (
                          <li key={i} className="flex gap-2">
                            <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                            <span>{t}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                ) : (
                  <p className="text-slate-400">Freeform sandbox project. Experiment freely and save anytime.</p>
                )}
              </div>
            )}

            {rightTab === 'hints' && (
              <div className="space-y-3 p-4 text-xs">
                {!linkedMission ? (
                  <p className="text-slate-400">Hints are available for structured missions.</p>
                ) : (
                  <>
                    <p className="text-slate-400">
                      Stuck on an assertion? Reveal hints step-by-step.
                    </p>
                    {linkedMission.hints.slice(0, unlockedHintsCount).map((h, i) => (
                      <div
                        key={i}
                        className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-amber-100"
                      >
                        <strong>Hint {i + 1}:</strong> {h}
                      </div>
                    ))}
                    {unlockedHintsCount < linkedMission.hints.length && (
                      <button
                        onClick={() => void unlockMissionHint(linkedMission.id)}
                        className="rounded-lg bg-amber-600 px-3 py-1.5 font-semibold text-white hover:bg-amber-500"
                      >
                        Reveal Next Hint ({unlockedHintsCount}/{linkedMission.hints.length})
                      </button>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Gym Leader Boss Intro / Victory Modal */}
      {showBossModal && linkedMission?.bossData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="max-w-lg rounded-2xl border-2 border-amber-500/60 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
                {showBossModal === 'victory' ? (
                  <Trophy className="h-6 w-6" />
                ) : (
                  <Swords className="h-6 w-6" />
                )}
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  {showBossModal === 'victory'
                    ? `Victory! ${linkedMission.bossData.badgeName} Earned!`
                    : `Gym Challenge: ${linkedMission.bossData.leaderName}`}
                </h3>
                <p className="text-xs text-amber-300">{linkedMission.bossData.leaderTitle}</p>
              </div>
            </div>

            <div className="mt-4 space-y-2 text-sm text-slate-200">
              {(showBossModal === 'victory'
                ? linkedMission.bossData.victoryDialogue
                : linkedMission.bossData.introDialogue
              ).map((line, i) => (
                <p key={i} className="rounded-lg bg-slate-950/70 p-3">
                  “{line}”
                </p>
              ))}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              {showBossModal === 'victory' && (
                <button
                  onClick={() => {
                    setShowBossModal(null);
                    void resetMissionProject(linkedMission.id);
                  }}
                  className="rounded-lg bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700"
                >
                  Retry Challenge
                </button>
              )}
              <button
                onClick={() => setShowBossModal(null)}
                className="rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
              >
                {showBossModal === 'victory' ? 'Claim Victory' : 'Begin Boss Battle'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
