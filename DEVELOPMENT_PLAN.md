# DEVQUEST — Development Plan

## 1. Product Architecture
DEVQUEST is a 100% client-side, offline-capable RPG-based software development learning platform combining a 16-bit retro top-down RPG world (Phaser 3) with a professional coding IDE (Monaco Editor), automated evaluation engine, structured curriculum, Career Mode simulations, and local-first IndexedDB persistence (Dexie.js).

### Architectural Boundaries
- `src/app/`: App bootstrap, router configuration, global providers, PWA registration.
- `src/layouts/`: Shell layouts (`AppShell` with persistent sidebar/topbar + status bar, `StudioLayout`, `LandingLayout`).
- `src/pages/`: Route-level pages (`LandingPage`, `DashboardPage`, `WorldPage`, `LearningPage`, `MissionsPage`, `StudioPage`, `CareerPage`, `SkillsPage`, `AchievementsPage`, `PortfolioPage`, `ProfilePage`, `SettingsPage`).
- `src/game/`: Phaser 3 RPG engine (`PhaserGame.tsx` bridge, `BootScene`, `WorldScene`, `InteriorScene`, procedural 16-bit pixel-art textures, tilemaps for Logic Village, HTML Village, CSS City + interior buildings, NPCs, quest markers, collision, save/restore coordinates, keyboard + mobile D-pad controls).
- `src/studio/`: Monaco Editor IDE (`MonacoEditorPane`), File Explorer (create/rename/delete files & folders), Live Preview (`SandboxedPreview` iframe with `sandbox="allow-scripts"`), Web Worker JS/TS Runner with timeout & termination, SQLite WASM (`sql.js`) Runner, Pyodide Python Worker integration, Console output, Test Results panel.
- `src/learning/`: 6 core courses (Programming Fundamentals, HTML, CSS, JavaScript, Python, SQL), modules, chapters, lessons (text, interactive slides, code examples, notes), quizzes, and continue-where-you-left-off tracking.
- `src/missions/`: 24+ missions across Logic Village, HTML Village, CSS City (coding, debugging, learning, client assignments, boss challenges), state machine (`LOCKED -> AVAILABLE -> IN_PROGRESS -> SUBMITTED -> PASSED`), and automated evaluation engine (DOM assertions, CSS checks, JS worker tests, weighted rubric scoring: Functionality 40%, Requirements 20%, Code Quality 15%, Edge Cases 10%, Testing 10%, Documentation 5%).
- `src/progression/`: XP curve, Levels, Developer Ranks (`Code Rookie` -> `Master Architect`), Skill Inventory, Achievements, Daily Quests, Streaks, Gym Leader Boss Battles.
- `src/career/`: Career Mode simulations (Freelance clients like NovaTech Solutions with change requests, Startup features, Bug fixing, Code review, Technical interviews, Capstone).
- `src/portfolio/`: Completed project showcase, README generator, source ZIP/JSON export, live preview modal, visibility toggle.
- `src/database/`: Dexie.js IndexedDB schema with versioning, migrations, repository layer (ready for future optional Supabase adapter), autosave, JSON backup/restore.
- `src/stores/`: Zustand state stores synced with Dexie repositories.

## 2. Development Phases
1. **Phase 1**: Workspace inspection, Vite + React + TypeScript + Tailwind setup, core documentation (`DEVELOPMENT_PLAN.md`, `PROJECT_STATUS.md`, `SECURITY.md`, `README.md`).
2. **Phase 2**: Hybrid RPG + IDE design system, navigation shell, landing page, dashboard skeleton, React Router setup.
3. **Phase 3**: Dexie.js IndexedDB schema, repositories, migrations, character creation, avatar customization, profile persistence.
4. **Phase 4**: Phaser 3 engine integration, procedural 16-bit tilesets/sprites, 3 playable regions (Logic Village, HTML Village, CSS City) + interiors, movement, collision, camera, position persistence, mobile controls.
5. **Phase 5**: NPCs (Professor Byte, Rex, Bit, Gym Leaders, villagers), dialogue box system, quest markers, mission acceptance from world into Studio.
6. **Phase 6**: Learning Platform with 6 courses, interactive lessons, notes, quizzes, and progress persistence.
7. **Phase 7**: Monaco Developer Studio with multi-file explorer, tabs, formatting, toolbar, resizable layout, local project persistence.
8. **Phase 8**: Isolated execution runners: sandboxed iframe (HTML/CSS/JS), Web Worker (JS/TS with timeout), SQLite WASM (`sql.js`), Python Worker (Pyodide).
9. **Phase 9**: Automated Mission Evaluation Engine (DOM/CSS/JS/SQL assertions, weighted rubric, actionable error feedback, mission unlocking).
10. **Phase 10**: XP, Levels, Ranks, Skill Cards, Achievements, Daily Quests, Gym Leader Boss Battles (HTML, CSS, JS bosses) with victory/retry flows.
11. **Phase 11**: Career Mode simulations (with client change requests) and Portfolio builder (README generation, source download, project preview).
12. **Phase 12**: PWA manifest & service worker, offline status detection, Vitest test suite, Playwright/browser E2E verification, production build check.

## 3. Key Engineering Decisions
- **Zero Paid APIs**: All execution (HTML/CSS/JS iframe, JS/TS Worker, SQLite WASM, Pyodide) and persistence (IndexedDB via Dexie) run entirely in the browser.
- **Procedural Pixel Art + Tilemaps**: Generate crisp 16-bit pixel-art spritesheets and tile textures directly in Phaser BootScene using pixel matrices/canvas graphics so every sprite, building, tree, water tile, and NPC renders reliably offline with zero broken external asset links.
- **Repository Pattern**: All DB access goes through typed repositories in `src/database/repositories/` so a future remote backend (e.g., Supabase) can swap or sync seamlessly.
- **Execution Isolation**: Learner HTML/CSS/JS runs inside an isolated `sandbox="allow-scripts"` iframe (`srcdoc` with `null` origin) communicating via structured `postMessage` channels; JS/TS unit tests execute inside dedicated Web Workers with hard termination timeouts.
