import type { CourseDefinition } from '@/types';

export const COURSES: CourseDefinition[] = [
  {
    id: 'course-programming-fundamentals',
    title: 'Programming Fundamentals',
    subtitle: 'Variables, Control Flow, Loops & Functions',
    description:
      'Master computational thinking from first principles: data types, boolean logic, iteration, and clean function design.',
    regionId: 'logic-village',
    level: 'Beginner',
    color: '#10b981',
    modules: [
      {
        id: 'pf-mod-1',
        title: 'Foundations of Logic',
        description: 'Variables, expressions, and branching decisions.',
        lessons: [
          {
            id: 'pf-l1',
            courseId: 'course-programming-fundamentals',
            moduleId: 'pf-mod-1',
            title: 'Variables, Types & Expressions',
            durationMinutes: 6,
            type: 'slides',
            content:
              'Every program stores state in variables and transforms that state through expressions. Prefer `const` by default and use `let` only when reassignment is necessary.',
            slides: [
              {
                title: '1. Declaring Immutable Bindings',
                body: 'Use `const` for values that should not be rebound. This prevents accidental overwrites.',
                codeExample: `const heroName = "Byte";\nlet xp = 120;\nxp += 50; // 170`,
                language: 'javascript',
              },
              {
                title: '2. Primitive Types',
                body: 'Strings, numbers, booleans, null, and undefined form the building blocks of application data.',
                codeExample: `const isOnline = true;\nconst rank = "Code Rookie";\nconst level = 1;`,
                language: 'javascript',
              },
            ],
            linkedMissionId: 'lv-01-hello-devoria',
          },
          {
            id: 'pf-l2',
            courseId: 'course-programming-fundamentals',
            moduleId: 'pf-mod-1',
            title: 'Conditionals & Guard Clauses',
            durationMinutes: 8,
            type: 'text',
            content:
              'Branching logic evaluates boolean conditions. Always use strict equality (`===` and `!==`) in JavaScript to avoid unexpected type coercion bugs, and place specific edge-case guards at the top of your function.',
            codeSnippet: `function calculateBonus(streakDays) {\n  if (streakDays < 0) return 0;\n  if (streakDays >= 7) return 1.5;\n  if (streakDays >= 3) return 1.25;\n  return 1.0;\n}`,
            language: 'javascript',
            linkedMissionId: 'lv-02-xp-calculator',
          },
          {
            id: 'pf-quiz-1',
            courseId: 'course-programming-fundamentals',
            moduleId: 'pf-mod-1',
            title: 'Logic Fundamentals Check',
            durationMinutes: 5,
            type: 'quiz',
            content: 'Test your grasp of strict comparisons, condition ordering, and loops.',
            quiz: [
              {
                id: 'q1',
                prompt: 'Which comparison operator checks both value AND type without coercion in JavaScript?',
                options: ['=', '==', '===', '!='],
                correctIndex: 2,
                explanation: '`===` performs strict equality without implicit type conversion.',
              },
              {
                id: 'q2',
                prompt: 'Why did `if (role = "admin")` cause a bug in the Gatekeeper mission?',
                options: [
                  'Single `=` assigns `"admin"` to `role` and evaluates truthy',
                  'Single `=` throws a syntax error',
                  'Strings cannot be compared with `=`',
                  'It reverses the boolean value',
                ],
                correctIndex: 0,
                explanation: 'Assignment returns the assigned string `"admin"`, which is always truthy!',
              },
              {
                id: 'q3',
                prompt: 'In FizzBuzz, why must `n % 15 === 0` come before `n % 3 === 0`?',
                options: [
                  'Modulo 15 is faster to compute',
                  '15 is also divisible by 3, so `n % 3 === 0` would match first and return early',
                  'JavaScript skips even checks otherwise',
                  'It does not matter',
                ],
                correctIndex: 1,
                explanation: 'Because 15 is divisible by 3, checking `% 3` first shadows `% 15`.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'course-html-fundamentals',
    title: 'HTML Fundamentals',
    subtitle: 'Semantic Landmarks, Forms, Tables & Accessibility',
    description:
      'Build meaningful, screen-reader-friendly HTML5 documents with proper landmarks, forms, and media semantics.',
    regionId: 'html-village',
    level: 'Beginner',
    color: '#f59e0b',
    modules: [
      {
        id: 'html-mod-1',
        title: 'Semantic Document Architecture',
        description: 'Move beyond div soup with landmarks and accessible controls.',
        lessons: [
          {
            id: 'html-l1',
            courseId: 'course-html-fundamentals',
            moduleId: 'html-mod-1',
            title: 'HTML5 Landmarks & Heading Hierarchy',
            durationMinutes: 7,
            type: 'slides',
            content:
              'Semantic tags like `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, and `<footer>` communicate document structure to browsers, search engines, and assistive technologies.',
            slides: [
              {
                title: '1. Landmarks Over Divs',
                body: 'Use `<main>` once per page for primary content, `<header>` for banners/nav, and `<article>` for self-contained entries.',
                codeExample: `<header>\n  <h1>Devoria News</h1>\n  <nav><a href="#quests">Quests</a></nav>\n</header>\n<main>\n  <article><h2>Patch 1.0</h2></article>\n</main>`,
                language: 'web',
              },
              {
                title: '2. Accessible Images & Links',
                body: 'Always include meaningful `alt` text on `<img>` and valid `href` targets on `<a>`.',
                codeExample: `<img src="beacon.png" alt="Glowing Logic Beacon tower" />`,
                language: 'web',
              },
            ],
            linkedMissionId: 'hv-01-semantic-tavern',
          },
          {
            id: 'html-l2',
            courseId: 'course-html-fundamentals',
            moduleId: 'html-mod-1',
            title: 'Accessible Forms & Tables',
            durationMinutes: 8,
            type: 'text',
            content:
              'Every form control needs a `<label>` linked via `for` and `id`. Use native HTML validation attributes (`type="email"`, `required`) before layering JavaScript validation.',
            codeSnippet: `<form>\n  <label for="email">Developer Email</label>\n  <input id="email" type="email" required />\n  <button type="submit">Register</button>\n</form>`,
            language: 'web',
            linkedMissionId: 'hv-03-guild-form',
          },
          {
            id: 'html-quiz-1',
            courseId: 'course-html-fundamentals',
            moduleId: 'html-mod-1',
            title: 'HTML5 Semantics Quiz',
            durationMinutes: 5,
            type: 'quiz',
            content: 'Verify your knowledge of semantic elements and accessibility.',
            quiz: [
              {
                id: 'hq1',
                prompt: 'Which element should wrap the dominant primary content of a webpage?',
                options: ['<div class="main">', '<main>', '<section>', '<aside>'],
                correctIndex: 1,
                explanation: '`<main>` is the native landmark for the unique primary content of the document.',
              },
              {
                id: 'hq2',
                prompt: 'How do you explicitly associate a `<label>` with an `<input id="heroEmail">`?',
                options: [
                  'Add `name="heroEmail"` to the label',
                  'Add `for="heroEmail"` to the label',
                  'Put the label below the form',
                  'Use a `<span>` instead',
                ],
                correctIndex: 1,
                explanation: 'Matching `for` on `<label>` with `id` on `<input>` connects them for clicks and screen readers.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'course-css-fundamentals',
    title: 'CSS Fundamentals',
    subtitle: 'Box Model, Flexbox, CSS Grid & Responsive Design',
    description:
      'Design crisp, adaptable layouts using design tokens, Flexbox alignment, CSS Grid tracks, and mobile-first media queries.',
    regionId: 'css-city',
    level: 'Intermediate',
    color: '#06b6d4',
    modules: [
      {
        id: 'css-mod-1',
        title: 'Modern Layout Systems',
        description: 'Flexbox, Grid, and responsive breakpoints.',
        lessons: [
          {
            id: 'css-l1',
            courseId: 'course-css-fundamentals',
            moduleId: 'css-mod-1',
            title: 'Box Model & Design Tokens',
            durationMinutes: 7,
            type: 'text',
            content:
              'Setting `box-sizing: border-box` ensures padding and borders are included inside an element’s declared width. Store colors and spacing in `:root` CSS custom properties so themes stay consistent.',
            codeSnippet: `:root {\n  --surface: #172033;\n  --accent: #06b6d4;\n}\n*, *::before, *::after { box-sizing: border-box; }`,
            language: 'web',
            linkedMissionId: 'cc-03-theme-variables',
          },
          {
            id: 'css-l2',
            courseId: 'course-css-fundamentals',
            moduleId: 'css-mod-1',
            title: 'Flexbox & CSS Grid',
            durationMinutes: 9,
            type: 'slides',
            content:
              'Use Flexbox for 1-dimensional rows or columns (navbars, button groups) and CSS Grid for 2-dimensional card grids and page shells.',
            slides: [
              {
                title: '1. Flexbox Navbar',
                body: '`justify-content: space-between` pushes brand and links apart cleanly.',
                codeExample: `.navbar {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n}`,
                language: 'web',
              },
              {
                title: '2. Auto-Fit Responsive Grid',
                body: '`repeat(auto-fit, minmax(220px, 1fr))` creates responsive columns without extra breakpoints.',
                codeExample: `.grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n  gap: 16px;\n}`,
                language: 'web',
              },
            ],
            linkedMissionId: 'cc-02-grid-district',
          },
          {
            id: 'css-quiz-1',
            courseId: 'course-css-fundamentals',
            moduleId: 'css-mod-1',
            title: 'CSS Layout Quiz',
            durationMinutes: 5,
            type: 'quiz',
            content: 'Check your understanding of Flexbox, Grid, and box-sizing.',
            quiz: [
              {
                id: 'cq1',
                prompt: 'What does `box-sizing: border-box` do?',
                options: [
                  'Adds a 1px border automatically',
                  'Includes padding and border within the declared width/height',
                  'Centers the element horizontally',
                  'Prevents media queries from applying',
                ],
                correctIndex: 1,
                explanation: '`border-box` prevents padding and borders from expanding an element past its declared width.',
              },
              {
                id: 'cq2',
                prompt: 'Which Grid value distributes equal available space across columns?',
                options: ['1px', '1fr', '100vw', 'auto-inline'],
                correctIndex: 1,
                explanation: 'The `fr` (fraction) unit divides remaining grid container space proportionally.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'course-js-fundamentals',
    title: 'JavaScript Fundamentals',
    subtitle: 'Immutable Arrays, Functions, State & Debugging',
    description:
      'Transform arrays with map/filter, avoid state mutation bugs, and debug broken interactive logic systematically.',
    regionId: 'js-forest',
    level: 'Intermediate',
    color: '#eab308',
    modules: [
      {
        id: 'js-mod-1',
        title: 'Functional Array Transforms & State',
        description: 'Pure functions, immutability, and debugging patterns.',
        lessons: [
          {
            id: 'js-l1',
            courseId: 'course-js-fundamentals',
            moduleId: 'js-mod-1',
            title: 'Pure Functions & Immutability',
            durationMinutes: 8,
            type: 'text',
            content:
              'Mutating input arrays with `.push()` or modifying properties in place causes subtle UI bugs. Use spread syntax (`[...items, next]`) and `.map()` / `.filter()` to return fresh data.',
            codeSnippet: `const addItem = (list, title) => [...list, { id: list.length + 1, title, done: false }];\nconst toggleItem = (list, id) => list.map(item => item.id === id ? { ...item, done: !item.done } : item);`,
            language: 'javascript',
            linkedMissionId: 'jf-boss-debug-app',
          },
          {
            id: 'js-quiz-1',
            courseId: 'course-js-fundamentals',
            moduleId: 'js-mod-1',
            title: 'JavaScript State Quiz',
            durationMinutes: 5,
            type: 'quiz',
            content: 'Test your array immutability and debugging instincts.',
            quiz: [
              {
                id: 'jq1',
                prompt: 'Which array method returns a new array of the same length with transformed items?',
                options: ['.forEach()', '.push()', '.map()', '.splice()'],
                correctIndex: 2,
                explanation: '`.map()` returns a brand new transformed array without mutating the original.',
              },
              {
                id: 'jq2',
                prompt: 'Why should you copy an array (`[...arr].sort(...)`) before calling `.sort()`?',
                options: [
                  '`.sort()` mutates the original array in place',
                  '`.sort()` only works on copies',
                  'Spread syntax sorts faster',
                  '`.sort()` deletes duplicate items',
                ],
                correctIndex: 0,
                explanation: '`Array.prototype.sort` sorts in place and mutates its target array.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'course-python-fundamentals',
    title: 'Python Fundamentals',
    subtitle: 'Clean Syntax, Functions, Lists & Dictionaries',
    description:
      'Learn Python 3 essentials with readable indentation, functions, comprehensions, and dictionary lookups.',
    regionId: 'logic-village',
    level: 'Beginner',
    color: '#3b82f6',
    modules: [
      {
        id: 'py-mod-1',
        title: 'Python Core Syntax',
        description: 'Functions, indentation, and collections.',
        lessons: [
          {
            id: 'py-l1',
            courseId: 'course-python-fundamentals',
            moduleId: 'py-mod-1',
            title: 'Functions, Indentation & Dictionaries',
            durationMinutes: 7,
            type: 'text',
            content:
              'Python uses 4-space indentation to define blocks. Functions begin with `def`, and dictionaries store key-value records cleanly.',
            codeSnippet: `def format_hero(name, level):\n    return f"{name} (Lv.{level})"\n\nhero = {"name": "Byte", "level": 12}\nprint(format_hero(hero["name"], hero["level"]))`,
            language: 'python',
            linkedMissionId: 'lv-06-python-inventory',
          },
          {
            id: 'py-quiz-1',
            courseId: 'course-python-fundamentals',
            moduleId: 'py-mod-1',
            title: 'Python Basics Quiz',
            durationMinutes: 4,
            type: 'quiz',
            content: 'Quick check on Python functions and collections.',
            quiz: [
              {
                id: 'pq1',
                prompt: 'Which keyword defines a function in Python?',
                options: ['function', 'fn', 'def', 'func'],
                correctIndex: 2,
                explanation: 'Python functions are declared with `def name(params):`.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'course-sql-fundamentals',
    title: 'SQL Fundamentals',
    subtitle: 'SELECT, WHERE, ORDER BY & Relational Tables',
    description:
      'Query relational databases directly in the browser using SQLite WebAssembly: filtering, sorting, and aggregating records.',
    regionId: 'logic-village',
    level: 'Beginner',
    color: '#d97706',
    modules: [
      {
        id: 'sql-mod-1',
        title: 'Relational Queries',
        description: 'Filtering and sorting tables with SQLite.',
        lessons: [
          {
            id: 'sql-l1',
            courseId: 'course-sql-fundamentals',
            moduleId: 'sql-mod-1',
            title: 'SELECT, WHERE & ORDER BY',
            durationMinutes: 7,
            type: 'text',
            content:
              'SQL queries declare *what* data you want rather than *how* to loop. Combine `SELECT` columns, `FROM` table, `WHERE` filter predicates, and `ORDER BY ... DESC` sorting.',
            codeSnippet: `SELECT name, role, level\nFROM heroes\nWHERE level >= 3\nORDER BY level DESC;`,
            language: 'sql',
            linkedMissionId: 'lv-07-sql-roster',
          },
          {
            id: 'sql-quiz-1',
            courseId: 'course-sql-fundamentals',
            moduleId: 'sql-mod-1',
            title: 'SQL Query Quiz',
            durationMinutes: 4,
            type: 'quiz',
            content: 'Verify SQL clause ordering and filtering.',
            quiz: [
              {
                id: 'sq1',
                prompt: 'Which clause filters rows BEFORE sorting in a SELECT statement?',
                options: ['ORDER BY', 'WHERE', 'LIMIT', 'SORT'],
                correctIndex: 1,
                explanation: '`WHERE` filters rows matching a condition before `ORDER BY` sorts them.',
              },
            ],
          },
        ],
      },
    ],
  },
];

export function getCourseById(id: string): CourseDefinition | undefined {
  return COURSES.find((c) => c.id === id);
}
