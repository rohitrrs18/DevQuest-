import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/layouts/AppShell';
import { AchievementsPage } from '@/pages/AchievementsPage';
import { CareerPage } from '@/pages/CareerPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { LandingPage } from '@/pages/LandingPage';
import { LearningPage } from '@/pages/LearningPage';
import { MissionsPage } from '@/pages/MissionsPage';
import { PortfolioPage } from '@/pages/PortfolioPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { SettingsPage } from '@/pages/SettingsPage';
import { SkillsPage } from '@/pages/SkillsPage';
import { StudioPage } from '@/pages/StudioPage';
import { WorldPage } from '@/pages/WorldPage';
import { useAppStore } from '@/stores/useAppStore';

export const App: React.FC = () => {
  const { hydrate, setOnlineStatus } = useAppStore();

  useEffect(() => {
    void hydrate();

    const onOnline = () => setOnlineStatus(true);
    const onOffline = () => setOnlineStatus(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [hydrate, setOnlineStatus]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/world" element={<WorldPage />} />
          <Route path="/learning" element={<LearningPage />} />
          <Route path="/missions" element={<MissionsPage />} />
          <Route path="/studio" element={<StudioPage />} />
          <Route path="/career" element={<CareerPage />} />
          <Route path="/skills" element={<SkillsPage />} />
          <Route path="/achievements" element={<AchievementsPage />} />
          <Route path="/portfolio" element={<PortfolioPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};
