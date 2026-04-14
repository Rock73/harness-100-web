import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{astro,html,ts,tsx,md}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: '#0d1117',
          elevated: '#161b22',
        },
        border: {
          DEFAULT: '#30363d',
        },
        text: {
          DEFAULT: '#c9d1d9',
          muted: '#8b949e',
        },
        accent: {
          DEFAULT: '#58a6ff',
          green: '#7ee787',
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
