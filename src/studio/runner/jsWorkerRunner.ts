import { transform } from 'sucrase';

export interface JsExecutionResult {
  success: boolean;
  logs: Array<{ level: 'log' | 'warn' | 'error'; message: string }>;
  error?: string;
  testOutput?: unknown;
  durationMs: number;
}

const WORKER_SCRIPT = `
self.onmessage = function (ev) {
  var msg = ev.data || {};
  var code = msg.code || '';
  var fnTest = msg.functionTest || null;
  var logs = [];
  var formatArg = function (a) {
    if (a === undefined) return 'undefined';
    if (a === null) return 'null';
    if (typeof a === 'object') {
      try { return JSON.stringify(a); } catch (e) { return String(a); }
    }
    return String(a);
  };
  var fakeConsole = {
    log: function () { logs.push({ level: 'log', message: Array.prototype.slice.call(arguments).map(formatArg).join(' ') }); },
    info: function () { logs.push({ level: 'log', message: Array.prototype.slice.call(arguments).map(formatArg).join(' ') }); },
    warn: function () { logs.push({ level: 'warn', message: Array.prototype.slice.call(arguments).map(formatArg).join(' ') }); },
    error: function () { logs.push({ level: 'error', message: Array.prototype.slice.call(arguments).map(formatArg).join(' ') }); }
  };

  try {
    // Disallow network/importScripts in worker scope
    self.fetch = undefined;
    self.XMLHttpRequest = undefined;
    self.importScripts = undefined;

    var runnerSource = code;
    if (fnTest && fnTest.functionName) {
      var argsJson = JSON.stringify(fnTest.args || []);
      runnerSource += "\\n;if (typeof " + fnTest.functionName + " !== 'function') { throw new Error('Function " + fnTest.functionName + " is not defined.'); }";
      runnerSource += "\\n;return " + fnTest.functionName + ".apply(null, " + argsJson + ");";
    }

    var fn = new Function('console', '"use strict";\\n' + runnerSource);
    var result = fn(fakeConsole);
    self.postMessage({ success: true, logs: logs, testOutput: result });
  } catch (err) {
    self.postMessage({
      success: false,
      logs: logs,
      error: err && err.message ? err.message : String(err)
    });
  }
};
`;

export function transpileIfTypeScript(code: string, isTs: boolean): string {
  if (!isTs) return code;
  const out = transform(code, { transforms: ['typescript'] });
  return out.code;
}

export async function runInJsWorker(
  code: string,
  options?: {
    isTypeScript?: boolean;
    timeoutMs?: number;
    functionTest?: { functionName: string; args: unknown[] };
  },
): Promise<JsExecutionResult> {
  const started = performance.now();
  const timeoutMs = options?.timeoutMs ?? 3000;

  let executableCode = code;
  try {
    executableCode = transpileIfTypeScript(code, Boolean(options?.isTypeScript));
  } catch (err) {
    return {
      success: false,
      logs: [],
      error: `TypeScript Transpile Error: ${err instanceof Error ? err.message : String(err)}`,
      durationMs: Math.round(performance.now() - started),
    };
  }

  return new Promise((resolve) => {
    const blob = new Blob([WORKER_SCRIPT], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);
    let settled = false;

    const cleanup = () => {
      worker.terminate();
      URL.revokeObjectURL(url);
    };

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        success: false,
        logs: [],
        error: `Execution timed out after ${timeoutMs}ms (possible infinite loop).`,
        durationMs: timeoutMs,
      });
    }, timeoutMs);

    worker.onmessage = (ev: MessageEvent<{ success: boolean; logs: JsExecutionResult['logs']; error?: string; testOutput?: unknown }>) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      cleanup();
      resolve({
        success: ev.data.success,
        logs: ev.data.logs ?? [],
        error: ev.data.error,
        testOutput: ev.data.testOutput,
        durationMs: Math.round(performance.now() - started),
      });
    };

    worker.onerror = (ev) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      cleanup();
      resolve({
        success: false,
        logs: [],
        error: ev.message || 'Worker runtime error',
        durationMs: Math.round(performance.now() - started),
      });
    };

    worker.postMessage({
      code: executableCode,
      functionTest: options?.functionTest ?? null,
    });
  });
}
