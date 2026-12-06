# Security Architecture & Sandbox Limitations

## 1. Execution Isolation Model
DEVQUEST never uses `eval()` or `new Function()` in the trusted main React application context for learner code.

### HTML / CSS / JavaScript Live Preview
- Executed inside an isolated `<iframe>` using `srcdoc` and `sandbox="allow-scripts"` (without `allow-same-origin`).
- Because `allow-same-origin` is omitted, the preview runs under an opaque `null` origin and cannot read `window.parent`, `localStorage`, `IndexedDB`, cookies, or application state.
- Communication between the preview iframe and the host Studio uses `window.postMessage` with explicit payload schema validation (`source === 'devquest-preview-sandbox'`) and strict event type whitelisting (`console`, `error`, `ready`).
- No privileged tokens or database credentials exist in the application or preview context.

### JavaScript & TypeScript Runner / Evaluator
- Runs inside a dedicated **Web Worker** created from a clean Blob/module script.
- No DOM access (`window`, `document`, `localStorage`, `indexedDB`) exists inside a Web Worker.
- Enforces an execution timeout (default 3,000 ms). If learner code enters an infinite loop (`while(true){}`), the host terminates the Worker via `worker.terminate()` and spawns a fresh Worker on the next run.
- TypeScript is transpiled in-browser via `sucrase` before worker execution.

### SQLite WebAssembly (`sql.js`)
- Each SQL execution creates an isolated in-memory SQLite database instance in the browser, seeds schema/fixtures for the active exercise, executes queries, and disposes the database instance cleanly.

### Python (Pyodide)
- Runs inside a dedicated Web Worker with timeout termination. When offline without a cached Pyodide runtime, the runner reports an honest offline unavailability notice instead of failing silently.

## 2. Honest Sandbox Limitations
While browser `sandbox="allow-scripts"` iframes and Web Workers provide strong origin and DOM isolation:
1. **CPU / Memory Exhaustion**: A tight loop inside the iframe main thread can freeze the iframe's process/tab temporarily (Web Workers can be hard-terminated via `worker.terminate()`, whereas a synchronous infinite loop in an iframe UI thread requires replacing/reloading the iframe).
2. **Browser Engine Vulnerabilities**: Browser sandboxes rely on the host browser's site-isolation and JS engine security boundaries.
3. **External Network Fetches inside Preview**: Without a strict CSP `connect-src 'none'` meta tag, learner scripts could attempt `fetch()`. DEVQUEST injects a strict Content-Security-Policy `<meta>` tag inside generated `srcdoc` HTML (`default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:;`) to block unauthorized external network calls from untrusted preview code.

## 3. Data Protection
- All learner data (profiles, code, submissions, portfolio, notes) is stored locally in the browser's IndexedDB (`DevQuestDB`).
- Exported backups are plain JSON files controlled by the user.
- Zero telemetry, zero third-party tracking, and zero API keys are required.
