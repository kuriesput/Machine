import { createHash } from 'node:crypto';

/**
 * 纯哈希函数：对给定内容计算 SHA-256，返回 64 位小写十六进制。
 * 文件读取等 IO 留在 infra；本函数只做确定性计算。
 */
export function hashFile(content: Buffer | Uint8Array | string): string {
  return createHash('sha256').update(content).digest('hex');
}
