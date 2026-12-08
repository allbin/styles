import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.mts';

// Builds on the app's Vite config so tests get the same `@` alias and the
// formatjs transform that production code runs through.
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      setupFiles: ['src/test/setup.ts'],
    },
  }),
);
