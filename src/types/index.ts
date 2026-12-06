export type DeveloperRank =
  | 'Code Rookie'
  | 'Junior Coder'
  | 'Developer'
  | 'Software Engineer'
  | 'Senior Developer'
  | 'Master Architect';

export type AvatarStyle = 'byte-knight' | 'cyber-mage' | 'pixel-ranger' | 'syntax-sage';

export interface AvatarConfig {
  style: AvatarStyle;
  hairColor: string;
  jacketColor: string;
  accentColor: string;
}

export interface UserProfile {
  id: string;
  username: string;
  title: string;
  avatar: AvatarConfig;
  xp: number;
  level: number;
  rank: DeveloperRank;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  createdAt: number;
  updatedAt: number;
}

export type RegionId =
  | 'logic-village'
  | 'html-village'
  | 'css-city'
  | 'js-forest'
  | 'git-mountains'
  | 'react-kingdom'
  | 'backend-ocean'
  | 'database-desert'
  | 'mobile-metropolis'
  | 'security-citadel'
  | 'cloud-frontier'
  | 'ai-dimension'
  | 'final-source-core';

export interface RegionDefinition {
  id: RegionId;
  order: number;
  name: string;
  subtitle: string;
  description: string;
  discipline: string;
  playableInRelease: boolean;
  unlockRequirementXp: number;
  prerequisiteRegionId?: RegionId;
  gymLeaderName?: string;
  gymBadgeName?: string;
  themeColor: string;
  mapWidth: number;
  mapHeight: number;
}

export interface GameProgress {
  id: string; // 'active'
  currentRegionId: RegionId;
  currentMapId: string; // e.g., 'logic-village' | 'logic-village-academy'
  playerX: number;
  playerY: number;
  facing: 'up' | 'down' | 'left' | 'right';
  unlockedRegions: RegionId[];
  completedRegions: RegionId[];
  earnedBadges: string[];
  talkedToNpcs: string[];
  storyFlags: Record<string, boolean>;
  updatedAt: number;
}

export type MissionCategory =
  | 'learning'
  | 'coding'
  | 'debugging'
  | 'client'
  | 'boss'
  | 'collaboration'
  | 'capstone';

export type MissionDifficulty = 'Beginner' | 'Intermediate' | 'Advanced' | 'Boss';

export type MissionStatus = 'LOCKED' | 'AVAILABLE' | 'IN_PROGRESS' | 'SUBMITTED' | 'PASSED';

export type ProjectRuntime = 'web' | 'javascript' | 'typescript' | 'python' | 'sql';

export interface ProjectFileItem {
  id: string;
  projectId: string;
  path: string; // e.g. 'index.html', 'styles/main.css', 'src/app.js'
  content: string;
  language: 'html' | 'css' | 'javascript' | 'typescript' | 'python' | 'sql' | 'json' | 'markdown';
  isFolder?: boolean;
  updatedAt: number;
}

export interface MissionTestCase {
  id: string;
  label: string;
  category: 'functionality' | 'requirements' | 'quality' | 'edge_cases' | 'testing' | 'docs';
  type:
    | 'dom_exists'
    | 'dom_text_includes'
    | 'dom_count_min'
    | 'dom_attr'
    | 'css_rule_exists'
    | 'css_contains'
    | 'js_expression'
    | 'js_function_io'
    | 'js_console_includes'
    | 'sql_query_match'
    | 'file_exists'
    | 'code_pattern'
    | 'code_no_pattern'
    | 'comments_min';
  targetFile?: string;
  selector?: string;
  expected?: string | number | boolean | unknown[] | Record<string, unknown>;
  functionName?: string;
  args?: unknown[];
  pattern?: string;
  hint: string;
}

export interface MissionDefinition {
  id: string;
  title: string;
  description: string;
  regionId: RegionId;
  category: MissionCategory;
  difficulty: MissionDifficulty;
  runtime: ProjectRuntime;
  story: string;
  npcId?: string;
  requirements: string[];
  technicalConstraints: string[];
  starterFiles: Array<{
    path: string;
    content: string;
    language: ProjectFileItem['language'];
  }>;
  acceptanceTests: MissionTestCase[];
  hints: string[];
  reward: {
    xp: number;
    skills: Array<{ skillId: string; points: number }>;
    badgeId?: string;
    itemId?: string;
  };
  prerequisites: string[];
  completionCriteria: string;
  isBoss?: boolean;
  bossData?: {
    leaderName: string;
    leaderTitle: string;
    introDialogue: string[];
    victoryDialogue: string[];
    badgeName: string;
  };
}

export interface MissionAttempt {
  id: string;
  missionId: string;
  status: MissionStatus;
  score: number;
  passed: boolean;
  attemptsCount: number;
  lastSubmittedAt?: number;
  completedAt?: number;
  unlockedHints: number;
}

