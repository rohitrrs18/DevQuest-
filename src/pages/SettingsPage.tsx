import React, { useRef, useState, useEffect } from 'react';
import { 
  Download, 
  RotateCcw, 
  Upload, 
  Settings, 
  Monitor, 
  Smartphone, 
  Database, 
  AlertTriangle,
  Code2,
  Type,
  AlignLeft,
  Keyboard
} from 'lucide-react';
import { backupRepository } from '@/database/repositories';
import { useAppStore } from '@/stores/useAppStore';

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, hydrate, pushToast } = useAppStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const handleExport = async () => {
    const json = await backupRepository.exportAllJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `devquest-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Backup Exported', 'IndexedDB snapshot downloaded as JSON.', 'info');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await backupRepository.importAllJson(text);
      await hydrate();
      pushToast('Backup Restored', 'Your DEVQUEST progress was restored.', 'info');
    } catch (err) {
      pushToast('Import Failed', err instanceof Error ? err.message : 'Invalid JSON', 'error');
    }
  };

  const handleReset = async () => {
    if (!showResetConfirm) {
      setShowResetConfirm(true);
      return;
    }
    await backupRepository.resetAllData();
    await hydrate();
    pushToast('Database Reset', 'All local progress has been cleared.', 'info');
    setShowResetConfirm(false);
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#06080f] text-slate-200 selection:bg-emerald-500/30">
      
      {/* --- Background Ambience --- */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute left-1/4 top-0 h-[500px] w-[500px] -translate-y-1/2 rounded-full bg-slate-500/10 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 h-[500px] w-[500px] translate-x-1/2 translate-y-1/4 rounded-full bg-emerald-500/5 blur-[150px]" />
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      <div className="relative z-10 mx-auto max-w-3xl p-6 lg:p-8 space-y-6">
        
        {/* =========================================
            HEADER
            ========================================= */}
        <div 
          className={`flex items-center gap-4 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 backdrop-blur-md transition-all duration-700 ${
            isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-800 text-slate-300 shadow-[0_0_20px_rgba(148,163,184,0.1)]">
            <Settings className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">System Config</h1>
            <p className="text-sm text-slate-400">Customize your experience and manage local data.</p>
          </div>
        </div>

        {/* =========================================
            STUDIO PREFERENCES
            ========================================= */}
        <div 
          className={`rounded-2xl border border-slate-800/80 bg-slate-900/40 backdrop-blur-md transition-all delay-100 duration-700 ease-out ${
            isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          <div className="flex items-center gap-3 border-b border-slate-800/80 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-400">
              <Code2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Developer Studio</h2>
              <p className="text-xs text-slate-400">Editor & coding environment preferences.</p>
            </div>
          </div>

          <div className="divide-y divide-slate-800/50 p-5 space-y-5">
            {/* Font Size */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <Type className="h-4 w-4 text-slate-500" />
                <div>
                  <div className="text-sm font-semibold text-slate-200">Editor Font Size</div>
                  <div className="text-xs text-slate-500">Adjust the Monaco Editor text size.</div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min={12}
                  max={20}
                  value={settings.editorFontSize}
                  onChange={(e) => void updateSettings({ editorFontSize: Number(e.target.value) })}
                  className="h-1.5 w-32 cursor-pointer appearance-none rounded-full bg-slate-800 accent-emerald-500"
                />
                <span className="w-10 text-right font-mono text-sm text-emerald-400">{settings.editorFontSize}px</span>
              </div>
            </div>

            {/* Tab Size */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-5">
              <div className="flex items-center gap-3">
                <AlignLeft className="h-4 w-4 text-slate-500" />
                <div>
                  <div className="text-sm font-semibold text-slate-200">Tab Size</div>
                  <div className="text-xs text-slate-500">Number of spaces per indentation level.</div>
                </div>
              </div>
              <div className="flex gap-2">
                {[2, 4].map((size) => (
                  <button
                    key={size}
                    onClick={() => void updateSettings({ editorTabSize: size })}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                      settings.editorTabSize === size
                        ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300'
                        : 'border-slate-700 bg-slate-950/50 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    {size} spaces
                  </button>
                ))}
              </div>
            </div>

            {/* Word Wrap */}
            <div className="flex items-center justify-between pt-5">
              <div className="flex items-center gap-3">
                <Keyboard className="h-4 w-4 text-slate-500" />
                <div>
                  <div className="text-sm font-semibold text-slate-200">Word Wrap</div>
                  <div className="text-xs text-slate-500">Wrap long lines in the editor.</div>
                </div>
              </div>
              <button
                onClick={() => void updateSettings({ wordWrap: !settings.wordWrap })}
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  settings.wordWrap ? 'bg-emerald-500' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                    settings.wordWrap ? 'left-5.5 translate-x-full' : 'left-0.5'
                  }`}
                  style={{ transform: settings.wordWrap ? 'translateX(20px)' : 'translateX(0)' }}
                />
              </button>
            </div>
          </div>
        </div>

        {/* =========================================
            CONTROLS
            ========================================= */}
        <div 
          className={`rounded-2xl border border-slate-800/80 bg-slate-900/40 backdrop-blur-md transition-all delay-200 duration-700 ease-out ${
            isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          <div className="flex items-center gap-3 border-b border-slate-800/80 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-400">
              <Monitor className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Interface Controls</h2>
              <p className="text-xs text-slate-400">Touch and input preferences.</p>
            </div>
          </div>

          <div className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Smartphone className="h-4 w-4 text-slate-500" />
                <div>
                  <div className="text-sm font-semibold text-slate-200">Always Show Touch Controls</div>
                  <div className="text-xs text-slate-500">Display the RPG D-Pad on all screen sizes.</div>
                </div>
              </div>
              <button
                onClick={() => void updateSettings({ showMobileControls: !settings.showMobileControls })}
                className={`relative h-6 w-11 rounded-full transition-colors ${
                  settings.showMobileControls ? 'bg-emerald-500' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                    settings.showMobileControls ? 'left-5.5 translate-x-full' : 'left-0.5'
                  }`}
                  style={{ transform: settings.showMobileControls ? 'translateX(20px)' : 'translateX(0)' }}
                />
              </button>
            </div>
          </div>
        </div>

        {/* =========================================
            DATABASE & BACKUP
            ========================================= */}
        <div 
          className={`rounded-2xl border border-slate-800/80 bg-slate-900/40 backdrop-blur-md transition-all delay-300 duration-700 ease-out ${
            isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          <div className="flex items-center gap-3 border-b border-slate-800/80 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Data & Backup</h2>
              <p className="text-xs text-slate-400">Manage your local IndexedDB storage.</p>
            </div>
          </div>

          <div className="p-5 space-y-4">
            <p className="text-sm text-slate-400">
              Export your full local state as JSON or restore on another browser — no cloud account needed.
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                onClick={() => void handleExport()}
                className="group flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition-all hover:bg-emerald-500 hover:scale-[1.02] shadow-lg shadow-emerald-950/50"
              >
                <Download className="h-4 w-4 transition-transform group-hover:-translate-y-0.5" /> 
                Export Backup
              </button>
              
              <button
                onClick={() => fileInputRef.current?.click()}
                className="group flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-3 text-sm font-bold text-slate-200 transition-all hover:bg-slate-700 hover:scale-[1.02]"
              >
                <Upload className="h-4 w-4 transition-transform group-hover:-translate-y-0.5" /> 
                Restore Backup
              </button>
              
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={(e) => void handleImport(e)}
                className="hidden"
              />
            </div>
          </div>

          {/* Danger Zone */}
          <div className="border-t border-slate-800/80 p-5 bg-rose-500/5 rounded-b-2xl">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-4 w-4 text-rose-500" />
                <div>
                  <div className="text-sm font-semibold text-rose-300">Danger Zone</div>
                  <div className="text-xs text-slate-500">Permanently erase all local progress.</div>
                </div>
              </div>
              <button
                onClick={() => void handleReset()}
                onBlur={() => setShowResetConfirm(false)}
                className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-bold transition-all ${
                  showResetConfirm
                    ? 'border-rose-500 bg-rose-500 text-white animate-pulse'
                    : 'border-rose-500/40 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" /> 
                {showResetConfirm ? 'Click again to confirm' : 'Reset All Data'}
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};