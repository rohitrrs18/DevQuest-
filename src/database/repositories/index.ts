import { db } from '@/database/db';
import { INITIAL_SKILLS } from '@/data/progression';
import { REGIONS } from '@/data/regions';
import type {
  AchievementRecord,
  CareerSimulationRecord,
  DailyQuestRecord,
  GameProgress,
  InventoryItemRecord,
  LessonProgressRecord,
  MissionAttempt,
  ProjectFileItem,
  ProjectRecord,
  QuizAttemptRecord,
  SettingsRecord,
  SkillRecord,
  SubmissionRecord,
  UserProfile,
} from '@/types';

const todayKey = () => new Date().toISOString().slice(0, 10);

export const DEFAULT_SETTINGS: SettingsRecord = {
  id: 'default',
  editorFontSize: 14,
  editorTabSize: 2,
  wordWrap: true,
  soundEnabled: true,
  showMobileControls: false,
  autosaveIntervalMs: 1500,
  updatedAt: Date.now(),
};

export const DEFAULT_GAME_PROGRESS: GameProgress = {
  id: 'active',
  currentRegionId: 'logic-village',
  currentMapId: 'logic-village',
  playerX: 14 * 32,
  playerY: 12 * 32,
  facing: 'down',
  unlockedRegions: ['logic-village', 'html-village', 'css-city'],
  completedRegions: [],
  earnedBadges: [],
  talkedToNpcs: [],
  storyFlags: {},
  updatedAt: Date.now(),
};

export async function initializeDatabaseDefaults(): Promise<void> {
  const existingRegions = await db.regions.count();
  if (existingRegions === 0) {
    await db.regions.bulkPut(REGIONS);
  } else {
    // Keep region metadata fresh across app updates
    await db.regions.bulkPut(REGIONS);
  }

  const existingSkills = await db.skills.count();
  if (existingSkills === 0) {
    await db.skills.bulkPut(INITIAL_SKILLS);
  }

  const existingSettings = await db.settings.get('default');
  if (!existingSettings) {
    await db.settings.put(DEFAULT_SETTINGS);
  }

  const existingProgress = await db.gameProgress.get('active');
  if (!existingProgress) {
    await db.gameProgress.put(DEFAULT_GAME_PROGRESS);
  }

  await ensureDailyQuestsForToday();
}

export async function ensureDailyQuestsForToday(): Promise<DailyQuestRecord[]> {
  const date = todayKey();
  const existing = await db.dailyQuests.where('date').equals(date).toArray();
  if (existing.length > 0) return existing;

  const templates: DailyQuestRecord[] = [
    {
      id: `dq-mission-${date}`,
      date,
      title: 'Daily Code Sprint',
      description: 'Submit and pass 1 coding or debugging mission.',
      targetCount: 1,
      currentCount: 0,
      xpReward: 50,
      completed: false,
      kind: 'mission',
    },
    {
      id: `dq-lesson-${date}`,
      date,
      title: 'Academy Study',
      description: 'Complete 1 course lesson in the Learning Hub.',
      targetCount: 1,
      currentCount: 0,
      xpReward: 35,
      completed: false,
      kind: 'lesson',
    },
    {
      id: `dq-npc-${date}`,
      date,
      title: 'Community Sync',
      description: 'Talk to 2 NPCs in Devoria to gather hints and lore.',
      targetCount: 2,
      currentCount: 0,
      xpReward: 30,
      completed: false,
      kind: 'npc',
    },
  ];
  await db.dailyQuests.bulkPut(templates);
  return templates;
}

/** Repository abstractions ready for future optional remote sync (e.g. Supabase). */
export const profileRepository = {
  async getActive(): Promise<UserProfile | undefined> {
    const all = await db.userProfiles.toArray();
    return all[0];
  },
  async save(profile: UserProfile): Promise<void> {
    await db.userProfiles.put({ ...profile, updatedAt: Date.now() });
  },
};

export const gameRepository = {
  async getProgress(): Promise<GameProgress> {
    return (await db.gameProgress.get('active')) ?? DEFAULT_GAME_PROGRESS;
  },
  async saveProgress(patch: Partial<GameProgress>): Promise<GameProgress> {
    const current = await this.getProgress();
    const updated: GameProgress = {
      ...current,
      ...patch,
      id: 'active',
      updatedAt: Date.now(),
    };
    await db.gameProgress.put(updated);
    return updated;
  },
};

