import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    // 空骨架阶段还没有验收测试；第一轮 AC 测试落地后仍会正常执行。
    passWithNoTests: true,
  },
});
