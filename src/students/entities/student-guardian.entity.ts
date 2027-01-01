import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  type Relation,
} from 'typeorm';
import { Student } from './student.entity.js';
import { Guardian } from '../../guardians/entities/guardian.entity.js';

@Entity('student_guardians')
export class StudentGuardian {
  @PrimaryColumn({ name: 'student_id', type: 'uuid' })
  studentId: string;

  @PrimaryColumn({ name: 'guardian_id', type: 'uuid' })
  guardianId: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  relationship: string | null;

  @ManyToOne(() => Student, (student) => student.guardians, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'student_id' })
  student: Relation<Student>;

  @ManyToOne(() => Guardian)
  @JoinColumn({ name: 'guardian_id' })
  guardian: Relation<Guardian>;
}
