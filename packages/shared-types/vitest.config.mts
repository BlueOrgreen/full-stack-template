import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // 只收集 src 下的测试；dist/index.test.js 是 CJS 编译产物，会被默认 glob 误收集
    include: ['src/**/*.test.ts'],
  },
})
