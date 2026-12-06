import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import JSZip from 'jszip';
import { 
  Code2, 
  Download, 
  Eye, 
  EyeOff, 
  FileText, 
  FolderGit2, 
  X, 
  Sparkles, 
  ShieldCheck,
  Archive,
  Search,
  ExternalLink
} from 'lucide-react';
import { projectRepository } from '@/database/repositories';
import { generateProjectReadme, useAppStore } from '@/stores/useAppStore';
import { SandboxedPreview } from '@/studio/preview/SandboxedPreview';
import { buildSandboxedPreviewHtml } from '@/studio/runner/htmlPreviewBuilder';
import type { ProjectRecord } from '@/types';

export const PortfolioPage: React.FC = () => {
  const navigate = useNavigate();
  const { projects, togglePortfolioVisibility, loadProjectFiles, updateProjectMetadata, pushToast } =
    useAppStore();

  const [previewProject, setPreviewProject] = useState<{ project: ProjectRecord; srcDoc: string } | null>(null);
  const [readmeModal, setReadmeModal] = useState<{ title: string; content: string } | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const handleDownloadZip = async (project: ProjectRecord) => {
    const files = await projectRepository.getFiles(project.id);
    const zip = new JSZip();
    for (const f of files) {
      zip.file(f.path, f.content);
    }
    zip.file('README.md', project.readmeContent ?? generateProjectReadme(project, files));
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.zip`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Source Downloaded', `${project.title} exported as ZIP.`, 'info');
  };

  const handleOpenPreview = async (project: ProjectRecord) => {
    const files = await projectRepository.getFiles(project.id);
    const srcDoc = buildSandboxedPreviewHtml(files);
    setPreviewProject({ project, srcDoc });
  };

  const handleGenerateReadme = async (project: ProjectRecord) => {
    const files = await projectRepository.getFiles(project.id);
    const md = generateProjectReadme(project, files);
    await updateProjectMetadata(project.id, { readmeContent: md });
    setReadmeModal({ title: project.title, content: md });
  };

  const filteredProjects = projects.filter(p => 
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.technologies.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#06080f] text-slate-200 selection:bg-emerald-500/30">
      
      {/* --- Background Ambience --- */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute left-0 top-0 h-[500px] w-[500px] -translate-x-1/4 -translate-y-1/4 rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[600px] w-[600px] translate-x-1/4 translate-y-1/4 rounded-full bg-indigo-500/5 blur-[150px]" />
        <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      <div className="relative z-10 mx-auto max-w-[1400px] p-6 lg:p-8 space-y-6">
        
        {/* =========================================
            HEADER
            ========================================= */}
        <div 
          className={`flex flex-col justify-between gap-4 rounded-2xl border border-slate-800/80 bg-slate-900/60 p-5 backdrop-blur-md transition-all duration-700 sm:flex-row sm:items-center ${
            isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
              <Archive className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight">Project Archives</h1>
              <p className="text-sm text-slate-400">Export, preview, and showcase your masterpieces.</p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search archives..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-700/50 bg-slate-950/50 py-2.5 pl-10 pr-4 text-sm text-white outline-none transition focus:border-indigo-500/50 focus:bg-slate-950 focus:ring-1 focus:ring-indigo-500/50"
            />
          </div>
        </div>

        {/* =========================================
            PROJECTS GRID
            ========================================= */}
        {projects.length === 0 ? (
          <div 
            className={`flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-700/50 bg-slate-900/30 py-20 text-center backdrop-blur-sm transition-all delay-100 duration-700 ${
              isLoaded ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
            }`}
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-800/50 mb-4">
              <FolderGit2 className="h-10 w-10 text-slate-500" />
            </div>
            <h3 className="text-lg font-bold text-white">No Archives Found</h3>
            <p className="mt-1 max-w-sm text-sm text-slate-400">
              Complete missions or create sandboxes in the Developer Studio to start building your legendary portfolio.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((p, idx) => (
              <div 
                key={p.id} 
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/40 p-5 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500/40 hover:bg-slate-900/60 hover:shadow-[0_8px_30px_rgba(0,0,0,0.5)]"
                style={{ transitionDelay: `${idx * 50}ms` }}
              >
                {/* Hover Glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                
                <div className="relative z-10">
                  {/* Header row */}
                  <div className="flex items-center justify-between text-xs mb-3">
                    <span className="flex items-center gap-1.5 rounded-lg bg-slate-950/50 px-2 py-1 font-bold text-cyan-400 border border-slate-800">
                      <Code2 className="h-3.5 w-3.5" /> {p.runtime.toUpperCase()}
                    </span>
                    
                    <button
                      onClick={() => void togglePortfolioVisibility(p.id)}
                      className={`flex items-center gap-1 rounded-lg px-2.5 py-1 font-bold transition-colors ${
                        p.isPortfolioVisible
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20'
                          : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                      }`}
                    >
                      {p.isPortfolioVisible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      {p.isPortfolioVisible ? 'Public' : 'Private'}
                    </button>
                  </div>

                  <h2 className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors">{p.title}</h2>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-400">{p.description}</p>

                  {/* Tech tags */}
                  <div className="mt-4 flex flex-wrap items-center gap-1.5 text-[10px]">
                    {p.technologies.map((tech) => (
                      <span key={tech} className="rounded-md bg-slate-800/80 px-2 py-1 font-medium text-slate-300">
                        {tech}
                      </span>
                    ))}
                    {p.assessmentScore !== undefined && (
                      <span className="flex items-center gap-1 rounded-md border border-amber-500/20 bg-amber-500/10 px-2 py-1 font-bold text-amber-300">
                        <Sparkles className="h-3 w-3" /> {p.assessmentScore}% Score
                      </span>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="relative z-10 mt-5 grid grid-cols-2 gap-2 border-t border-slate-800/80 pt-4">
                  {p.runtime === 'web' && (
                    <button
                      onClick={() => void handleOpenPreview(p)}
                      className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-cyan-600/90 px-3 py-2 text-xs font-bold text-white transition hover:bg-cyan-500"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> Live Preview
                    </button>
                  )}
                  
                  <button
                    onClick={() => void handleGenerateReadme(p)}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/50 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-700 hover:text-white"
                  >
                    <FileText className="h-3.5 w-3.5" /> README
                  </button>
                  
                  <button
                    onClick={() => void handleDownloadZip(p)}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/50 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-700 hover:text-white"
                  >
                    <Download className="h-3.5 w-3.5" /> Export
                  </button>
                  
                  <button
                    onClick={async () => {
                      await loadProjectFiles(p.id);
                      navigate('/studio');
                    }}
                    className="col-span-2 flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-400 transition hover:bg-emerald-500/20"
                  >
                    <Code2 className="h-3.5 w-3.5" /> Open in Studio
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* =========================================
          LIVE PREVIEW MODAL
          ========================================= */}
      {previewProject && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="flex h-[85vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-5 py-3">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-400">
                  <Eye className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-sm font-bold text-white">Live Preview</span>
                  <span className="ml-2 text-xs text-slate-400">{previewProject.project.title}</span>
                </div>
              </div>
              <button 
                onClick={() => setPreviewProject(null)} 
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            {/* Preview Content */}
            <div className="min-h-0 flex-1 bg-white">
              <SandboxedPreview
                srcDoc={previewProject.srcDoc}
                previewKey={1}
                onConsoleMessage={() => {}}
              />
            </div>
          </div>
        </div>
      )}

      {/* =========================================
          README MODAL
          ========================================= */}
      {readmeModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="flex w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-5 py-3">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-sm font-bold text-white">README.md</span>
                  <span className="ml-2 text-xs text-slate-400">{readmeModal.title}</span>
                </div>
              </div>
              <button 
                onClick={() => setReadmeModal(null)} 
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            {/* README Content */}
            <div className="p-4 bg-[#0b101b]">
              <pre className="max-h-[60vh] overflow-y-auto rounded-xl border border-slate-800/80 p-4 font-mono text-xs leading-relaxed text-emerald-300 whitespace-pre-wrap custom-scrollbar">
                {readmeModal.content}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Custom Scrollbar Styles */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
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
      `}</style>
    </div>
  );
};