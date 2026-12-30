import { afterEach, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import Database from 'better-sqlite3';
import { runCli } from '../src/cli';
const dirs: string[] = [];
function tempDir(): string { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'machine-take-')); dirs.push(d); return d; }
afterEach(() => { for (const d of dirs.splice(0)) fs.rmSync(d, { recursive: true, force: true }); });
const sha256 = (text: string): string => createHash('sha256').update(text).digest('hex');
it('AC-1.1.1 生成快照并记录路径、大小、SHA-256 @ac AC-1.1.1', async () => {
  const dir = tempDir();
  const dbDir = tempDir();
  fs.mkdirSync(path.join(dir, 'sub'));
  fs.writeFileSync(path.join(dir, 'root.txt'), 'root');
  fs.writeFileSync(path.join(dir, 'sub', 'child.txt'), 'child');
  fs.writeFileSync(path.join(dir, '.hidden.txt'), 'hidden');
  const dbPath = path.join(dbDir, 'snapshots.sqlite');
  expect(await take(dir, dbPath)).toBe(0);
  const db = new Database(dbPath, { readonly: true });
  expect(readSnapshots(db)).toEqual([{ name: 'v1' }]);
  expect(readEntries(db, 'v1')).toEqual([
    { path: '.hidden.txt', size: 6, hash: sha256('hidden') },
    { path: 'root.txt', size: 4, hash: sha256('root') },
    { path: 'sub/child.txt', size: 5, hash: sha256('child') },
  ]);
  db.close();
});
it('AC-1.1.2 符号链接按目标内容记录 @ac AC-1.1.2', async () => {
  const dir = tempDir();
  const dbDir = tempDir();
  const targetDir = tempDir();
  const target = path.join(targetDir, 'target.txt');
  fs.writeFileSync(target, 'target');
  fs.symlinkSync(target, path.join(dir, 'link.txt'), 'file');
  const dbPath = path.join(dbDir, 'snapshots.sqlite');
  expect(await take(dir, dbPath)).toBe(0);
  const db = new Database(dbPath, { readonly: true });
  expect(readSnapshots(db)).toEqual([{ name: 'v1' }]);
  expect(readEntries(db, 'v1')).toEqual([
    { path: 'link.txt', size: 6, hash: sha256('target') },
  ]);
  db.close();
});

async function take(dir: string, dbPath: string): Promise<number> {
  return runCli(['snapshot', 'take', '--name', 'v1', '--db', dbPath, dir], {
    stdout: () => {},
    stderr: () => {},
  });
}

type Db = InstanceType<typeof Database>;

function readSnapshots(db: Db): { name: string }[] {
  return db.prepare('SELECT name FROM snapshots ORDER BY name').all() as { name: string }[];
}

function readEntries(db: Db, name: string): { path: string; size: number; hash: string }[] {
  return db
    .prepare('SELECT f.path, f.size, f.hash FROM file_entries f JOIN snapshots s ON s.id = f.snapshotId WHERE s.name = ? ORDER BY f.path')
    .all(name) as { path: string; size: number; hash: string }[];
}
