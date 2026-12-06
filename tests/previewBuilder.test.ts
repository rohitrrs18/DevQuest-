import { describe, expect, it } from 'vitest';
import { buildSandboxedPreviewHtml } from '@/studio/runner/htmlPreviewBuilder';
import { transpileIfTypeScript } from '@/studio/runner/jsWorkerRunner';

describe('Sandboxed Preview & Transpiler', () => {
  it('injects strict CSP and inlines local CSS/JS into srcdoc', () => {
    const html = buildSandboxedPreviewHtml([
      {
        id: '1',
        projectId: 'p',
        path: 'index.html',
        language: 'html',
        content: '<!doctype html><html><head><link rel="stylesheet" href="styles.css"></head><body><h1>Hi</h1><script src="app.js"></script></body></html>',
        updatedAt: 1,
      },
      {
        id: '2',
        projectId: 'p',
        path: 'styles.css',
        language: 'css',
        content: 'h1 { color: cyan; }',
        updatedAt: 1,
      },
      {
        id: '3',
        projectId: 'p',
        path: 'app.js',
        language: 'javascript',
        content: 'console.log("ok");',
        updatedAt: 1,
      },
    ]);

    expect(html).toContain('Content-Security-Policy');
    expect(html).toContain("default-src 'none'");
    expect(html).toContain('devquest-preview-sandbox');
    expect(html).toContain('h1 { color: cyan; }');
    expect(html).toContain('console.log("ok");');
  });

  it('transpiles TypeScript syntax in browser', () => {
    const out = transpileIfTypeScript('const greet = (name: string): string => name;', true);
    expect(out).not.toContain(': string');
    expect(out).toContain('const greet = (name) => name');
  });
});