export const missionRepository = {
  async getAllAttempts(): Promise<MissionAttempt[]> {
    return db.missionAttempts.toArray();
  },
  async getAttempt(missionId: string): Promise<MissionAttempt | undefined> {
    return db.missionAttempts.get(missionId);
  },
  async saveAttempt(attempt: MissionAttempt): Promise<void> {
    await db.missionAttempts.put(attempt);
  },
  async addSubmission(submission: SubmissionRecord): Promise<void> {
    await db.submissions.put(submission);
  },
  async getSubmissionsForMission(missionId: string): Promise<SubmissionRecord[]> {
    return db.submissions.where('missionId').equals(missionId).reverse().sortBy('submittedAt');
  },
};

export const projectRepository = {
  async getAllProjects(): Promise<ProjectRecord[]> {
    return db.projects.orderBy('updatedAt').reverse().toArray();
  },
  async getProject(id: string): Promise<ProjectRecord | undefined> {
    return db.projects.get(id);
  },
  async getProjectByMission(missionId: string): Promise<ProjectRecord | undefined> {
    return db.projects.where('missionId').equals(missionId).first();
  },
  async saveProject(project: ProjectRecord): Promise<void> {
    await db.projects.put({ ...project, updatedAt: Date.now() });
  },
  async getFiles(projectId: string): Promise<ProjectFileItem[]> {
    return db.projectFiles.where('projectId').equals(projectId).toArray();
  },
  async saveFile(file: ProjectFileItem): Promise<void> {
    await db.projectFiles.put({ ...file, updatedAt: Date.now() });
  },
  async saveFiles(files: ProjectFileItem[]): Promise<void> {
    const now = Date.now();
    await db.projectFiles.bulkPut(files.map((f) => ({ ...f, updatedAt: now })));
  },
  async deleteFile(fileId: string): Promise<void> {
    await db.projectFiles.delete(fileId);
  },
  async replaceProjectFiles(projectId: string, files: ProjectFileItem[]): Promise<void> {
    await db.transaction('rw', db.projectFiles, async () => {
      await db.projectFiles.where('projectId').equals(projectId).delete();
      await db.projectFiles.bulkPut(files);
    });
  },
};

export const learningRepository = {
  async getAllLessonProgress(): Promise<LessonProgressRecord[]> {
    return db.lessonProgress.toArray();
  },
  async saveLessonProgress(record: LessonProgressRecord): Promise<void> {
    await db.lessonProgress.put(record);
  },
  async getQuizAttempts(): Promise<QuizAttemptRecord[]> {
    return db.quizAttempts.orderBy('attemptedAt').reverse().toArray();
  },
  async saveQuizAttempt(attempt: QuizAttemptRecord): Promise<void> {
    await db.quizAttempts.put(attempt);
  },
};

export const progressionRepository = {
  async getSkills(): Promise<SkillRecord[]> {
    return db.skills.toArray();
  },
  async saveSkill(skill: SkillRecord): Promise<void> {
    await db.skills.put(skill);
  },
  async getAchievements(): Promise<AchievementRecord[]> {
    return db.achievements.toArray();
  },
  async unlockAchievement(id: string): Promise<boolean> {
    const existing = await db.achievements.get(id);
    if (existing) return false;
    await db.achievements.put({ id, unlockedAt: Date.now() });
    return true;
  },
  async getInventory(): Promise<InventoryItemRecord[]> {
    return db.inventory.orderBy('acquiredAt').reverse().toArray();
  },
  async addInventoryItem(item: InventoryItemRecord): Promise<void> {
    await db.inventory.put(item);
  },
  async getDailyQuests(): Promise<DailyQuestRecord[]> {
    return ensureDailyQuestsForToday();
  },
  async saveDailyQuest(quest: DailyQuestRecord): Promise<void> {
    await db.dailyQuests.put(quest);
  },
  async getSettings(): Promise<SettingsRecord> {
    return (await db.settings.get('default')) ?? DEFAULT_SETTINGS;
  },
  async saveSettings(settings: Partial<SettingsRecord>): Promise<SettingsRecord> {
    const current = await this.getSettings();
    const next = { ...current, ...settings, id: 'default', updatedAt: Date.now() };
    await db.settings.put(next);
    return next;
  },
};

export const careerRepository = {
  async getAll(): Promise<CareerSimulationRecord[]> {
    return db.careerSimulations.toArray();
  },
  async get(taskId: string): Promise<CareerSimulationRecord | undefined> {
    return db.careerSimulations.get(taskId);
  },
  async save(record: CareerSimulationRecord): Promise<void> {
    await db.careerSimulations.put({ ...record, updatedAt: Date.now() });
  },
};

