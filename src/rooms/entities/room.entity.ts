import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Branch } from '../../branches/entities/branch.entity.js';

@Entity('rooms')
@Unique(['branchId', 'name'])
export class Room {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'branch_id', type: 'uuid' })
  branchId: string;

  @ManyToOne(() => Branch, { nullable: false })
  @JoinColumn({ name: 'branch_id' })
  branch: any; // tránh lỗi vòng lặp metadata khi chạy ESM

  @Column({ length: 50 })
  name: string;

  @Column({ type: 'int' })
  capacity: number;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;
}