export interface EvaluationBreakdown {
  functionality: number; // 0..100, weight 40%
  requirements: number;  // 0..100, weight 20%
  codeQuality: number;   // 0..100, weight 15%
  edgeCases: number;     // 0..100, weight 10%
  testing: number;       // 0..100, weight 10%
  documentation: number; // 0..100, weight 5%
  totalScore: number;    // weighted 0..100
}

export interface TestCaseResult {
  testId: string;
  label: string;
  category: MissionTestCase['category'];
  passed: boolean;
  message: string;
  hint?: string;
}

export interface SubmissionRecord {
  id: string;
  missionId: string;
  projectId: string;
  score: number;
  passed: boolean;
  breakdown: EvaluationBreakdown;
  results: TestCaseResult[];
  submittedAt: number;
}

export interface ProjectRecord {
  id: string;
  missionId?: string;
  careerTaskId?: string;
  title: string;
  description: string;
  runtime: ProjectRuntime;
  technologies: string[];
  isPortfolioVisible: boolean;
  readmeContent?: string;
  assessmentScore?: number;
  previewUrl?: string;
  githubUrl?: string;
  createdAt: number;
  updatedAt: number;
}

export interface CourseQuizQuestion {
  id: string;
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonSlide {
  title: string;
  body: string;
  codeExample?: string;
  language?: string;
}

export interface LessonDefinition {
  id: string;
  courseId: string;
  moduleId: string;
  title: string;
  durationMinutes: number;
  type: 'text' | 'slides' | 'exercise' | 'quiz';
  content: string;
  slides?: LessonSlide[];
  codeSnippet?: string;
  language?: ProjectRuntime;
  quiz?: CourseQuizQuestion[];
  linkedMissionId?: string;
}

export interface CourseModule {
  id: string;
  title: string;
  description: string;
  lessons: LessonDefinition[];
}

export interface CourseDefinition {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  regionId: RegionId;
  level: 'Beginner' | 'Intermediate';
  color: string;
  modules: CourseModule[];
}

export interface LessonProgressRecord {
  id: string; // `${courseId}:${lessonId}`
  courseId: string;
  lessonId: string;
  completed: boolean;
  notes: string;
  lastVisitedAt: number;
}

export interface QuizAttemptRecord {
  id: string;
  courseId: string;
  lessonId: string;
  score: number;
  totalQuestions: number;
  passed: boolean;
  answers: number[];
  attemptedAt: number;
}

export interface SkillRecord {
  id: string;
  name: string;
  category: 'Core Logic' | 'Frontend' | 'Backend' | 'Data' | 'Tooling';
  level: number;
  xp: number;
  maxXp: number;
  description: string;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpBonus: number;
  category: 'exploration' | 'coding' | 'learning' | 'boss' | 'career';
}

export interface AchievementRecord {
  id: string;
  unlockedAt: number;
}

export interface InventoryItemRecord {
  id: string;
  name: string;
  description: string;
  kind: 'badge' | 'tool' | 'collectible';
  acquiredAt: number;
}

export type CareerModeType =
  | 'freelance'
  | 'startup'
  | 'bugfix'
  | 'codereview'
  | 'interview'
  | 'capstone';

export interface CareerTaskDefinition {
  id: string;
  mode: CareerModeType;
  clientOrCompany: string;
  roleTitle: string;
  title: string;
  brief: string;
  runtime: ProjectRuntime;
  tasksChecklist: string[];
  changeRequest: {
    triggerAfterFirstPass: boolean;
    clientMessage: string;
    additionalRequirement: string;
    additionalTest: MissionTestCase;
  };
  starterFiles: MissionDefinition['starterFiles'];
  acceptanceTests: MissionTestCase[];
  rewardXp: number;
  technologies: string[];
}

export interface CareerSimulationRecord {
  id: string; // careerTaskId
  stage: 'BRIEFED' | 'IN_PROGRESS' | 'CHANGE_REQUEST' | 'DELIVERED';
  projectId: string;
  firstPassScore?: number;
  finalScore?: number;
  clientFeedback: string[];
  updatedAt: number;
}

export interface DailyQuestRecord {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  description: string;
  targetCount: number;
  currentCount: number;
  xpReward: number;
  completed: boolean;
  kind: 'mission' | 'lesson' | 'quiz' | 'npc';
}

export interface SettingsRecord {
  id: string; // 'default'
  editorFontSize: number;
  editorTabSize: number;
  wordWrap: boolean;
  soundEnabled: boolean;
  showMobileControls: boolean;
  autosaveIntervalMs: number;
  updatedAt: number;
}

export interface NpcDefinition {
  id: string;
  name: string;
  role: string;
  regionId: RegionId;
  mapId: string;
  tileX: number;
  tileY: number;
  spriteKey: string;
  missionId?: string;
  dialogue: string[];
  questAcceptPrompt?: string;
  completedDialogue?: string[];
  isBoss?: boolean;
}
