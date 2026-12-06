import type { CareerTaskDefinition } from '@/types';

export const CAREER_TASKS: CareerTaskDefinition[] = [
  {
    id: 'career-novatech-site',
    mode: 'freelance',
    clientOrCompany: 'NovaTech Solutions',
    roleTitle: 'Freelance Frontend Developer',
    title: 'Responsive Company Landing Page',
    brief:
      'NovaTech Solutions hired you to build a clean, semantic, responsive landing page showcasing their cloud automation tools and a contact capture form.',
    runtime: 'web',
    tasksChecklist: [
      'Analyze client requirements and set up semantic header + main + footer.',
      'Implement a responsive CSS Grid services section (3 service cards).',
      'Add a contact form with required email input and submit button.',
      'Deliver initial build, then address client change request.',
    ],
    changeRequest: {
      triggerAfterFirstPass: true,
      clientMessage:
        'Great v1! Our marketing lead asked for one addition before final sign-off: please add a Pricing or Demo CTA button with class `.cta-btn` inside the hero section and give it a CSS hover transition.',
      additionalRequirement:
        'Add `<a class="cta-btn" href="#contact">Request Demo</a>` (or `<button class="cta-btn">`) and style `.cta-btn` with hover transition in styles.css.',
      additionalTest: {
        id: 'cr-1',
        label: 'Client Change Request: .cta-btn exists in hero/header',
        category: 'requirements',
        type: 'dom_exists',
        selector: '.cta-btn',
        hint: 'Add an element with class `cta-btn` in index.html.',
      },
    },
    starterFiles: [
      {
        path: 'index.html',
        language: 'html',
        content: `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <link rel="stylesheet" href="styles.css" />\n  <title>NovaTech Solutions</title>\n</head>\n<body>\n  <!-- NovaTech Solutions Client Project -->\n  <header class="site-header">\n    <h1>NovaTech Solutions</h1>\n    <p>Reliable automation for modern teams.</p>\n  </header>\n  <main>\n    <section class="services-grid">\n      <article class="service-card"><h2>CI Pipelines</h2><p>Fast builds.</p></article>\n      <article class="service-card"><h2>Telemetry</h2><p>Real-time alerts.</p></article>\n      <article class="service-card"><h2>Security</h2><p>Zero-trust checks.</p></article>\n    </section>\n    <section id="contact">\n      <h2>Contact Us</h2>\n      <!-- Add contact form with required email input -->\n    </section>\n  </main>\n  <footer>© NovaTech Solutions</footer>\n</body>\n</html>\n`,
      },
      {
        path: 'styles.css',
        language: 'css',
        content: `body { margin: 0; font-family: system-ui, sans-serif; background: #0b101b; color: #f8fafc; padding: 24px; }\n.services-grid { /* TODO: display: grid with responsive columns */ }\n.service-card { background: #172033; padding: 16px; border-radius: 10px; border: 1px solid #334155; }\n`,
      },
    ],
    acceptanceTests: [
      {
        id: 'ct1',
        label: 'Has 3 .service-card items in .services-grid',
        category: 'functionality',
        type: 'dom_count_min',
        selector: '.services-grid .service-card',
        expected: 3,
        hint: 'Keep at least 3 `.service-card` elements inside `.services-grid`.',
      },
      {
        id: 'ct2',
        label: '.services-grid uses CSS Grid',
        category: 'requirements',
        type: 'css_contains',
        targetFile: 'styles.css',
        pattern: 'display:\\s*grid',
        hint: 'Style `.services-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }`.',
      },
      {
        id: 'ct3',
        label: 'Contact form has required email input',
        category: 'functionality',
        type: 'dom_attr',
        selector: 'form input[type="email"]',
        expected: 'required',
        hint: 'Add a `<form>` inside `#contact` with `<input type="email" required>` and `<button type="submit">`.',
      },
      {
        id: 'ct4',
        label: 'Includes footer landmark',
        category: 'quality',
        type: 'dom_exists',
        selector: 'footer',
        hint: 'Keep `<footer>` present.',
      },
    ],
    rewardXp: 260,
    technologies: ['HTML5', 'CSS Grid', 'Responsive Design'],
  },
  {
    id: 'career-pulse-cart',
    mode: 'startup',
    clientOrCompany: 'PulseCart Startup',
    roleTitle: 'Frontend Engineer (Sprint 4)',
    title: 'Checkout Discount & Tax Engine',
    brief:
      'PulseCart needs a pure JavaScript pricing utility for their checkout drawer supporting promo codes and sales tax.',
    runtime: 'javascript',
    tasksChecklist: [
      'Implement calculateCartTotal(items, promoCode) summing `price * qty`.',
      'Apply 20% discount when promoCode === "DEV20".',
      'Add 8% tax after discount and round to 2 decimal places.',
    ],
    changeRequest: {
      triggerAfterFirstPass: true,
      clientMessage:
        'Product Manager update: Customers entered lowercase `"dev20"` at checkout! Update calculateCartTotal so promo codes are case-insensitive (`"dev20"` or `"DEV20"`).',
      additionalRequirement: 'Normalize `promoCode` with `.toUpperCase()` before checking `"DEV20"`.',
      additionalTest: {
        id: 'cr-2',
        label: 'Client Change Request: lowercase "dev20" works',
        category: 'edge_cases',
        type: 'js_function_io',
        functionName: 'calculateCartTotal',
        args: [[{ price: 100, qty: 1 }], 'dev20'],
        expected: 86.4,
        hint: 'Normalize `String(promoCode || "").trim().toUpperCase()`.',
      },
    },
    starterFiles: [
      {
        path: 'checkout.js',
        language: 'javascript',
        content: `// PulseCart Sprint 4: Checkout pricing calculator\nfunction calculateCartTotal(items, promoCode) {\n  // TODO: sum item.price * item.qty, apply DEV20 20% off, add 8% tax, round to 2 decimals\n  return 0;\n}\n\nconsole.log(calculateCartTotal([{ price: 50, qty: 2 }], "DEV20"));\n`,
      },
    ],
    acceptanceTests: [
      {
        id: 'pt1',
        label: 'Computes subtotal + 8% tax without promo',
        category: 'functionality',
        type: 'js_function_io',
        functionName: 'calculateCartTotal',
        args: [[{ price: 50, qty: 2 }], ''],
        expected: 108,
        hint: '100 * 1.08 = 108.',
      },
      {
        id: 'pt2',
        label: 'Applies DEV20 20% discount before 8% tax',
        category: 'functionality',
        type: 'js_function_io',
        functionName: 'calculateCartTotal',
        args: [[{ price: 50, qty: 2 }], 'DEV20'],
        expected: 86.4,
        hint: '100 * 0.8 = 80; 80 * 1.08 = 86.4.',
      },
      {
        id: 'pt3',
        label: 'Empty cart returns 0',
        category: 'edge_cases',
        type: 'js_function_io',
        functionName: 'calculateCartTotal',
        args: [[], 'DEV20'],
        expected: 0,
        hint: 'Return 0 when items is empty.',
      },
    ],
    rewardXp: 280,
    technologies: ['JavaScript', 'E-commerce Logic', 'Unit Testing'],
  },
  {
    id: 'career-bugfix-ticket',
    mode: 'bugfix',
    clientOrCompany: 'Vanguard Ops',
    roleTitle: 'On-Call Bug Fixer',
    title: 'Fix Pagination Off-By-One Crash',
    brief:
      'Production logs show `paginateItems(items, page, pageSize)` skips item 0 on page 1 and crashes when `page < 1`.',
    runtime: 'javascript',
    tasksChecklist: [
      'Fix 1-based page offset `(page - 1) * pageSize`.',
      'Clamp `page` so values < 1 default to page 1.',
    ],
    changeRequest: {
      triggerAfterFirstPass: true,
      clientMessage:
        'QA follow-up: Please ensure `pageSize <= 0` safely defaults to `10` instead of returning an empty slice.',
      additionalRequirement: 'Guard `const safeSize = pageSize > 0 ? pageSize : 10;`.',
      additionalTest: {
        id: 'cr-3',
        label: 'QA Request: pageSize <= 0 defaults to 10',
        category: 'edge_cases',
        type: 'js_function_io',
        functionName: 'paginateItems',
        args: [[1, 2, 3], 1, 0],
        expected: [1, 2, 3],
        hint: 'Default `pageSize` to 10 if `pageSize <= 0`.',
      },
    },
    starterFiles: [
      {
        path: 'paginate.js',
        language: 'javascript',
        content: `// BUGGY PRODUCTION TICKET #409\nfunction paginateItems(items, page, pageSize) {\n  const start = page * pageSize;\n  return items.slice(start, start + pageSize);\n}\n\nconsole.log(paginateItems(["a", "b", "c", "d"], 1, 2));\n`,
      },
    ],
    acceptanceTests: [
      {
        id: 'bt1',
        label: 'Page 1 starts at index 0',
        category: 'functionality',
        type: 'js_function_io',
        functionName: 'paginateItems',
        args: [['a', 'b', 'c', 'd'], 1, 2],
        expected: ['a', 'b'],
        hint: 'Use `Math.max(1, page) - 1` when computing `start`.',
      },
      {
        id: 'bt2',
        label: 'Page 0 clamps safely to page 1',
        category: 'edge_cases',
        type: 'js_function_io',
        functionName: 'paginateItems',
        args: [['a', 'b', 'c'], 0, 2],
        expected: ['a', 'b'],
        hint: 'Clamp `const safePage = Math.max(1, page);`.',
      },
    ],
    rewardXp: 230,
    technologies: ['JavaScript', 'Debugging', 'Edge Cases'],
  },
  {
    id: 'career-interview-anagram',
    mode: 'interview',
    clientOrCompany: 'Apex Labs Interview',
    roleTitle: 'Frontend Technical Screen',
    title: 'Live Coding: Valid Anagram Detector',
    brief:
      'In a 20-minute technical screen, implement `areAnagrams(a, b)` ignoring spaces and case.',
    runtime: 'javascript',
    tasksChecklist: [
      'Normalize strings (lowercase, strip spaces).',
      'Compare character frequencies or sorted characters.',
      'Handle unequal lengths in O(1) early return.',
    ],
    changeRequest: {
      triggerAfterFirstPass: true,
      clientMessage:
        'Interviewer follow-up: Can you make sure punctuation like `"Astronomer!"` vs `"Moon starer"` also returns `true`?',
      additionalRequirement: 'Strip all non-alphanumeric chars with `.replace(/[^a-z0-9]/g, "")`.',
      additionalTest: {
        id: 'cr-4',
        label: 'Interviewer follow-up: handles punctuation',
        category: 'edge_cases',
        type: 'js_function_io',
        functionName: 'areAnagrams',
        args: ['Astronomer!', 'Moon starer'],
        expected: true,
        hint: 'Strip non-alphanumeric characters before sorting/counting.',
      },
    },
    starterFiles: [
      {
        path: 'anagram.js',
        language: 'javascript',
        content: `// Technical Interview: Implement areAnagrams(a, b)\nfunction areAnagrams(a, b) {\n  // TODO: implement\n  return false;\n}\n\nconsole.log(areAnagrams("Listen", "Silent"));\n`,
      },
    ],
    acceptanceTests: [
      {
        id: 'it1',
        label: '"Listen" and "Silent" are anagrams',
        category: 'functionality',
        type: 'js_function_io',
        functionName: 'areAnagrams',
        args: ['Listen', 'Silent'],
        expected: true,
        hint: 'Normalize case and compare sorted character strings.',
      },
      {
        id: 'it2',
        label: '"Hello" and "World" are not anagrams',
        category: 'functionality',
        type: 'js_function_io',
        functionName: 'areAnagrams',
        args: ['Hello', 'World'],
        expected: false,
        hint: 'Return false when normalized strings differ.',
      },
    ],
    rewardXp: 250,
    technologies: ['Algorithms', 'JavaScript', 'Technical Interview'],
  },
];

export function getCareerTaskById(id: string): CareerTaskDefinition | undefined {
  return CAREER_TASKS.find((c) => c.id === id);
}
