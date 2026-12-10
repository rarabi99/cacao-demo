import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: { setupFiles: ['test/setup.ts'], reporters: ['default', 'junit'], outputFile: { junit: 'results/junit.xml' } },
});
