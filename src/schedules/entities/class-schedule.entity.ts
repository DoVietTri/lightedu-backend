import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity('class_schedules')
export class ClassSchedule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ name: 'class_id', type: 'uuid' })
  classId: string;

  @Column({ type: 'int' })
  weekday: number; // 1 = thứ Hai ... 7 = Chủ nhật

  @Column({ name: 'start_time', type: 'time' })
  startTime: string;

  @Column({ name: 'end_time', type: 'time' })
  endTime: string;

  @Column({ name: 'room_id', type: 'uuid' })
  roomId: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;
}
