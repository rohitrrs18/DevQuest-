import { beforeEach, describe, expect, it } from 'vitest';
import {
  backupRepository,
  initializeDatabaseDefaults,
  missionRepository,
  profileRepository,
  projectRepository,
} from '@/database/repositories';

describe('Dexie IndexedDB Repositories', () => {
  beforeEach(async () => {
    await backupRepository.resetAllData();
    await initializeDatabaseDefaults();
  });

  it('persists and retrieves user profiles and projects', async () => {
    await profileRepository.save({
      id: 'hero-test',
      username: 'Tester',
      title: 'QA Knight',
      avatar: {
        style: 'byte-knight',
        hairColor: '#38bdf8',
        jacketColor: '#1e293b',
        accentColor: '#10b981',
      },
      xp: 120,
      level: 2,
      rank: 'Code Rookie',
      streakDays: 1,
      lastActiveDate: '2026-12-06',
      createdAt: 1000,
      updatedAt: 1000,
    });

    const loaded = await profileRepository.getActive();
    expect(loaded?.username).toBe('Tester');
    expect(loaded?.xp).toBe(120);

    await projectRepository.saveProject({
      id: 'p1',
      title: 'Test Project',
      description: 'Desc',
      runtime: 'web',
      technologies: ['HTML'],
      isPortfolioVisible: true,
      createdAt: 1,
      updatedAt: 1,
    });
    await projectRepository.saveFile({
      id: 'p1::index.html',
      projectId: 'p1',
      path: 'index.html',
      language: 'html',
      content: '<h1>Hello</h1>',
      updatedAt: 1,
    });

    const files = await projectRepository.getFiles('p1');
    expect(files).toHaveLength(1);
    expect(files[0].content).toBe('<h1>Hello</h1>');
  });

  it('exports and restores full JSON backup cleanly', async () => {
    await missionRepository.saveAttempt({
      id: 'lv-01-hello-devoria',
      missionId: 'lv-01-hello-devoria',
      status: 'PASSED',
      score: 95,
      passed: true,
      attemptsCount: 1,
      unlockedHints: 0,
    });

    const json = await backupRepository.exportAllJson();
    await backupRepository.resetAllData();
    expect(await missionRepository.getAttempt('lv-01-hello-devoria')).toBeUndefined();

    await backupRepository.importAllJson(json);
    const restored = await missionRepository.getAttempt('lv-01-hello-devoria');
    expect(restored?.passed).toBe(true);
    expect(restored?.score).toBe(95);
  });
});
