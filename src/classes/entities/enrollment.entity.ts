import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Class } from './class.entity.js';
import { Student } from '../../students/entities/student.entity.js';

@Entity('enrollments')
// một học viên chỉ có một ghi danh đang mở trong mỗi lớp
@Index(['classId', 'studentId'], { unique: true, where: 'end_date IS NULL' })
export class Enrollment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'class_id', type: 'uuid' })
  classId: string;

  @Column({ name: 'student_id', type: 'uuid' })
  studentId: string;

  @ManyToOne(() => Class, (c) => c.enrollments)
  @JoinColumn({ name: 'class_id' })
  class: Relation<Class>;

  @ManyToOne(() => Student)
  @JoinColumn({ name: 'student_id' })
  student: Relation<Student>;

  @Column({ name: 'start_date', type: 'date' })
  startDate: string;

  @Column({ name: 'end_date', type: 'date', nullable: true })
  endDate: string | null;

  @Column({ name: 'discount_percent', type: 'int', default: 0 })
  discountPercent: number;
}
