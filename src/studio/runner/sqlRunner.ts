import type { SqlJsStatic } from 'sql.js';

type InitSqlJsFn = (config?: { locateFile?: (file: string) => string }) => Promise<SqlJsStatic>;

let sqlPromise: Promise<SqlJsStatic> | null = null;

function loadBrowserSqlScript(): Promise<InitSqlJsFn> {
  const win = window as unknown as { initSqlJs?: InitSqlJsFn };
  if (typeof win.initSqlJs === 'function') {
    return Promise.resolve(win.initSqlJs);
  }

  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-devquest-sqljs="true"]');
    if (existing) {
      existing.addEventListener('load', () => {
        if (typeof win.initSqlJs === 'function') resolve(win.initSqlJs);
        else reject(new Error('sql.js failed to attach window.initSqlJs'));
      });
      existing.addEventListener('error', () => reject(new Error('Failed to load sql-wasm-browser.js')));
      return;
    }

    const script = document.createElement('script');
    script.src = '/wasm/sql-wasm-browser.js';
    script.async = true;
    script.dataset.devquestSqljs = 'true';
    script.onload = () => {
      if (typeof win.initSqlJs === 'function') {
        resolve(win.initSqlJs);
      } else {
        reject(new Error('sql.js loaded but window.initSqlJs is undefined'));
      }
    };
    script.onerror = () => reject(new Error('Failed to load /wasm/sql-wasm-browser.js'));
    document.head.appendChild(script);
  });
}

async function getSqlEngine(): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    sqlPromise = (async () => {
      // In Vitest/Node environments without a browser script tag loader, use package import
      if (typeof window === 'undefined' || import.meta.env.VITEST) {
        const mod = (await import('sql.js')) as unknown as { default?: InitSqlJsFn } | InitSqlJsFn;
        const initFn = typeof mod === 'function' ? mod : mod.default;
        if (!initFn) throw new Error('Could not resolve sql.js initializer');
        return initFn();
      }
      const initSqlJs = await loadBrowserSqlScript();
      return initSqlJs({
        locateFile: () => '/wasm/sql-wasm.wasm',
      });
    })();
  }
  return sqlPromise;
}

export interface SqlExecutionResult {
  success: boolean;
  columns: string[];
  rows: unknown[][];
  error?: string;
  durationMs: number;
}

const SEED_SQL = `
CREATE TABLE heroes (id INTEGER PRIMARY KEY, name TEXT, role TEXT, level INTEGER);
INSERT INTO heroes (id, name, role, level) VALUES
  (1, 'Byte', 'Mentor', 12),
  (2, 'Rex', 'Scout', 6),
  (3, 'Bit', 'Archivist', 4),
  (4, 'Pip', 'Trainee', 2),
  (5, 'Echo', 'Apprentice', 1);

CREATE TABLE quests (id INTEGER PRIMARY KEY, title TEXT, region TEXT, xp INTEGER);
INSERT INTO quests (id, title, region, xp) VALUES
  (1, 'Awaken the Logic Beacon', 'Logic Village', 60),
  (2, 'Rebuild Noticeboard', 'HTML Village', 90),
  (3, 'Flexbox Plaza', 'CSS City', 100);
`;

export async function runSqlQuery(sqlCode: string): Promise<SqlExecutionResult> {
  const started = performance.now();
  try {
    const SQL = await getSqlEngine();
    const db = new SQL.Database();
    try {
      db.run(SEED_SQL);
      const results = db.exec(sqlCode);
      if (results.length === 0) {
        return {
          success: true,
          columns: [],
          rows: [],
          durationMs: Math.round(performance.now() - started),
        };
      }
      const last = results[results.length - 1];
      return {
        success: true,
        columns: last.columns,
        rows: last.values,
        durationMs: Math.round(performance.now() - started),
      };
    } finally {
      db.close();
    }
  } catch (err) {
    return {
      success: false,
      columns: [],
      rows: [],
      error: err instanceof Error ? err.message : String(err),
      durationMs: Math.round(performance.now() - started),
    };
  }
}
