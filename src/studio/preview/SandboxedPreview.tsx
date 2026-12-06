import React, { useEffect } from 'react';

interface SandboxedPreviewProps {
  srcDoc: string;
  previewKey: number;
  onConsoleMessage: (entry: { level: 'log' | 'info' | 'warn' | 'error'; message: string }) => void;
}

export const SandboxedPreview: React.FC<SandboxedPreviewProps> = ({
  srcDoc,
  previewKey,
  onConsoleMessage,
}) => {
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      const data = event.data as
        | { source?: string; type?: string; payload?: { level?: string; message?: string } }
        | undefined;
      if (!data || data.source !== 'devquest-preview-sandbox') return;

      if (data.type === 'console' && data.payload?.message) {
        const lvl = (data.payload.level as 'log' | 'info' | 'warn' | 'error') ?? 'log';
        onConsoleMessage({ level: lvl, message: data.payload.message });
      } else if (data.type === 'error' && data.payload?.message) {
        onConsoleMessage({ level: 'error', message: data.payload.message });
      }
    };

    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [onConsoleMessage]);

  return (
    <div className="relative h-full w-full bg-white">
      <iframe
        key={previewKey}
        title="DEVQUEST Sandboxed Preview"
        sandbox="allow-scripts"
        srcDoc={srcDoc}
        className="h-full w-full border-0"
      />
    </div>
  );
};
