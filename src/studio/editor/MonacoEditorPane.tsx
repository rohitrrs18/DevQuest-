import React, { useRef, useEffect, useState } from 'react';
import Editor, { loader, type OnMount } from '@monaco-editor/react';
import * as monaco from 'monaco-editor';
import editorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import jsonWorker from 'monaco-editor/esm/vs/language/json/json.worker?worker';
import cssWorker from 'monaco-editor/esm/vs/language/css/css.worker?worker';
import htmlWorker from 'monaco-editor/esm/vs/language/html/html.worker?worker';
import tsWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker';
import { Code2, FileCode2, Sparkles } from 'lucide-react';
import type { ProjectFileItem } from '@/types';

// Configure Monaco locally so it works completely offline with zero CDN dependency
if (typeof self !== 'undefined') {
  (self as unknown as { MonacoEnvironment?: unknown }).MonacoEnvironment = {
    getWorker(_: string, label: string) {
      if (label === 'json') return new jsonWorker();
      if (label === 'css' || label === 'scss' || label === 'less') return new cssWorker();
      if (label === 'html' || label === 'handlebars' || label === 'razor') return new htmlWorker();
      if (label === 'typescript' || label === 'javascript') return new tsWorker();
      return new editorWorker();
    },
  };
}

// =========================================
// CUSTOM MONACO THEME
// =========================================
monaco.editor.defineTheme('devquest-dark', {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '475569', fontStyle: 'italic' },
    { token: 'keyword', foreground: '34d399' },
    { token: 'string', foreground: 'fbbf24' },
    { token: 'number', foreground: 'f472b6' },
    { token: 'type', foreground: '38bdf8' },
    { token: 'function', foreground: 'a78bfa' },
    { token: 'variable', foreground: 'e2e8f0' },
    { token: 'operator', foreground: '94a3b8' },
    { token: 'delimiter', foreground: '64748b' },
  ],
  colors: {
    'editor.background': '#0b101b',
    'editor.foreground': '#e2e8f0',
    'editor.lineHighlightBackground': '#111827',
    'editorCursor.foreground': '#34d399',
    'editor.selectionBackground': '#10b98133',
    'editor.inactiveSelectionBackground': '#10b9811a',
    'editorLineNumber.foreground': '#334155',
    'editorLineNumber.activeForeground': '#64748b',
    'editorIndentGuide.background': '#1e293b',
    'editorIndentGuide.activeBackground': '#334155',
    'editorWidget.background': '#0f172a',
    'editorWidget.border': '#1e293b',
    'editorSuggestWidget.background': '#0f172a',
    'editorSuggestWidget.border': '#1e293b',
    'editorSuggestWidget.selectedBackground': '#1e293b',
    'editorHoverWidget.background': '#0f172a',
    'editorHoverWidget.border': '#1e293b',
    'scrollbarSlider.background': '#33415566',
    'scrollbarSlider.hoverBackground': '#33415599',
    'scrollbarSlider.activeBackground': '#334155cc',
  },
});

loader.config({ monaco });

interface MonacoEditorPaneProps {
  file: ProjectFileItem | null;
  fontSize: number;
  tabSize: number;
  wordWrap: boolean;
  onChange: (value: string) => void;
  onSaveShortcut?: () => void;
}

export const MonacoEditorPane: React.FC<MonacoEditorPaneProps> = ({
  file,
  fontSize,
  tabSize,
  wordWrap,
  onChange,
  onSaveShortcut,
}) => {
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Brief delay to show the loading state smoothly
    const timer = setTimeout(() => setIsReady(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleMount: OnMount = (editor, monacoInstance) => {
    editorRef.current = editor;
    editor.addCommand(monacoInstance.KeyMod.CtrlCmd | monacoInstance.KeyCode.KeyS, () => {
      onSaveShortcut?.();
    });
    // Focus editor on mount
    editor.focus();
  };

  // =========================================
  // EMPTY STATE (No file selected)
  // =========================================
  if (!file) {
    return (
      <div className="relative flex h-full flex-col items-center justify-center overflow-hidden bg-[#0b101b]">
        {/* Background Pattern */}
        <div 
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        
        <div className="relative z-10 flex flex-col items-center gap-4 text-center px-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-900/50 border border-slate-800/50 text-slate-600">
            <FileCode2 className="h-10 w-10" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-300">No File Selected</h3>
            <p className="mt-1 max-w-xs text-sm text-slate-500">
              Select a file from the explorer or create a new one to start coding.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/50 px-4 py-2 text-xs font-medium text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
            Ready when you are, Engineer
          </div>
        </div>
      </div>
    );
  }

  // =========================================
  // EDITOR
  // =========================================
  return (
    <div className="relative h-full w-full bg-[#0b101b]">
      
      {/* Loading Overlay */}
      {!isReady && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#0b101b]">
          <div className="flex flex-col items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 animate-pulse">
              <Code2 className="h-5 w-5" />
            </div>
            <span className="text-xs font-medium text-slate-500">Loading Editor...</span>
          </div>
        </div>
      )}

      <Editor
        height="100%"
        path={file.path}
        language={file.language}
        value={file.content}
        theme="devquest-dark"
        onMount={handleMount}
        onChange={(val) => onChange(val ?? '')}
        loading={
          <div className="flex h-full items-center justify-center bg-[#0b101b]">
            <div className="flex flex-col items-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-700 border-t-emerald-500" />
              <span className="text-xs font-medium text-slate-500">Initializing Monaco...</span>
            </div>
          </div>
        }
        options={{
          fontSize,
          tabSize,
          wordWrap: wordWrap ? 'on' : 'off',
          minimap: { enabled: false },
          automaticLayout: true,
          scrollBeyondLastLine: false,
          formatOnPaste: true,
          suggestOnTriggerCharacters: true,
          quickSuggestions: true,
          padding: { top: 16, bottom: 16 },
          fontFamily: 'JetBrains Mono, Fira Code, Consolas, monospace',
          fontLigatures: true,
          cursorBlinking: 'smooth',
          cursorSmoothCaretAnimation: 'on',
          smoothScrolling: true,
          renderLineHighlight: 'all',
          lineNumbersMinChars: 3,
          glyphMargin: false,
          folding: true,
          lineDecorationsWidth: 10,
          scrollbar: {
            vertical: 'auto',
            horizontal: 'auto',
            verticalScrollbarSize: 10,
            horizontalScrollbarSize: 10,
            useShadows: false,
          },
          overviewRulerBorder: false,
          hideCursorInOverviewRuler: true,
          renderWhitespace: 'selection',
          bracketPairColorization: { enabled: true },
          guides: {
            bracketPairs: true,
            indentation: true,
          },
        }}
      />
    </div>
  );
};