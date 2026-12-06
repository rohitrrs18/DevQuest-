/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'ui-monospace', 'monospace'],
        pixel: ['"Press Start 2P"', '"Silkscreen"', 'monospace'],
      },
      colors: {
        dq: {
          bg: '#0b101b',
          surface: '#111827',
          panel: '#172033',
          elevated: '#1e293b',
          border: '#283548',
          emerald: '#10b981',
          amber: '#f59e0b',
          cyan: '#06b6d4',
          indigo: '#6366f1',
          crimson: '#ef4444',
        },
      },
    },
  },
  plugins: [],
};
