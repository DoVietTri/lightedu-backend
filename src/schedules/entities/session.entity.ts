import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Class } from '../../classes/entities/class.entity.js';

@Entity('sessions')
// giúp sinh lịch nhiều lần không tạo trùng, kể cả khi buổi đã được dời
@Index(['scheduleId', 'scheduledDate'], { unique: true })
export class Session {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'class_id', type: 'uuid' })
  classId: string;

  @ManyToOne(() => Class)
  @JoinColumn({ name: 'class_id' })
  class: Relation<Class>;

  // hai cột này trống với buổi học bù
  @Column({ name: 'schedule_id', type: 'uuid', nullable: true })
  scheduleId: string | null;

  @Column({ name: 'scheduled_date', type: 'date', nullable: true })
  scheduledDate: string | null;

  @Index()
  @Column({ type: 'date' })
  date: string;

  @Column({ name: 'start_time', type: 'time' })
  startTime: string;

  @Column({ name: 'end_time', type: 'time' })
  endTime: string;

  @Column({ name: 'room_id', type: 'uuid' })
  roomId: string;

  // trống nghĩa là giáo viên của lớp dạy
  @Column({ name: 'substitute_id', type: 'uuid', nullable: true })
  substituteId: string | null;

  @Column({ name: 'is_cancelled', default: false })
  isCancelled: boolean;

  @Column({ type: 'varchar', length: 255, nullable: true })
  note: string | null;
}
