import { DataSource } from 'typeorm';
import { FileEntry } from '../entities/FileEntry';
import { Snapshot } from '../entities/Snapshot';

export function createDataSource(database = ':memory:'): DataSource {
  return new DataSource({
    type: 'better-sqlite3',
    database,
    entities: [Snapshot, FileEntry],
    synchronize: true,
    dropSchema: false,
  });
}
