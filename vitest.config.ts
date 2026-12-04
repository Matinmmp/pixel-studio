import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: [
      'src/{core,store,bridge}/__tests__/**/*.test.ts',
      'src/i18n/__tests__/**/*.test.ts',
      'src/ui/studio/{canvas,timeline,export}/__tests__/**/*.test.ts',
      'src/ui/wizard/__tests__/**/*.test.ts',
      'mcp-server/src/__tests__/**/*.test.ts',
    ],
  },
})
