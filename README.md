# DEVQUEST

**DEVQUEST** is a browser-based 16-bit RPG software development learning platform that combines top-down Pokémon-inspired exploration (Phaser 3) with a real multi-file coding IDE (Monaco Editor), automated project evaluation, structured courses, Career Mode client simulations, and local-first IndexedDB persistence.

## Features
- **Devoria RPG World (Phaser 3)**: Explore Logic Village, HTML Village, CSS City, and building interiors with WASD/Arrow keys or touch controls, talk to Professor Byte, Rex, Bit, and Gym Leaders, accept quests, and save/restore coordinates.
- **Developer Studio (Monaco Editor)**: Multi-file explorer (create, rename, delete files/folders), tabbed code editor with syntax highlighting & formatting, live HTML/CSS/JS preview, isolated JS/TS Worker runner, SQLite WebAssembly (`sql.js`) runner, optional Pyodide Python runner, console output, and test results.
- **Automated Mission Evaluation Engine**: Real DOM, CSS, JavaScript, and SQL test suites with weighted rubric scoring (Functionality 40%, Requirements 20%, Code Quality 15%, Edge Cases 10%, Testing 10%, Documentation 5%).
- **Gym Leader Boss Battles**: Multi-requirement coding boss challenges for HTML, CSS, and JavaScript with intro dialogue, automated verification, retry flow, and badge rewards.
- **Learning Platform**: 6 courses (Programming Fundamentals, HTML, CSS, JavaScript, Python, SQL) with lessons, interactive code slides, personal notes, and graded quizzes.
- **Career Mode & Portfolio**: Freelance client assignments (including simulated change requests), startup feature tasks, bug fixing, code reviews, technical interviews, and an exportable project portfolio with README generation and ZIP source download.
- **100% Local-First & Zero Paid APIs**: Powered by IndexedDB (Dexie.js) with repository abstractions, JSON backup/restore, and PWA offline support.

## Technology Stack
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, React Router, Zustand, Lucide Icons
- **Game Engine**: Phaser 3
- **IDE & Execution**: Monaco Editor, Sandboxed Iframe (`srcdoc`), Web Workers, Sucrase (TS transpilation), `sql.js` (SQLite WASM), Pyodide (optional browser Python)
- **Persistence**: IndexedDB via Dexie.js
- **Testing**: Vitest, Testing Library, `fake-indexeddb`

## Installation & Development
```bash
npm install
npm run dev
```

## Build & Test
```bash
npm run typecheck
npm run test
npm run build
```

## Deployment
DEVQUEST builds to a static bundle in `dist/` compatible with Vercel, Netlify, or any static host. No backend server or API keys are required.

## Limitations
- Compiled languages (C++, Rust, Go, Java) are not executed natively in the browser; web/JS/TS/SQL run offline and Python uses Pyodide (requires initial download/cache when enabled).
- Browser sandboxing (`sandbox="allow-scripts"` iframe and Web Workers) isolates DOM/storage access from the host app, though it cannot defend against every CPU/memory exhaustion vector at the OS level; see `SECURITY.md` for details.
- All portfolio exports and simulated GitHub/preview links are local client-side experiences unless an optional backend adapter is connected later.
