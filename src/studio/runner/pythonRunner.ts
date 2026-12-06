export interface PythonExecutionResult {
  success: boolean;
  stdout: string[];
  error?: string;
  durationMs: number;
}

const PYTHON_WORKER_CODE = `
let pyodideReadyPromise = null;
async function ensurePyodide() {
  if (!pyodideReadyPromise) {
    importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
    pyodideReadyPromise = loadPyodide({
      indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/'
    });
  }
  return pyodideReadyPromise;
}

self.onmessage = async function (ev) {
  const code = (ev.data && ev.data.code) || '';
  const output = [];
  try {
    const pyodide = await ensurePyodide();
    pyodide.setStdout({ batched: (line) => output.push(line) });
    pyodide.setStderr({ batched: (line) => output.push('[stderr] ' + line) });
    await pyodide.runPythonAsync(code);
    self.postMessage({ success: true, stdout: output });
  } catch (err) {
    self.postMessage({
      success: false,
      stdout: output,
      error: err && err.message ? err.message : String(err)
    });
  }
};
`;

let pyWorker: Worker | null = null;

export async function runPythonCode(code: string, timeoutMs = 15000): Promise<PythonExecutionResult> {
  const started = performance.now();
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      success: false,
      stdout: [],
      error:
        'Pyodide runtime requires an active network connection on first load (not cached offline yet). You can still edit and save Python files offline.',
      durationMs: 0,
    };
  }

  return new Promise((resolve) => {
    if (!pyWorker) {
      const blob = new Blob([PYTHON_WORKER_CODE], { type: 'application/javascript' });
      pyWorker = new Worker(URL.createObjectURL(blob));
    }

    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      pyWorker?.terminate();
      pyWorker = null;
      resolve({
        success: false,
        stdout: [],
        error: `Python execution timed out after ${timeoutMs}ms.`,
        durationMs: timeoutMs,
      });
    }, timeoutMs);

    pyWorker.onmessage = (ev: MessageEvent<{ success: boolean; stdout: string[]; error?: string }>) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({
        success: ev.data.success,
        stdout: ev.data.stdout ?? [],
        error: ev.data.error,
        durationMs: Math.round(performance.now() - started),
      });
    };

    pyWorker.onerror = (ev) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      pyWorker?.terminate();
      pyWorker = null;
      resolve({
        success: false,
        stdout: [],
        error: ev.message || 'Failed to load Pyodide worker.',
        durationMs: Math.round(performance.now() - started),
      });
    };

    pyWorker.postMessage({ code });
  });
}
