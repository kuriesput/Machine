import type { DataSource } from 'typeorm';
import { FileEntry } from '../entities/FileEntry';
import { Snapshot } from '../entities/Snapshot';
import { scanDirectory } from '../infra/scan-directory';

/**
 * 对目录生成一份快照并落库。
 * 先完整扫描/计算哈希，再在一个事务内写 Snapshot 与全部 FileEntry：
 * 扫描中途出错时数据库不新增任何记录，不会留下半份快照。
 */
export async function takeSnapshot(dataSource: DataSource, name: string, directory: string): Promise<void> {
  const files = await scanDirectory(directory);

  await dataSource.transaction(async (manager) => {
    const snapshot = manager.create(Snapshot, { name });
    await manager.save(snapshot);

    if (files.length === 0) return;

    const entries = files.map((file) =>
      manager.create(FileEntry, {
        snapshotId: snapshot.id,
        path: file.path,
        size: file.size,
        hash: file.hash,
      }),
    );
    await manager.save(entries);
  });
}
