import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('snapshots')
export class Snapshot {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column('varchar', { length: 255 })
  name!: string;
}
