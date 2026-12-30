import { DataSource } from 'typeorm';

export function createDataSource(database = ':memory:'): DataSource {
  return new DataSource({
    type: 'better-sqlite3',
    database,
    entities: [],
    synchronize: true,
    dropSchema: false,
  });
}
