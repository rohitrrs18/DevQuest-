import type { AchievementDefinition, DeveloperRank, SkillRecord } from '@/types';

export const RANK_THRESHOLDS: Array<{ rank: DeveloperRank; minLevel: number; minXp: number; badgeColor: string }> = [
  { rank: 'Code Rookie', minLevel: 1, minXp: 0, badgeColor: '#94a3b8' },
  { rank: 'Junior Coder', minLevel: 3, minXp: 250, badgeColor: '#10b981' },
  { rank: 'Developer', minLevel: 6, minXp: 750, badgeColor: '#06b6d4' },
  { rank: 'Software Engineer', minLevel: 10, minXp: 1600, badgeColor: '#6366f1' },
  { rank: 'Senior Developer', minLevel: 15, minXp: 3000, badgeColor: '#f59e0b' },
  { rank: 'Master Architect', minLevel: 22, minXp: 5500, badgeColor: '#f43f5e' },
];

export function calculateLevelFromXp(xp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
  rank: DeveloperRank;
} {
  let level = 1;
  let remaining = Math.max(0, xp);
  let required = 100;

  while (remaining >= required) {
    remaining -= required;
    level += 1;
    required = Math.round(100 * Math.pow(1.22, level - 1));
  }

  let rank: DeveloperRank = 'Code Rookie';
  for (const entry of RANK_THRESHOLDS) {
    if (level >= entry.minLevel || xp >= entry.minXp) {
      rank = entry.rank;
    }
  }

  return {
    level,
    currentLevelXp: remaining,
    nextLevelXp: required,
    progressPercent: Math.min(100, Math.round((remaining / required) * 100)),
    rank,
  };
}

export const INITIAL_SKILLS: SkillRecord[] = [
  {
    id: 'logic',
    name: 'Algorithms & Logic',
    category: 'Core Logic',
    level: 1,
    xp: 0,
    maxXp: 150,
    description: 'Control flow, loops, functions, and problem decomposition.',
  },
  {
    id: 'html',
    name: 'Semantic HTML',
    category: 'Frontend',
    level: 1,
    xp: 0,
    maxXp: 150,
    description: 'Accessible landmarks, forms, tables, and structured markup.',
  },
  {
    id: 'css',
    name: 'CSS Layout & Craft',
    category: 'Frontend',
    level: 1,
    xp: 0,
    maxXp: 150,
    description: 'Flexbox, CSS Grid, responsive breakpoints, and visual hierarchy.',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'Frontend',
    level: 1,
    xp: 0,
    maxXp: 150,
    description: 'DOM events, state updates, array transforms, and async patterns.',
  },
  {
    id: 'python',
    name: 'Python',
    category: 'Backend',
    level: 1,
    xp: 0,
    maxXp: 150,
    description: 'Clean scripting, data structures, and algorithmic functions.',
  },
  {
    id: 'sql',
    name: 'SQL & Data',
    category: 'Data',
    level: 1,
    xp: 0,
    maxXp: 150,
    description: 'Relational queries, filtering, joins, and aggregations.',
  },
  {
    id: 'debugging',
    name: 'Debugging & Testing',
    category: 'Tooling',
    level: 1,
    xp: 0,
    maxXp: 150,
    description: 'Reading stack traces, fixing edge cases, and verifying assertions.',
  },
  {
    id: 'architecture',
    name: 'Client Delivery',
    category: 'Tooling',
    level: 1,
    xp: 0,
    maxXp: 150,
    description: 'Translating briefs into modular code and handling change requests.',
  },
];

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first-steps',
    title: 'Welcome to Devoria',
    description: 'Create your developer hero profile and enter the world.',
    icon: 'Compass',
    xpBonus: 25,
    category: 'exploration',
  },
  {
    id: 'npc-connector',
    title: 'Town Listener',
    description: 'Speak with Professor Byte, Rex, and Bit in Devoria.',
    icon: 'MessageSquare',
    xpBonus: 50,
    category: 'exploration',
  },
  {
    id: 'first-mission',
    title: 'Hello, Real Code',
    description: 'Pass your very first automated mission evaluation.',
    icon: 'Terminal',
    xpBonus: 60,
    category: 'coding',
  },
  {
    id: 'five-missions',
    title: 'Quest Runner',
    description: 'Complete 5 coding or debugging missions.',
    icon: 'Flame',
    xpBonus: 120,
    category: 'coding',
  },
  {
    id: 'ten-missions',
    title: 'Devoria Veteran',
    description: 'Complete 10 missions across Devoria.',
    icon: 'Award',
    xpBonus: 200,
    category: 'coding',
  },
  {
    id: 'bug-hunter',
    title: 'Null Squasher',
    description: 'Successfully complete a debugging mission.',
    icon: 'Bug',
    xpBonus: 80,
    category: 'coding',
  },
  {
    id: 'scholar',
    title: 'Academy Scholar',
    description: 'Complete 3 lessons and pass a course quiz.',
    icon: 'BookOpen',
    xpBonus: 75,
    category: 'learning',
  },
  {
    id: 'html-gym-victor',
    title: 'Semantic Champion',
    description: 'Defeat Elder Markup in the HTML Village Gym Challenge.',
    icon: 'Shield',
    xpBonus: 150,
    category: 'boss',
  },
  {
    id: 'css-gym-victor',
    title: 'Cascade Master',
    description: 'Defeat Architect Gridia in the CSS City Gym Challenge.',
    icon: 'Crown',
    xpBonus: 200,
    category: 'boss',
  },
  {
    id: 'js-gym-victor',
    title: 'Async Conqueror',
    description: 'Defeat Ranger Closure in the JavaScript Boss Challenge.',
    icon: 'Zap',
    xpBonus: 250,
    category: 'boss',
  },
  {
    id: 'career-shipped',
    title: 'Production Shipper',
    description: 'Deliver a Career Mode project including client change requests.',
    icon: 'Briefcase',
    xpBonus: 175,
    category: 'career',
  },
];
