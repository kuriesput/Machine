import { lstat, readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { hashFile } from '../domain/hash-file';

export interface ScannedFile {
  path: string;
  size: number;
  hash: string;
}

/**
 * 递归扫描目标目录。
 * - 包含子目录与隐藏文件；
 * - 跟随指向普通文件的符号链接：以链接自身路径记录，大小/哈希取目标内容；
 * - 不进入指向目录的符号链接（避免目录环与重复计数，PRD §11 开放问题 4 的建议默认）。
 * 任一条目不可读时抛出错误，由调用方整次失败，不在扫描阶段写库。
 */
export async function scanDirectory(root: string): Promise<ScannedFile[]> {
  const files: ScannedFile[] = [];

  async function visit(directory: string, relativeDirectory: string): Promise<void> {
    const names = await readdir(directory);
    for (const name of names) {
      const fullPath = path.join(directory, name);
      const relativePath = relativeDirectory ? `${relativeDirectory}/${name}` : name;
      const info = await lstat(fullPath);

      if (info.isSymbolicLink()) {
        const target = await stat(fullPath);
        if (!target.isFile()) continue;
        const content = await readFile(fullPath);
        files.push({ path: relativePath, size: target.size, hash: hashFile(content) });
        continue;
      }

      if (info.isDirectory()) {
        await visit(fullPath, relativePath);
        continue;
      }

      if (!info.isFile()) continue;
      const content = await readFile(fullPath);
      files.push({ path: relativePath, size: info.size, hash: hashFile(content) });
    }
  }

  await visit(root, '');
  files.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  return files;
}
