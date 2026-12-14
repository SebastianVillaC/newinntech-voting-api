import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    globalSetup: './tests/setup/globalSetup.ts',
    setupFiles: ['./tests/setup/env.ts'],
    // Todas las pruebas comparten la misma base de datos
    fileParallelism: false,
  },
});
