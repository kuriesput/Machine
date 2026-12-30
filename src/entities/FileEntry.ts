import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('file_entries')
export class FileEntry {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('integer')
  snapshotId!: number;

  @Column('varchar', { length: 1024 })
  path!: string;

  @Column('integer')
  size!: number;

  @Column('varchar', { length: 64 })
  hash!: string;
}
