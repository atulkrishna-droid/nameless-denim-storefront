import type { Config } from 'tailwindcss';

// Tailwind v4 reads theme tokens from src/styles/index.css via @theme.
// This file provides a familiar config location for editor tooling only.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
} satisfies Config;
