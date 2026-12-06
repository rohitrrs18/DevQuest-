import { create } from 'zustand';
import { ACHIEVEMENTS, calculateLevelFromXp } from '@/data/progression';
import { getMissionById } from '@/data/missions';
import { getCareerTaskById } from '@/data/careerTasks';
import {
  careerRepository,
  gameRepository,
  initializeDatabaseDefaults,
  learningRepository,
  missionRepository,
  profileRepository,
  progressionRepository,
  projectRepository,
} from '@/database/repositories';
import type {
  AchievementRecord,
  AvatarConfig,
  CareerSimulationRecord,
  DailyQuestRecord,
  GameProgress,
  InventoryItemRecord,
  LessonProgressRecord,
  MissionAttempt,
  MissionDefinition,
  MissionStatus,
  ProjectFileItem,
  ProjectRecord,
  QuizAttemptRecord,
  RegionId,
  SettingsRecord,
  SkillRecord,
  SubmissionRecord,
  UserProfile,
} from '@/types';

interface AppState {
  hydrated: boolean;
  isOnline: boolean;
  profile: UserProfile | null;
  gameProgress: GameProgress;
  missionAttempts: Record<string, MissionAttempt>;
  lessonProgress: Record<string, LessonProgressRecord>;
  quizAttempts: QuizAttemptRecord[];
  projects: ProjectRecord[];
  activeProjectId: string | null;
  activeProjectFiles: ProjectFileItem[];
  skills: SkillRecord[];
  achievements: AchievementRecord[];
  inventory: InventoryItemRecord[];
  careerSimulations: Record<string, CareerSimulationRecord>;
  dailyQuests: DailyQuestRecord[];
  settings: SettingsRecord;
  toastQueue: Array<{ id: string; title: string; subtitle?: string; kind: 'xp' | 'achievement' | 'info' | 'error' }>;

  hydrate: () => Promise<void>;
  setOnlineStatus: (online: boolean) => void;
  pushToast: (title: string, subtitle?: string, kind?: 'xp' | 'achievement' | 'info' | 'error') => void;
  dismissToast: (id: string) => void;

  createProfile: (input: { username: string; title: string; avatar: AvatarConfig }) => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  awardXp: (amount: number, sourceLabel?: string) => Promise<void>;
  updateGameProgress: (patch: Partial<GameProgress>) => Promise<void>;
  recordNpcInteraction: (npcId: string) => Promise<void>;

  getMissionStatus: (mission: MissionDefinition) => MissionStatus;
  openMissionInStudio: (missionId: string) => Promise<string>;
  openCareerInStudio: (careerTaskId: string) => Promise<string>;
  createScratchProject: (title: string, runtime: ProjectRecord['runtime']) => Promise<string>;
  loadProjectFiles: (projectId: string) => Promise<void>;
  saveProjectFile: (file: ProjectFileItem) => Promise<void>;
  createProjectFile: (projectId: string, path: string, language: ProjectFileItem['language'], content?: string) => Promise<void>;
  renameProjectFile: (fileId: string, newPath: string) => Promise<void>;
  deleteProjectFile: (fileId: string) => Promise<void>;
  resetMissionProject: (missionId: string) => Promise<void>;

  recordMissionSubmission: (submission: SubmissionRecord, mission: MissionDefinition) => Promise<void>;
  recordCareerSubmission: (careerTaskId: string, passed: boolean, score: number) => Promise<void>;
  unlockMissionHint: (missionId: string) => Promise<void>;

  markLessonCompleted: (courseId: string, lessonId: string, notes?: string) => Promise<void>;
  saveLessonNotes: (courseId: string, lessonId: string, notes: string) => Promise<void>;
  submitQuizAttempt: (attempt: QuizAttemptRecord) => Promise<void>;

  togglePortfolioVisibility: (projectId: string) => Promise<void>;
  updateProjectMetadata: (projectId: string, patch: Partial<ProjectRecord>) => Promise<void>;
  updateSettings: (patch: Partial<SettingsRecord>) => Promise<void>;
}

const todayStr = () => new Date().toISOString().slice(0, 10);

