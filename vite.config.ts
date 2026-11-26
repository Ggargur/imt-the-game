import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { worksPlugin } from './vite-plugin-works';

export default defineConfig({
  base: './',
  plugins: [worksPlugin(), svelte()],
  test: {
    include: ['src/**/*.test.ts'],
    // Statistical tests sample hundreds of seeds; CI runners are ~3x slower than a dev machine.
    testTimeout: 30_000,
  },
});