export const backupRepository = {
  async exportAllJson(): Promise<string> {
    const payload = {
      version: 2,
      exportedAt: new Date().toISOString(),
      data: {
        userProfiles: await db.userProfiles.toArray(),
        gameProgress: await db.gameProgress.toArray(),
        missionAttempts: await db.missionAttempts.toArray(),
        lessonProgress: await db.lessonProgress.toArray(),
        quizAttempts: await db.quizAttempts.toArray(),
        projects: await db.projects.toArray(),
        projectFiles: await db.projectFiles.toArray(),
        submissions: await db.submissions.toArray(),
        skills: await db.skills.toArray(),
        achievements: await db.achievements.toArray(),
        inventory: await db.inventory.toArray(),
        careerSimulations: await db.careerSimulations.toArray(),
        dailyQuests: await db.dailyQuests.toArray(),
        settings: await db.settings.toArray(),
      },
    };
    return JSON.stringify(payload, null, 2);
  },

  async importAllJson(rawJson: string): Promise<void> {
    const parsed = JSON.parse(rawJson) as { version?: number; data?: Record<string, unknown[]> };
    if (!parsed || typeof parsed !== 'object' || !parsed.data) {
      throw new Error('Invalid DEVQUEST backup file format.');
    }
    const d = parsed.data;
    await db.transaction(
      'rw',
      [
        db.userProfiles,
        db.gameProgress,
        db.missionAttempts,
        db.lessonProgress,
        db.quizAttempts,
        db.projects,
        db.projectFiles,
        db.submissions,
        db.skills,
        db.achievements,
        db.inventory,
        db.careerSimulations,
        db.dailyQuests,
        db.settings,
      ],
      async () => {
        if (Array.isArray(d.userProfiles)) {
          await db.userProfiles.clear();
          await db.userProfiles.bulkPut(d.userProfiles as UserProfile[]);
        }
        if (Array.isArray(d.gameProgress)) {
          await db.gameProgress.clear();
          await db.gameProgress.bulkPut(d.gameProgress as GameProgress[]);
        }
        if (Array.isArray(d.missionAttempts)) {
          await db.missionAttempts.clear();
          await db.missionAttempts.bulkPut(d.missionAttempts as MissionAttempt[]);
        }
        if (Array.isArray(d.lessonProgress)) {
          await db.lessonProgress.clear();
          await db.lessonProgress.bulkPut(d.lessonProgress as LessonProgressRecord[]);
        }
        if (Array.isArray(d.quizAttempts)) {
          await db.quizAttempts.clear();
          await db.quizAttempts.bulkPut(d.quizAttempts as QuizAttemptRecord[]);
        }
        if (Array.isArray(d.projects)) {
          await db.projects.clear();
          await db.projects.bulkPut(d.projects as ProjectRecord[]);
        }
        if (Array.isArray(d.projectFiles)) {
          await db.projectFiles.clear();
          await db.projectFiles.bulkPut(d.projectFiles as ProjectFileItem[]);
        }
        if (Array.isArray(d.submissions)) {
          await db.submissions.clear();
          await db.submissions.bulkPut(d.submissions as SubmissionRecord[]);
        }
        if (Array.isArray(d.skills)) {
          await db.skills.clear();
          await db.skills.bulkPut(d.skills as SkillRecord[]);
        }
        if (Array.isArray(d.achievements)) {
          await db.achievements.clear();
          await db.achievements.bulkPut(d.achievements as AchievementRecord[]);
        }
        if (Array.isArray(d.inventory)) {
          await db.inventory.clear();
          await db.inventory.bulkPut(d.inventory as InventoryItemRecord[]);
        }
        if (Array.isArray(d.careerSimulations)) {
          await db.careerSimulations.clear();
          await db.careerSimulations.bulkPut(d.careerSimulations as CareerSimulationRecord[]);
        }
        if (Array.isArray(d.dailyQuests)) {
          await db.dailyQuests.clear();
          await db.dailyQuests.bulkPut(d.dailyQuests as DailyQuestRecord[]);
        }
        if (Array.isArray(d.settings)) {
          await db.settings.clear();
          await db.settings.bulkPut(d.settings as SettingsRecord[]);
        }
      },
    );
  },

  async resetAllData(): Promise<void> {
    await db.delete();
    await db.open();
    await initializeDatabaseDefaults();
  },
};
