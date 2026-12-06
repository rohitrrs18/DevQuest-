import type { ProjectFileItem } from '@/types';

/**
 * Builds an isolated HTML document for `<iframe sandbox="allow-scripts" srcdoc={...}>`.
 * Omits allow-same-origin and injects CSP to block external network requests.
 */
export function buildSandboxedPreviewHtml(files: ProjectFileItem[]): string {
  const htmlFile =
    files.find((f) => f.path.toLowerCase() === 'index.html') ??
    files.find((f) => f.language === 'html');
  const cssFiles = files.filter((f) => f.language === 'css');
  const jsFiles = files.filter((f) => f.language === 'javascript');

  const rawHtml = htmlFile?.content ?? '<!DOCTYPE html><html><head></head><body><p>No index.html found.</p></body></html>';
  const combinedCss = cssFiles.map((f) => `/* ${f.path} */\n${f.content}`).join('\n\n');
  const combinedJs = jsFiles.map((f) => `// ${f.path}\n${f.content}`).join('\n\n');

  const cspMeta = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:;" />`;

  const bridgeScript = `<script>
(function () {
  var send = function (type, payload) {
    try {
      window.parent.postMessage({ source: 'devquest-preview-sandbox', type: type, payload: payload }, '*');
    } catch (e) {}
  };
  ['log', 'info', 'warn', 'error'].forEach(function (level) {
    var orig = console[level];
    console[level] = function () {
      var args = Array.prototype.slice.call(arguments).map(function (a) {
        if (typeof a === 'object') {
          try { return JSON.stringify(a); } catch (e) { return String(a); }
        }
        return String(a);
      });
      send('console', { level: level, message: args.join(' ') });
      if (orig) orig.apply(console, arguments);
    };
  });
  window.addEventListener('error', function (ev) {
    send('error', { message: ev.message || 'Runtime Error', line: ev.lineno });
  });
  window.addEventListener('unhandledrejection', function (ev) {
    send('error', { message: 'Unhandled Promise Rejection: ' + String(ev.reason) });
  });
  send('ready', {});
})();
</script>`;

  // Strip external stylesheet links that point to local CSS files we inline directly
  let doc = rawHtml.replace(/<link[^>]+href=["'][^"']+\.css["'][^>]*>/gi, '');
  doc = doc.replace(/<script[^>]+src=["'][^"']+\.js["'][^>]*>\s*<\/script>/gi, '');

  const styleBlock = combinedCss ? `<style>\n${combinedCss}\n</style>` : '';
  const userScriptBlock = combinedJs ? `<script>\ntry {\n${combinedJs}\n} catch (err) { console.error(err && err.message ? err.message : String(err)); }\n</script>` : '';

  if (/<head[^>]*>/i.test(doc)) {
    doc = doc.replace(/<head[^>]*>/i, (m) => `${m}\n${cspMeta}\n${bridgeScript}\n${styleBlock}`);
  } else {
    doc = `${cspMeta}\n${bridgeScript}\n${styleBlock}\n${doc}`;
  }

  if (/<\/body>/i.test(doc)) {
    doc = doc.replace(/<\/body>/i, `${userScriptBlock}\n</body>`);
  } else {
    doc = `${doc}\n${userScriptBlock}`;
  }

  return doc;
}
