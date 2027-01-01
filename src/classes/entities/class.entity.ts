import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { User } from '../../users/entities/user.entity.js';
import { Enrollment } from './enrollment.entity.js';

@Entity('classes')
export class Class {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ name: 'branch_id', type: 'uuid' })
  branchId: string;

  @Column({ name: 'teacher_id', type: 'uuid', nullable: true })
  teacherId: string | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'teacher_id' })
  teacher: Relation<User> | null;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 50 })
  subject: string;

  @Column({ name: 'fee_per_session', type: 'int' })
  feePerSession: number;

  @Column({ name: 'max_students', type: 'int' })
  maxStudents: number;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @OneToMany(() => Enrollment, (e) => e.class)
  enrollments: Relation<Enrollment[]>;
}
