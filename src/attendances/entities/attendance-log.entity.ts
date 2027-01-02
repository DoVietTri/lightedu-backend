import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { AttendanceStatus } from './attendance.entity.js';

// nhật ký: ai đổi điểm danh, từ gì sang gì
@Entity('attendance_logs')
export class AttendanceLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ name: 'attendance_id', type: 'uuid' })
  attendanceId: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({
    name: 'old_status',
    type: 'enum',
    enum: AttendanceStatus,
    nullable: true,
  })
  oldStatus: AttendanceStatus | null;

  @Column({ name: 'new_status', type: 'enum', enum: AttendanceStatus })
  newStatus: AttendanceStatus;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;
}
