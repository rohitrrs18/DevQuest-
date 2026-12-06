import Dexie, { type Table } from 'dexie';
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
  RegionDefinition,
  SettingsRecord,
  SkillRecord,
  SubmissionRecord,
  UserProfile,
} from '@/types';

export class DevQuestDatabase extends Dexie {
  userProfiles!: Table<UserProfile, string>;
  gameProgress!: Table<GameProgress, string>;
  regions!: Table<RegionDefinition, string>;
  missionAttempts!: Table<MissionAttempt, string>;
  lessonProgress!: Table<LessonProgressRecord, string>;
  quizAttempts!: Table<QuizAttemptRecord, string>;
  projects!: Table<ProjectRecord, string>;
  projectFiles!: Table<ProjectFileItem, string>;
  submissions!: Table<SubmissionRecord, string>;
  skills!: Table<SkillRecord, string>;
  achievements!: Table<AchievementRecord, string>;
  inventory!: Table<InventoryItemRecord, string>;
  careerSimulations!: Table<CareerSimulationRecord, string>;
  dailyQuests!: Table<DailyQuestRecord, string>;
  settings!: Table<SettingsRecord, string>;

  constructor() {
    super('DevQuestDB');

    this.version(1).stores({
      userProfiles: 'id, username, updatedAt',
      gameProgress: 'id, currentRegionId, updatedAt',
      regions: 'id, order, playableInRelease',
      missionAttempts: 'id, missionId, status, passed, completedAt',
      lessonProgress: 'id, courseId, lessonId, completed, lastVisitedAt',
      quizAttempts: 'id, courseId, lessonId, passed, attemptedAt',
      projects: 'id, missionId, careerTaskId, isPortfolioVisible, updatedAt',
      projectFiles: 'id, projectId, path, [projectId+path]',
      submissions: 'id, missionId, projectId, submittedAt',
      skills: 'id, category, level',
      achievements: 'id, unlockedAt',
      inventory: 'id, kind, acquiredAt',
      careerSimulations: 'id, stage, updatedAt',
      dailyQuests: 'id, date, completed',
      settings: 'id',
    });

    // Version 2 migration example: adds index on projects.runtime while preserving existing records
    this.version(2)
      .stores({
        projects: 'id, missionId, careerTaskId, runtime, isPortfolioVisible, updatedAt',
      })
      .upgrade(async (tx) => {
        await tx
          .table('projects')
          .toCollection()
          .modify((project: ProjectRecord) => {
            if (!project.runtime) {
              project.runtime = 'web';
            }
          });
      });
  }
}

export const db = new DevQuestDatabase();
