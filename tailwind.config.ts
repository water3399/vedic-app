import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
      },
      colors: {
        temple: {
          ink: '#070b1f',
          blue: '#0a0e27',
          indigo: '#141a3a',
          gold: '#d4a843',
          copper: '#b87333',
          ivory: '#f0e6d3',
          ruby: '#9b1b30',
          emerald: '#1b7a4a',
        },
      },
    },
  },
  plugins: [],
};

export default config;
