import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, LayoutDashboard } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { DeveloperStudio } from '@/studio/DeveloperStudio';

export const StudioPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const missionId = searchParams.get('mission');
  const careerId = searchParams.get('career');
  const { hydrated, openMissionInStudio, openCareerInStudio } = useAppStore();
  const [mounted, setMounted] = useState(false);

  // Ensure we only use createPortal on the client side
  useEffect(() => {
    setMounted(true);
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (missionId) {
      void openMissionInStudio(missionId);
    } else if (careerId) {
      void openCareerInStudio(careerId);
    }
  }, [hydrated, missionId, careerId, openMissionInStudio, openCareerInStudio]);

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] h-screen w-screen overflow-hidden bg-[#06080f]">
      
      {/* =========================================
          FLOATING EXIT CONTROLS (Top Left)
          ========================================= */}
      <div className="absolute left-3 top-3 z-50 flex items-center gap-2">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex h-9 items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 text-xs font-semibold text-slate-300 shadow-lg backdrop-blur-md transition-all hover:scale-105 hover:bg-slate-800 hover:text-white"
          title="Go Back"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Back</span>
        </button>

        {/* Dashboard Shortcut */}
        <button
          onClick={() => navigate('/dashboard')}
          className="flex h-9 items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 text-xs font-semibold text-slate-300 shadow-lg backdrop-blur-md transition-all hover:scale-105 hover:bg-slate-800 hover:text-white"
          title="Return to Dashboard"
        >
          <LayoutDashboard className="h-4 w-4 text-emerald-400" />
          <span className="hidden sm:inline">Dashboard</span>
        </button>
      </div>

      {/* The IDE */}
      <DeveloperStudio />
      
    </div>,
    document.body
  );
};