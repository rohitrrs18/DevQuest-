import type { NpcDefinition } from '@/types';

export const NPCS: NpcDefinition[] = [
  // LOGIC VILLAGE (overworld + academy interior)
  {
    id: 'prof-byte',
    name: 'Professor Byte',
    role: 'Dean of Logic Village',
    regionId: 'logic-village',
    mapId: 'logic-village',
    tileX: 14,
    tileY: 9,
    spriteKey: 'npc-professor',
    missionId: 'lv-01-hello-devoria',
    dialogue: [
      'Welcome to Devoria, young engineer! I am Professor Byte.',
      'The Null Architect scrambled our village terminals. Start by restoring the Logic Beacon in the Developer Studio!',
    ],
    questAcceptPrompt: 'Open "Awaken the Logic Beacon" in Developer Studio?',
    completedDialogue: [
      'The Logic Beacon shines brightly again! Visit Bit near the Guild Board or step inside Logic Academy to practice SQL & Python.',
    ],
  },
  {
    id: 'bit',
    name: 'Bit',
    role: 'Guild Archivist',
    regionId: 'logic-village',
    mapId: 'logic-village',
    tileX: 8,
    tileY: 11,
    spriteKey: 'npc-bit',
    missionId: 'lv-02-xp-calculator',
    dialogue: [
      'Hey! I am Bit, keeper of the Quest Ledger.',
      'Our XP multiplier script broke after the storm. Can you build calculateQuestXp so streaks reward engineers fairly?',
    ],
    questAcceptPrompt: 'Accept "Guild XP Ledger" mission?',
    completedDialogue: [
      'Streak bonuses are calculating with 100% precision! Check out the Quest Priority Sorter mission in your Quest Journal next.',
    ],
  },
  {
    id: 'rex',
    name: 'Rex',
    role: 'Perimeter Scout',
    regionId: 'logic-village',
    mapId: 'logic-village',
    tileX: 20,
    tileY: 12,
    spriteKey: 'npc-rex',
    missionId: 'lv-03-loop-lanterns',
    dialogue: [
      'Rex here! Half the village lanterns flicker at night, and the North Gate validator has an assignment bug.',
      'First, help me summarize active lantern power with a clean loop!',
    ],
    questAcceptPrompt: 'Accept "Lantern Array Patrol" mission?',
    completedDialogue: [
      'Lanterns are online! Once you are ready, debug the Gatekeeper Lock and Signal Relay from your Missions board.',
    ],
  },
  {
    id: 'captain-algo',
    name: 'Captain Algo',
    role: 'Logic Arena Warden',
    regionId: 'logic-village',
    mapId: 'logic-village-academy',
    tileX: 9,
    tileY: 5,
    spriteKey: 'npc-boss',
    missionId: 'lv-08-debug-fizzbuzz',
    dialogue: [
      'Inside Logic Academy, precision is everything!',
      'Our Signal Relay misclassifies multiples of 15. Fix the condition order and prove your debugging instincts.',
    ],
    questAcceptPrompt: 'Accept "Debug the Signal Relay"?',
    completedDialogue: [
      'Sharp debugging! Take the East Bridge to HTML Village whenever you are ready.',
    ],
  },

  // HTML VILLAGE
  {
    id: 'markup-mason',
    name: 'Mason Tag',
    role: 'Master Builder',
    regionId: 'html-village',
    mapId: 'html-village',
    tileX: 11,
    tileY: 10,
    spriteKey: 'npc-villager',
    missionId: 'hv-01-semantic-tavern',
    dialogue: [
      'Welcome to HTML Village! Everything in town depends on clean semantic foundations.',
      'Our Village Noticeboard was slapped together with raw <div> tags. Rebuild it with <header>, <main>, <article>, and <footer>!',
    ],
    questAcceptPrompt: 'Open "Rebuild the Village Noticeboard" in Studio?',
    completedDialogue: [
      'Screen readers and browsers rejoice! Try building our Guild Registration Form next.',
    ],
  },
  {
    id: 'harbor-guide',
    name: 'Marina Link',
    role: 'Harbor Navigator',
    regionId: 'html-village',
    mapId: 'html-village',
    tileX: 19,
    tileY: 13,
    spriteKey: 'npc-bit',
    missionId: 'hv-02-accessible-nav',
    dialogue: [
      'Ahoy! Ships dock here all day, yet our harbor site has no <nav> landmark and missing alt attributes.',
      'Help us chart accessible navigation links!',
    ],
    questAcceptPrompt: 'Accept "Harbor Navigation Links"?',
    completedDialogue: [
      'Clear navigation across the harbor! Enter the HTML Arena building north to challenge Elder Markup.',
    ],
  },
  {
    id: 'elder-markup',
    name: 'Elder Markup',
    role: 'HTML Village Gym Leader',
    regionId: 'html-village',
    mapId: 'html-village-arena',
    tileX: 9,
    tileY: 5,
    spriteKey: 'npc-boss',
    missionId: 'hv-boss-elder-markup',
    isBoss: true,
    dialogue: [
      'I am Elder Markup, Guardian of Semantic Structure!',
      'To claim the Semantic Crest Badge, craft a full webpage with header navigation, semantic sections, an article, a valid form, and a footer.',
    ],
    questAcceptPrompt: 'Challenge Gym Leader Elder Markup?',
    completedDialogue: [
      'You defeated my Semantic Challenge! Wear the Semantic Crest Badge with pride and travel onward to CSS City.',
    ],
  },

  // CSS CITY
  {
    id: 'style-weaver',
    name: 'Aria Flex',
    role: 'Plaza Designer',
    regionId: 'css-city',
    mapId: 'css-city',
    tileX: 12,
    tileY: 11,
    spriteKey: 'npc-villager',
    missionId: 'cc-01-flexbox-plaza',
    dialogue: [
      'Welcome to CSS City! Look at our Plaza navbar — every link stacked vertically like bricks.',
      'Use Flexbox (`display: flex` and `justify-content: space-between`) to align the Plaza!',
    ],
    questAcceptPrompt: 'Accept "Flexbox Plaza Alignment"?',
    completedDialogue: [
      'Sleek alignment! Next, craft our Grid District towers and responsive breakpoints.',
    ],
  },
  {
    id: 'pixel-tailor',
    name: 'Kael Token',
    role: 'Design System Engineer',
    regionId: 'css-city',
    mapId: 'css-city',
    tileX: 20,
    tileY: 13,
    spriteKey: 'npc-rex',
    missionId: 'cc-03-theme-variables',
    dialogue: [
      'In CSS City, hardcoded hex colors cause chaos when themes evolve.',
      'Help us establish `:root` custom properties and smooth hover transitions!',
    ],
    questAcceptPrompt: 'Accept "Design Token Vault"?',
    completedDialogue: [
      'Clean tokens! Enter the CSS Spire to challenge Architect Gridia.',
    ],
  },
  {
    id: 'architect-gridia',
    name: 'Architect Gridia',
    role: 'CSS City Gym Leader',
    regionId: 'css-city',
    mapId: 'css-city-spire',
    tileX: 10,
    tileY: 5,
    spriteKey: 'npc-boss',
    missionId: 'cc-boss-architect-gridia',
    isBoss: true,
    dialogue: [
      'Welcome to the CSS City Spire! I am Architect Gridia.',
      'Prove you can unite CSS variables, Flexbox headers, CSS Grid card tracks, and `@media` breakpoints into one responsive dashboard!',
    ],
    questAcceptPrompt: 'Challenge Gym Leader Architect Gridia?',
    completedDialogue: [
      'Masterful layout craft! The Cascade Prism Badge is yours.',
    ],
  },
];

export function getNpcsForMap(mapId: string): NpcDefinition[] {
  return NPCS.filter((n) => n.mapId === mapId);
}
