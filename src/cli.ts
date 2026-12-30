export interface RunCliOptions {
  cwd?: string;
  stdout?: (text: string) => void;
  stderr?: (text: string) => void;
}

/**
 * CLI 真实入口。迭代 2 只实现 AC-1.1 的 `snapshot take`。
 * 目前是让验收测试先看到红的最小占位，AC 实现后替换。
 */
export async function runCli(_argv: string[], _options: RunCliOptions = {}): Promise<number> {
  return 1;
}
