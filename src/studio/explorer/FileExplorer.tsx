import React, { useState } from 'react';
import { FileCode, FilePlus, Folder, FolderOpen, Pencil, Trash2, Check, X } from 'lucide-react';
import type { ProjectFileItem } from '@/types';

interface FileExplorerProps {
  files: ProjectFileItem[];
  activeFileId: string | null;
  onSelectFile: (fileId: string) => void;
  onCreateFile: (path: string, language: ProjectFileItem['language']) => void;
  onRenameFile: (fileId: string, newPath: string) => void;
  onDeleteFile: (fileId: string) => void;
}

function inferLanguage(path: string): ProjectFileItem['language'] {
  const ext = path.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'html':
      return 'html';
    case 'css':
      return 'css';
    case 'ts':
      return 'typescript';
    case 'py':
      return 'python';
    case 'sql':
      return 'sql';
    case 'json':
      return 'json';
    case 'md':
      return 'markdown';
    default:
      return 'javascript';
  }
}

export const FileExplorer: React.FC<FileExplorerProps> = ({
  files,
  activeFileId,
  onSelectFile,
  onCreateFile,
  onRenameFile,
  onDeleteFile,
}) => {
  const [creating, setCreating] = useState(false);
  const [newPath, setNewPath] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameVal, setRenameVal] = useState('');
  const [collapsedFolders, setCollapsedFolders] = useState<Record<string, boolean>>({});

  // Group files by top-level folder (or root)
  const folders = new Map<string, ProjectFileItem[]>();
  const rootFiles: ProjectFileItem[] = [];

  for (const f of [...files].sort((a, b) => a.path.localeCompare(b.path))) {
    const parts = f.path.split('/');
    if (parts.length > 1) {
      const folderName = parts[0];
      const list = folders.get(folderName) ?? [];
      list.push(f);
      folders.set(folderName, list);
    } else {
      rootFiles.push(f);
    }
  }

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newPath.trim();
    if (!cleaned) return;
    onCreateFile(cleaned, inferLanguage(cleaned));
    setNewPath('');
    setCreating(false);
  };

  const renderFileRow = (file: ProjectFileItem, displayName: string, indent = false) => {
    const isActive = file.id === activeFileId;
    const isRenaming = renamingId === file.id;

    return (
      <div
        key={file.id}
        className={`group flex items-center justify-between rounded-md px-2 py-1.5 text-xs transition ${
          indent ? 'ml-3' : ''
        } ${isActive ? 'bg-emerald-500/15 text-emerald-300' : 'text-slate-300 hover:bg-slate-800/80'}`}
      >
        {isRenaming ? (
          <form
            className="flex flex-1 items-center gap-1"
            onSubmit={(e) => {
              e.preventDefault();
              if (renameVal.trim()) onRenameFile(file.id, renameVal.trim());
              setRenamingId(null);
            }}
          >
            <input
              value={renameVal}
              onChange={(e) => setRenameVal(e.target.value)}
              autoFocus
              className="w-full rounded border border-cyan-500 bg-slate-950 px-1.5 py-0.5 text-xs text-white outline-none"
            />
            <button type="submit" className="text-emerald-400" title="Confirm rename">
              <Check className="h-3.5 w-3.5" />
            </button>
            <button type="button" onClick={() => setRenamingId(null)} className="text-slate-400">
              <X className="h-3.5 w-3.5" />
            </button>
          </form>
        ) : (
          <>
            <button
              onClick={() => onSelectFile(file.id)}
              className="flex flex-1 items-center gap-2 truncate text-left"
            >
              <FileCode className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
              <span className="truncate font-mono">{displayName}</span>
            </button>
            <div className="hidden items-center gap-1 group-hover:flex">
              <button
                onClick={() => {
                  setRenamingId(file.id);
                  setRenameVal(file.path);
                }}
                title="Rename file"
                className="rounded p-0.5 text-slate-400 hover:text-white"
              >
                <Pencil className="h-3 w-3" />
              </button>
              {files.length > 1 && (
                <button
                  onClick={() => onDeleteFile(file.id)}
                  title="Delete file"
                  className="rounded p-0.5 text-slate-400 hover:text-rose-400"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-full flex-col bg-slate-950/90 text-slate-200">
      <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Explorer
        </span>
        <button
          onClick={() => setCreating((v) => !v)}
          title="New file (use folder/file.js for folders)"
          className="flex items-center gap-1 rounded px-1.5 py-0.5 text-xs text-slate-300 hover:bg-slate-800 hover:text-emerald-300"
        >
          <FilePlus className="h-3.5 w-3.5" />
          <span>New</span>
        </button>
      </div>

      {creating && (
        <form onSubmit={handleCreateSubmit} className="border-b border-slate-800 p-2">
          <input
            value={newPath}
            onChange={(e) => setNewPath(e.target.value)}
            placeholder="e.g. src/helper.js"
            autoFocus
            className="w-full rounded border border-emerald-500/60 bg-slate-900 px-2 py-1 font-mono text-xs text-white outline-none"
          />
          <div className="mt-1.5 flex justify-end gap-1">
            <button
              type="button"
              onClick={() => setCreating(false)}
              className="rounded px-2 py-0.5 text-[11px] text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-emerald-500"
            >
              Create
            </button>
          </div>
        </form>
      )}

      <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
        {Array.from(folders.entries()).map(([folder, items]) => {
          const isCollapsed = collapsedFolders[folder];
          return (
            <div key={folder}>
              <button
                onClick={() =>
                  setCollapsedFolders((prev) => ({ ...prev, [folder]: !prev[folder] }))
                }
                className="flex w-full items-center gap-1.5 rounded px-2 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800/60"
              >
                {isCollapsed ? (
                  <Folder className="h-3.5 w-3.5 text-amber-400" />
                ) : (
                  <FolderOpen className="h-3.5 w-3.5 text-amber-400" />
                )}
                <span className="font-mono">{folder}</span>
              </button>
              {!isCollapsed &&
                items.map((f) => renderFileRow(f, f.path.slice(folder.length + 1), true))}
            </div>
          );
        })}

        {rootFiles.map((f) => renderFileRow(f, f.path, false))}
      </div>
    </div>
  );
};
