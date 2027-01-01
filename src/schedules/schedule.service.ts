import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThan, Repository } from 'typeorm';
import { ClassSchedule } from './entities/class-schedule.entity.js';
import { ClassesService } from '../classes/class.service.js';
import { RoomsService } from '../rooms/room.service.js';
import { User } from '../users/entities/user.entity.js';
import { Session } from './entities/session.entity.js';
import { assertNoConflict, lockSchedule } from './conflicts.js';
import { CreateScheduleCommand } from './interfaces/create-schedule.interface.js';
import { GenerateCommand } from './interfaces/generate.interface.js';

@Injectable()
export class SchedulesService {
  constructor(
    @InjectRepository(ClassSchedule)
    private schedules: Repository<ClassSchedule>,
    private classesService: ClassesService,
    private roomsService: RoomsService,
  ) {}

  async findAll(classId: string, user: User) {
    await this.classesService.get(classId, user);
    return this.schedules.find({
      where: { classId, isActive: true },
      order: { weekday: 'ASC', startTime: 'ASC' },
    });
  }

  async create(classId: string, command: CreateScheduleCommand, user: User) {
    const found = await this.classesService.get(classId, user);
    if (command.startTime >= command.endTime)
      throw new BadRequestException('Giờ kết thúc phải sau giờ bắt đầu');
    await this.roomsService.assertInBranch(command.roomId, found.branchId);
    return this.schedules.save(this.schedules.create({ ...command, classId }));
  }

  // ngừng một khung giờ: xóa các buổi tương lai đã sinh từ khung đó
  async remove(classId: string, id: string, user: User) {
    await this.classesService.get(classId, user);
    const slot = await this.schedules.findOneBy({
      id,
      classId,
      isActive: true,
    });
    if (!slot) throw new NotFoundException('Không tìm thấy khung giờ');
    const today = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Asia/Ho_Chi_Minh',
    }).format(new Date());

    await this.schedules.manager.transaction(async (m) => {
      await m.update(ClassSchedule, id, { isActive: false });
      await m.delete(Session, {
        scheduleId: id,
        date: MoreThan(today),
        isCancelled: false,
      });
    });
  }

  async generate(classId: string, { from, to }: GenerateCommand, user: User) {
    const found = await this.classesService.get(classId, user);
    if (!found.isActive) throw new BadRequestException('Lớp đã đóng');
    const start = Date.parse(`${from}T00:00:00Z`);
    const end = Date.parse(`${to}T00:00:00Z`);
    const DAY = 86_400_000;
    if (end < start || end - start > 186 * DAY) {
      throw new BadRequestException(
        'Khoảng ngày không hợp lệ (tối đa 6 tháng)',
      );
    }
    const slots = await this.schedules.findBy({ classId, isActive: true });
    if (!slots.length)
      throw new BadRequestException('Lớp chưa có lịch hằng tuần');

    return this.schedules.manager.transaction(async (m) => {
      await lockSchedule(m);
      let created = 0;
      const conflicts: string[] = [];

      for (let time = start; time <= end; time += DAY) {
        const date = new Date(time).toISOString().slice(0, 10);
        const weekday = new Date(time).getUTCDay() || 7;

        for (const slot of slots.filter((s) => s.weekday === weekday)) {
          if (
            await m.existsBy(Session, {
              scheduleId: slot.id,
              scheduledDate: date,
            })
          )
            continue;
          const session = {
            classId,
            date,
            scheduleId: slot.id,
            scheduledDate: date,
            startTime: slot.startTime,
            endTime: slot.endTime,
            roomId: slot.roomId,
          };
          try {
            await assertNoConflict(m, {
              ...session,
              teacherId: found.teacherId,
            });
          } catch (error) {
            if (!(error instanceof ConflictException)) throw error;
            conflicts.push(error.message);
            continue;
          }
          await m.insert(Session, session);
          created++;
        }
      }
      return { created, conflicts };
    });
  }
}
