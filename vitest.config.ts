import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/data/portfolio.ts', 'src/store/useFinanceStore.ts'],
      reporter: ['text', 'html', 'lcov'],
      thresholds: { lines: 100, functions: 100, branches: 70, statements: 100 },
    },
  },
})
