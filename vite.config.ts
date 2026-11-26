import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { worksPlugin } from './vite-plugin-works';

export default defineConfig({
  base: './',
  plugins: [worksPlugin(), svelte()],
  test: {
    include: ['src/**/*.test.ts'],
  },
});
