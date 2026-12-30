import { mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createDataSource } from './infra/data-source';
import { takeSnapshot } from './use-cases/take-snapshot';

export interface RunCliOptions {
  cwd?: string;
  stdout?: (text: string) => void;
  stderr?: (text: string) => void;
}

/**
 * CLI 真实入口。迭代 2 只实现 AC-1.1 的 `snapshot take`。
 * 返回进程退出码；输出通过 options 注入，便于验收测试走同一条入口。
 */
export async function runCli(argv: string[], options: RunCliOptions = {}): Promise<number> {
  const writeOut = options.stdout ?? ((text: string) => { process.stdout.write(text); });
  const writeErr = options.stderr ?? ((text: string) => { process.stderr.write(text); });
  const cwd = options.cwd ?? process.cwd();

  const args = argv[0] === 'snapshot' ? argv.slice(1) : argv;
  if (args[0] !== 'take') {
    writeErr('仅支持 snapshot take 命令\n');
    return 1;
  }

  let name: string | undefined;
  let db: string | undefined;
  let directory: string | undefined;

  for (let i = 1; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--name') {
      name = args[i + 1];
      if (!name) {
        writeErr('--name 需要一个快照名\n');
        return 1;
      }
      i += 1;
    } else if (arg === '--db') {
      db = args[i + 1];
      if (!db) {
        writeErr('--db 需要一个数据库路径\n');
        return 1;
      }
      i += 1;
    } else if (arg.startsWith('--')) {
      writeErr(`未知选项：${arg}\n`);
      return 1;
    } else if (!directory) {
      directory = arg;
    } else {
      writeErr('只能指定一个目标目录\n');
      return 1;
    }
  }

  if (!name || !directory) {
    writeErr('用法：snapshot take --name <快照名> [--db <数据库路径>] <目标目录>\n');
    return 1;
  }

  const targetDirectory = path.resolve(cwd, directory);
  const databasePath = path.resolve(cwd, db ?? path.join(homedir(), '.machine', 'snapshots.sqlite'));
  mkdirSync(path.dirname(databasePath), { recursive: true });

  let dataSource: ReturnType<typeof createDataSource> | undefined;
  try {
    dataSource = createDataSource(databasePath);
    await dataSource.initialize();
    await takeSnapshot(dataSource, name, targetDirectory);
  } catch (error) {
    writeErr(`生成快照失败：${error instanceof Error ? error.message : String(error)}\n`);
    return 1;
  } finally {
    if (dataSource?.isInitialized) await dataSource.destroy();
  }

  writeOut(`已生成快照 ${name}\n`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runCli(process.argv.slice(2)).then((code) => {
    process.exitCode = code;
  }).catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