function uid(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function generateProjectReadme(project: ProjectRecord, files: ProjectFileItem[]): string {
  const fileList = files.map((f) => `- \`${f.path}\` (${f.language})`).join('\n');
  return `# ${project.title}\n\n${project.description}\n\n## Technologies\n${project.technologies.map((t) => `- ${t}`).join('\n')}\n\n## Assessment\n- Runtime: \`${project.runtime}\`\n- Score: ${project.assessmentScore ?? 'In Progress'}%\n\n## Files\n${fileList}\n\n---\n*Built inside DEVQUEST — Local-First RPG Developer Studio*\n`;
}

export const useAppStore = create<AppState>((set, get) => ({
  hydrated: false,
  isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
  profile: null,
  gameProgress: {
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
  },
  missionAttempts: {},
  lessonProgress: {},
  quizAttempts: [],
  projects: [],
  activeProjectId: null,
  activeProjectFiles: [],
  skills: [],
  achievements: [],
  inventory: [],
  careerSimulations: {},
  dailyQuests: [],
  settings: {
    id: 'default',
    editorFontSize: 14,
    editorTabSize: 2,
    wordWrap: true,
    soundEnabled: true,
    showMobileControls: false,
    autosaveIntervalMs: 1500,
    updatedAt: Date.now(),
  },
  toastQueue: [],

  setOnlineStatus: (online) => set({ isOnline: online }),

  pushToast: (title, subtitle, kind = 'info') => {
    const id = uid('toast');
    set((s) => ({ toastQueue: [...s.toastQueue, { id, title, subtitle, kind }] }));
    setTimeout(() => {
      get().dismissToast(id);
    }, 4500);
  },

  dismissToast: (id) => {
    set((s) => ({ toastQueue: s.toastQueue.filter((t) => t.id !== id) }));
  },

  hydrate: async () => {
    await initializeDatabaseDefaults();
    const [
      profile,
      gameProgress,
      attemptsArr,
      lessonArr,
      quizAttempts,
      projects,
      skills,
      achievements,
      inventory,
      careerArr,
      dailyQuests,
      settings,
    ] = await Promise.all([
      profileRepository.getActive(),
      gameRepository.getProgress(),
      missionRepository.getAllAttempts(),
      learningRepository.getAllLessonProgress(),
      learningRepository.getQuizAttempts(),
      projectRepository.getAllProjects(),
      progressionRepository.getSkills(),
      progressionRepository.getAchievements(),
      progressionRepository.getInventory(),
      careerRepository.getAll(),
      progressionRepository.getDailyQuests(),
      progressionRepository.getSettings(),
    ]);

    const missionAttempts: Record<string, MissionAttempt> = {};
    for (const a of attemptsArr) missionAttempts[a.missionId] = a;

    const lessonProgress: Record<string, LessonProgressRecord> = {};
    for (const l of lessonArr) lessonProgress[l.id] = l;

    const careerSimulations: Record<string, CareerSimulationRecord> = {};
    for (const c of careerArr) careerSimulations[c.id] = c;

    let activeProjectId: string | null = projects[0]?.id ?? null;
    let activeProjectFiles: ProjectFileItem[] = [];
    if (activeProjectId) {
      activeProjectFiles = await projectRepository.getFiles(activeProjectId);
    }

    set({
      hydrated: true,
      profile: profile ?? null,
      gameProgress,
      missionAttempts,
      lessonProgress,
      quizAttempts,
      projects,
      activeProjectId,
      activeProjectFiles,
      skills,
      achievements,
      inventory,
      careerSimulations,
      dailyQuests,
      settings,
    });
  },

  createProfile: async ({ username, title, avatar }) => {
    const now = Date.now();
    const newProfile: UserProfile = {
      id: 'hero-1',
      username: username.trim() || 'DevHero',
      title: title.trim() || 'Apprentice Engineer',
      avatar,
      xp: 25,
      level: 1,
      rank: 'Code Rookie',
      streakDays: 1,
      lastActiveDate: todayStr(),
      createdAt: now,
      updatedAt: now,
    };
    await profileRepository.save(newProfile);
    const unlocked = await progressionRepository.unlockAchievement('first-steps');
    const achievements = await progressionRepository.getAchievements();
    set({ profile: newProfile, achievements });
    if (unlocked) {
      get().pushToast('Achievement Unlocked: Welcome to Devoria', '+25 XP Starter Bonus', 'achievement');
    }
  },

  updateProfile: async (patch) => {
    const current = get().profile;
    if (!current) return;
    const updated: UserProfile = { ...current, ...patch, updatedAt: Date.now() };
    await profileRepository.save(updated);
    set({ profile: updated });
  },

  awardXp: async (amount, sourceLabel) => {
    const current = get().profile;
    if (!current || amount <= 0) return;
    const nextXp = current.xp + amount;
    const calc = calculateLevelFromXp(nextXp);
    const leveledUp = calc.level > current.level;

    // Streak update
    const today = todayStr();
    let streakDays = current.streakDays;
    if (current.lastActiveDate !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      streakDays = current.lastActiveDate === yesterday ? current.streakDays + 1 : 1;
    }

    const updated: UserProfile = {
      ...current,
      xp: nextXp,
      level: calc.level,
      rank: calc.rank,
      streakDays,
      lastActiveDate: today,
      updatedAt: Date.now(),
    };
    await profileRepository.save(updated);

    // Unlock regions based on XP thresholds
    const unlockedRegions = [...get().gameProgress.unlockedRegions];
    const addRegion = (r: RegionId) => {
      if (!unlockedRegions.includes(r)) unlockedRegions.push(r);
    };
    addRegion('logic-village');
    addRegion('html-village');
    addRegion('css-city');
    if (nextXp >= 800) addRegion('js-forest');

    const gp = await gameRepository.saveProgress({ unlockedRegions });
    set({ profile: updated, gameProgress: gp });

    get().pushToast(
      `+${amount} XP${sourceLabel ? ` · ${sourceLabel}` : ''}`,
      leveledUp ? `LEVEL UP! You reached Level ${calc.level} (${calc.rank})` : undefined,
      'xp',
    );
  },

  updateGameProgress: async (patch) => {
    const updated = await gameRepository.saveProgress(patch);
    set({ gameProgress: updated });
  },

  recordNpcInteraction: async (npcId) => {
    const gp = get().gameProgress;
    const talked = gp.talkedToNpcs.includes(npcId) ? gp.talkedToNpcs : [...gp.talkedToNpcs, npcId];
    const updatedGp = await gameRepository.saveProgress({ talkedToNpcs: talked });
    set({ gameProgress: updatedGp });

    // Check Town Listener achievement (Byte, Rex, Bit)
    if (['prof-byte', 'rex', 'bit'].every((id) => talked.includes(id))) {
      const unlocked = await progressionRepository.unlockAchievement('npc-connector');
      if (unlocked) {
        const achievements = await progressionRepository.getAchievements();
        set({ achievements });
        get().pushToast('Achievement Unlocked: Town Listener', '+50 XP', 'achievement');
        await get().awardXp(50, 'Town Listener');
      }
    }

    // Update daily NPC quest
    const quests = get().dailyQuests;
    const npcQuest = quests.find((q) => q.kind === 'npc' && !q.completed);
    if (npcQuest) {
      const nextCount = Math.min(npcQuest.targetCount, npcQuest.currentCount + 1);
      const completed = nextCount >= npcQuest.targetCount;
      const updatedQuest = { ...npcQuest, currentCount: nextCount, completed };
      await progressionRepository.saveDailyQuest(updatedQuest);
      set({
        dailyQuests: quests.map((q) => (q.id === updatedQuest.id ? updatedQuest : q)),
      });
      if (completed) {
        await get().awardXp(updatedQuest.xpReward, `Daily Quest: ${updatedQuest.title}`);
      }
    }
  },

  getMissionStatus: (mission) => {
    const attempts = get().missionAttempts;
    const attempt = attempts[mission.id];
    if (attempt) return attempt.status;
    const prereqsMet = mission.prerequisites.every((pid) => attempts[pid]?.passed);
    return prereqsMet ? 'AVAILABLE' : 'LOCKED';
  },

  openMissionInStudio: async (missionId) => {
    const mission = getMissionById(missionId);
    if (!mission) throw new Error(`Mission ${missionId} not found`);

    let project = await projectRepository.getProjectByMission(missionId);
    let files: ProjectFileItem[] = [];

    if (!project) {
      const projectId = `proj-${mission.id}`;
      project = {
        id: projectId,
        missionId: mission.id,
        title: mission.title,
        description: mission.description,
        runtime: mission.runtime,
        technologies: [mission.runtime.toUpperCase()],
        isPortfolioVisible: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      await projectRepository.saveProject(project);
      files = mission.starterFiles.map((sf) => ({
        id: `${projectId}::${sf.path}`,
        projectId,
        path: sf.path,
        content: sf.content,
        language: sf.language,
        updatedAt: Date.now(),
      }));
      await projectRepository.saveFiles(files);
    } else {
      files = await projectRepository.getFiles(project.id);
    }

    // Mark mission IN_PROGRESS if not already PASSED
    const existingAttempt = get().missionAttempts[missionId];
    if (!existingAttempt || existingAttempt.status === 'AVAILABLE' || existingAttempt.status === 'LOCKED') {
      const nextAttempt: MissionAttempt = {
        id: missionId,
        missionId,
        status: 'IN_PROGRESS',
        score: existingAttempt?.score ?? 0,
        passed: existingAttempt?.passed ?? false,
        attemptsCount: existingAttempt?.attemptsCount ?? 0,
        unlockedHints: existingAttempt?.unlockedHints ?? 0,
      };
      await missionRepository.saveAttempt(nextAttempt);
      set((s) => ({
        missionAttempts: { ...s.missionAttempts, [missionId]: nextAttempt },
      }));
    }

    const projects = await projectRepository.getAllProjects();
    set({
      projects,
      activeProjectId: project.id,
      activeProjectFiles: files,
    });
    return project.id;
  },

  openCareerInStudio: async (careerTaskId) => {
    const task = getCareerTaskById(careerTaskId);
    if (!task) throw new Error(`Career task ${careerTaskId} not found`);

    const projectId = `proj-${task.id}`;
    let project = await projectRepository.getProject(projectId);
    let files: ProjectFileItem[] = [];

    if (!project) {
      project = {
        id: projectId,
        careerTaskId: task.id,
        title: `${task.clientOrCompany}: ${task.title}`,
        description: task.brief,
        runtime: task.runtime,
        technologies: task.technologies,
        isPortfolioVisible: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      await projectRepository.saveProject(project);
      files = task.starterFiles.map((sf) => ({
        id: `${projectId}::${sf.path}`,
        projectId,
        path: sf.path,
        content: sf.content,
        language: sf.language,
        updatedAt: Date.now(),
      }));
      await projectRepository.saveFiles(files);
    } else {
      files = await projectRepository.getFiles(projectId);
    }

    let sim = get().careerSimulations[careerTaskId];
    if (!sim) {
      sim = {
        id: careerTaskId,
        stage: 'IN_PROGRESS',
        projectId,
        clientFeedback: [`[${task.clientOrCompany}] Brief accepted. Waiting for initial build.`],
        updatedAt: Date.now(),
      };
      await careerRepository.save(sim);
    }

    const projects = await projectRepository.getAllProjects();
    set((s) => ({
      projects,
      activeProjectId: projectId,
      activeProjectFiles: files,
      careerSimulations: { ...s.careerSimulations, [careerTaskId]: sim },
    }));
    return projectId;
  },

  createScratchProject: async (title, runtime) => {
    const projectId = uid('sandbox');
    const project: ProjectRecord = {
      id: projectId,
      title: title.trim() || 'Sandbox Project',
      description: 'Custom sandbox project created in Developer Studio.',
      runtime,
      technologies: [runtime.toUpperCase()],
      isPortfolioVisible: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const starter: ProjectFileItem[] =
      runtime === 'web'
        ? [
            {
              id: `${projectId}::index.html`,
              projectId,
              path: 'index.html',
              language: 'html',
              content: `<!DOCTYPE html>\n<html lang="en">\n<head><meta charset="UTF-8"><link rel="stylesheet" href="styles.css"><title>${project.title}</title></head>\n<body>\n  <h1>${project.title}</h1>\n  <p>Edit HTML, CSS, and JS in the Developer Studio.</p>\n  <script src="app.js"></script>\n</body>\n</html>\n`,
              updatedAt: Date.now(),
            },
            {
              id: `${projectId}::styles.css`,
              projectId,
              path: 'styles.css',
              language: 'css',
              content: `body { font-family: system-ui; background: #0b101b; color: #f8fafc; padding: 24px; }\n`,
              updatedAt: Date.now(),
            },
            {
              id: `${projectId}::app.js`,
              projectId,
              path: 'app.js',
              language: 'javascript',
              content: `console.log("Sandbox ready!");\n`,
              updatedAt: Date.now(),
            },
          ]
        : [
            {
              id: `${projectId}::main.${runtime === 'python' ? 'py' : runtime === 'sql' ? 'sql' : runtime === 'typescript' ? 'ts' : 'js'}`,
              projectId,
              path: `main.${runtime === 'python' ? 'py' : runtime === 'sql' ? 'sql' : runtime === 'typescript' ? 'ts' : 'js'}`,
              language: runtime === 'python' ? 'python' : runtime === 'sql' ? 'sql' : runtime === 'typescript' ? 'typescript' : 'javascript',
              content:
                runtime === 'sql'
                  ? `SELECT name, role, level FROM heroes ORDER BY level DESC;\n`
                  : runtime === 'python'
                    ? `print("Hello from DevQuest Python Sandbox!")\n`
                    : `console.log("Hello from DevQuest Sandbox!");\n`,
              updatedAt: Date.now(),
            },
          ];

    await projectRepository.saveProject(project);
    await projectRepository.saveFiles(starter);
    const projects = await projectRepository.getAllProjects();
    set({ projects, activeProjectId: projectId, activeProjectFiles: starter });
    return projectId;
  },

  loadProjectFiles: async (projectId) => {
    const files = await projectRepository.getFiles(projectId);
    set({ activeProjectId: projectId, activeProjectFiles: files });
  },

  saveProjectFile: async (file) => {
    const next = { ...file, updatedAt: Date.now() };
    await projectRepository.saveFile(next);
    set((s) => ({
      activeProjectFiles: s.activeProjectFiles.map((f) => (f.id === next.id ? next : f)),
    }));
  },

  createProjectFile: async (projectId, path, language, content = '') => {
    const cleanPath = path.replace(/^\/+/, '').trim();
    if (!cleanPath) return;
    const newFile: ProjectFileItem = {
      id: `${projectId}::${cleanPath}`,
      projectId,
      path: cleanPath,
      language,
      content,
      updatedAt: Date.now(),
    };
    await projectRepository.saveFile(newFile);
    const files = await projectRepository.getFiles(projectId);
    set({ activeProjectFiles: files });
  },

  renameProjectFile: async (fileId, newPath) => {
    const clean = newPath.replace(/^\/+/, '').trim();
    if (!clean) return;
    const existing = get().activeProjectFiles.find((f) => f.id === fileId);
    if (!existing) return;
    const ext = clean.split('.').pop()?.toLowerCase();
    const langMap: Record<string, ProjectFileItem['language']> = {
      html: 'html',
      css: 'css',
      js: 'javascript',
      ts: 'typescript',
      py: 'python',
      sql: 'sql',
      json: 'json',
      md: 'markdown',
    };
    const nextFile: ProjectFileItem = {
      ...existing,
      id: `${existing.projectId}::${clean}`,
      path: clean,
      language: langMap[ext ?? ''] ?? existing.language,
      updatedAt: Date.now(),
    };
    await projectRepository.deleteFile(fileId);
    await projectRepository.saveFile(nextFile);
    const files = await projectRepository.getFiles(existing.projectId);
    set({ activeProjectFiles: files });
  },

  deleteProjectFile: async (fileId) => {
    const activeId = get().activeProjectId;
    await projectRepository.deleteFile(fileId);
    if (activeId) {
      const files = await projectRepository.getFiles(activeId);
      set({ activeProjectFiles: files });
    }
  },

  resetMissionProject: async (missionId) => {
    const mission = getMissionById(missionId);
    if (!mission) return;
    const projectId = `proj-${mission.id}`;
    const files: ProjectFileItem[] = mission.starterFiles.map((sf) => ({
      id: `${projectId}::${sf.path}`,
      projectId,
      path: sf.path,
      content: sf.content,
      language: sf.language,
      updatedAt: Date.now(),
    }));
    await projectRepository.replaceProjectFiles(projectId, files);
    set({ activeProjectFiles: files });
    get().pushToast('Project Reset', 'Starter files restored.', 'info');
  },

  recordMissionSubmission: async (submission, mission) => {
    await missionRepository.addSubmission(submission);

    const prev = get().missionAttempts[mission.id];
    const alreadyPassed = Boolean(prev?.passed);
    const nextStatus: MissionStatus = submission.passed ? 'PASSED' : 'SUBMITTED';
    const nextAttempt: MissionAttempt = {
      id: mission.id,
      missionId: mission.id,
      status: nextStatus,
      score: Math.max(prev?.score ?? 0, submission.score),
      passed: alreadyPassed || submission.passed,
      attemptsCount: (prev?.attemptsCount ?? 0) + 1,
      lastSubmittedAt: submission.submittedAt,
      completedAt: submission.passed && !alreadyPassed ? submission.submittedAt : prev?.completedAt,
      unlockedHints: prev?.unlockedHints ?? 0,
    };
    await missionRepository.saveAttempt(nextAttempt);

    const nextAttemptsMap = { ...get().missionAttempts, [mission.id]: nextAttempt };
    set({ missionAttempts: nextAttemptsMap });

    // Save assessment score and auto-generate README on the linked project
    const project = await projectRepository.getProject(submission.projectId);
    if (project) {
      const files = await projectRepository.getFiles(project.id);
      const updatedProject: ProjectRecord = {
        ...project,
        assessmentScore: Math.max(project.assessmentScore ?? 0, submission.score),
        isPortfolioVisible: submission.passed ? true : project.isPortfolioVisible,
        readmeContent: generateProjectReadme(
          { ...project, assessmentScore: submission.score },
          files,
        ),
        updatedAt: Date.now(),
      };
      await projectRepository.saveProject(updatedProject);
      const projects = await projectRepository.getAllProjects();
      set({ projects });
    }

    // Only grant rewards on first pass (prevents repeated fake XP farming)
    if (submission.passed && !alreadyPassed) {
      await get().awardXp(mission.reward.xp, mission.title);

      // Update skill XP
      const currentSkills = [...get().skills];
      for (const rewardSkill of mission.reward.skills) {
        const idx = currentSkills.findIndex((s) => s.id === rewardSkill.skillId);
        if (idx >= 0) {
          const sk = { ...currentSkills[idx] };
          sk.xp += rewardSkill.points;
          while (sk.xp >= sk.maxXp) {
            sk.xp -= sk.maxXp;
            sk.level += 1;
            sk.maxXp = Math.round(sk.maxXp * 1.3);
          }
          currentSkills[idx] = sk;
          await progressionRepository.saveSkill(sk);
        }
      }
      set({ skills: currentSkills });

      // Boss badge reward
      if (mission.reward.badgeId && mission.bossData) {
        const gp = get().gameProgress;
        if (!gp.earnedBadges.includes(mission.bossData.badgeName)) {
          const earnedBadges = [...gp.earnedBadges, mission.bossData.badgeName];
          const completedRegions = gp.completedRegions.includes(mission.regionId)
            ? gp.completedRegions
            : [...gp.completedRegions, mission.regionId];
          const updatedGp = await gameRepository.saveProgress({ earnedBadges, completedRegions });
          set({ gameProgress: updatedGp });
          await progressionRepository.addInventoryItem({
            id: mission.reward.badgeId,
            name: mission.bossData.badgeName,
            description: `Earned by defeating ${mission.bossData.leaderName}.`,
            kind: 'badge',
            acquiredAt: Date.now(),
          });
          const inventory = await progressionRepository.getInventory();
          set({ inventory });
        }
      }

      // Achievement checks
      const passedCount = Object.values(nextAttemptsMap).filter((a) => a.passed).length;
      const toUnlock: string[] = [];
      if (passedCount >= 1) toUnlock.push('first-mission');
      if (passedCount >= 5) toUnlock.push('five-missions');
      if (passedCount >= 10) toUnlock.push('ten-missions');
      if (mission.category === 'debugging') toUnlock.push('bug-hunter');
      if (mission.id === 'hv-boss-elder-markup') toUnlock.push('html-gym-victor');
      if (mission.id === 'cc-boss-architect-gridia') toUnlock.push('css-gym-victor');
      if (mission.id === 'jf-boss-debug-app') toUnlock.push('js-gym-victor');

      for (const achId of toUnlock) {
        const newly = await progressionRepository.unlockAchievement(achId);
        if (newly) {
          const def = ACHIEVEMENTS.find((a) => a.id === achId);
          if (def) {
            get().pushToast(`Achievement: ${def.title}`, `+${def.xpBonus} XP`, 'achievement');
            await get().awardXp(def.xpBonus, def.title);
          }
        }
      }
      set({ achievements: await progressionRepository.getAchievements() });

      // Daily mission quest
      const quests = get().dailyQuests;
      const mq = quests.find((q) => q.kind === 'mission' && !q.completed);
      if (mq) {
        const nextCount = Math.min(mq.targetCount, mq.currentCount + 1);
        const completed = nextCount >= mq.targetCount;
        const updatedQ = { ...mq, currentCount: nextCount, completed };
        await progressionRepository.saveDailyQuest(updatedQ);
        set({ dailyQuests: quests.map((q) => (q.id === updatedQ.id ? updatedQ : q)) });
        if (completed) {
          await get().awardXp(updatedQ.xpReward, `Daily Quest: ${updatedQ.title}`);
        }
      }
    }
  },

  recordCareerSubmission: async (careerTaskId, passed, score) => {
    const task = getCareerTaskById(careerTaskId);
    if (!task) return;
    const prev = get().careerSimulations[careerTaskId];
    const projectId = `proj-${task.id}`;
    const alreadyDelivered = prev?.stage === 'DELIVERED';

    let nextStage: CareerSimulationRecord['stage'] = prev?.stage ?? 'IN_PROGRESS';
    const feedback = [...(prev?.clientFeedback ?? [])];

    if (!passed) {
      feedback.push(`Submission scored ${score}%. Review failing acceptance checks and resubmit.`);
    } else if (!prev || prev.stage === 'IN_PROGRESS' || prev.stage === 'BRIEFED') {
      nextStage = 'CHANGE_REQUEST';
      feedback.push(`v1 Passed (${score}%)! ${task.changeRequest.clientMessage}`);
      get().pushToast(
        `Client Update from ${task.clientOrCompany}`,
        'Initial build approved! New Change Request added.',
        'info',
      );
    } else if (prev.stage === 'CHANGE_REQUEST') {
      nextStage = 'DELIVERED';
      feedback.push(`Final Delivery Approved (${score}%)! Project added to your Portfolio.`);
      if (!alreadyDelivered) {
        await get().awardXp(task.rewardXp, `Delivered: ${task.title}`);
        const newly = await progressionRepository.unlockAchievement('career-shipped');
        if (newly) {
          set({ achievements: await progressionRepository.getAchievements() });
          await get().awardXp(175, 'Production Shipper');
        }
      }
      const project = await projectRepository.getProject(projectId);
      if (project) {
        const files = await projectRepository.getFiles(projectId);
        await projectRepository.saveProject({
          ...project,
          assessmentScore: score,
          isPortfolioVisible: true,
          readmeContent: generateProjectReadme({ ...project, assessmentScore: score }, files),
        });
        set({ projects: await projectRepository.getAllProjects() });
      }
    }

    const updated: CareerSimulationRecord = {
      id: careerTaskId,
      stage: nextStage,
      projectId,
      firstPassScore: prev?.firstPassScore ?? (passed ? score : undefined),
      finalScore: nextStage === 'DELIVERED' ? score : prev?.finalScore,
      clientFeedback: feedback,
      updatedAt: Date.now(),
    };
    await careerRepository.save(updated);
    set((s) => ({
      careerSimulations: { ...s.careerSimulations, [careerTaskId]: updated },
    }));
  },

  unlockMissionHint: async (missionId) => {
    const mission = getMissionById(missionId);
    if (!mission) return;
    const prev = get().missionAttempts[missionId];
    const next: MissionAttempt = {
      id: missionId,
      missionId,
      status: prev?.status ?? 'IN_PROGRESS',
      score: prev?.score ?? 0,
      passed: prev?.passed ?? false,
      attemptsCount: prev?.attemptsCount ?? 0,
      unlockedHints: Math.min(mission.hints.length, (prev?.unlockedHints ?? 0) + 1),
    };
    await missionRepository.saveAttempt(next);
    set((s) => ({ missionAttempts: { ...s.missionAttempts, [missionId]: next } }));
  },

  markLessonCompleted: async (courseId, lessonId, notes) => {
    const id = `${courseId}:${lessonId}`;
    const existing = get().lessonProgress[id];
    const alreadyCompleted = Boolean(existing?.completed);
    const record: LessonProgressRecord = {
      id,
      courseId,
      lessonId,
      completed: true,
      notes: notes ?? existing?.notes ?? '',
      lastVisitedAt: Date.now(),
    };
    await learningRepository.saveLessonProgress(record);
    const nextMap = { ...get().lessonProgress, [id]: record };
    set({ lessonProgress: nextMap });

    if (!alreadyCompleted) {
      await get().awardXp(25, 'Lesson Completed');
      const quests = get().dailyQuests;
      const lq = quests.find((q) => q.kind === 'lesson' && !q.completed);
      if (lq) {
        const nextCount = Math.min(lq.targetCount, lq.currentCount + 1);
        const completed = nextCount >= lq.targetCount;
        const updatedQ = { ...lq, currentCount: nextCount, completed };
        await progressionRepository.saveDailyQuest(updatedQ);
        set({ dailyQuests: quests.map((q) => (q.id === updatedQ.id ? updatedQ : q)) });
        if (completed) await get().awardXp(updatedQ.xpReward, `Daily Quest: ${updatedQ.title}`);
      }
    }

    const completedLessons = Object.values(nextMap).filter((l) => l.completed).length;
    const passedQuiz = get().quizAttempts.some((q) => q.passed);
    if (completedLessons >= 3 && passedQuiz) {
      const newly = await progressionRepository.unlockAchievement('scholar');
      if (newly) {
        set({ achievements: await progressionRepository.getAchievements() });
        await get().awardXp(75, 'Academy Scholar');
      }
    }
  },

  saveLessonNotes: async (courseId, lessonId, notes) => {
    const id = `${courseId}:${lessonId}`;
    const existing = get().lessonProgress[id];
    const record: LessonProgressRecord = {
      id,
      courseId,
      lessonId,
      completed: existing?.completed ?? false,
      notes,
      lastVisitedAt: Date.now(),
    };
    await learningRepository.saveLessonProgress(record);
    set((s) => ({ lessonProgress: { ...s.lessonProgress, [id]: record } }));
  },

  submitQuizAttempt: async (attempt) => {
    const prevPassed = get().quizAttempts.some((q) => q.lessonId === attempt.lessonId && q.passed);
    await learningRepository.saveQuizAttempt(attempt);
    const quizAttempts = await learningRepository.getQuizAttempts();
    set({ quizAttempts });
    if (attempt.passed) {
      await get().markLessonCompleted(attempt.courseId, attempt.lessonId);
      if (!prevPassed) {
        await get().awardXp(40, 'Quiz Passed');
      }
    }
  },

  togglePortfolioVisibility: async (projectId) => {
    const proj = get().projects.find((p) => p.id === projectId);
    if (!proj) return;
    await projectRepository.saveProject({ ...proj, isPortfolioVisible: !proj.isPortfolioVisible });
    set({ projects: await projectRepository.getAllProjects() });
  },

  updateProjectMetadata: async (projectId, patch) => {
    const proj = get().projects.find((p) => p.id === projectId);
    if (!proj) return;
    await projectRepository.saveProject({ ...proj, ...patch });
    set({ projects: await projectRepository.getAllProjects() });
  },

  updateSettings: async (patch) => {
    const updated = await progressionRepository.saveSettings(patch);
    set({ settings: updated });
  },
}));
