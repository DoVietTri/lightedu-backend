import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { assertNoConflict, lockSchedule } from './conflicts.js';
import { Session } from './entities/session.entity.js';
import { ClassesService } from '../classes/class.service.js';
import { RoomsService } from '../rooms/room.service.js';
import { UsersService } from '../users/user.service.js';
import { RoleEnum, User } from '../users/entities/user.entity.js';
import { ListSessionsCommand } from './interfaces/list-sessions.interface.js';
import { CreateMakeupCommand } from './interfaces/create-makeup.interface.js';
import { UpdateSessionCommand } from './interfaces/update-session.interface.js';

@Injectable()
export class SessionsService {
  constructor(
    @InjectRepository(Session) private sessions: Repository<Session>,
    private classesService: ClassesService,
    private roomsService: RoomsService,
    private usersService: UsersService,
  ) {}

  findAll({ from, to, branchId, classId }: ListSessionsCommand, user: User) {
    const query = this.sessions
      .createQueryBuilder('s')
      .innerJoin('s.class', 'c')
      .addSelect(['c.id', 'c.name', 'c.branchId', 'c.teacherId'])
      .where('s.date BETWEEN :from AND :to', { from, to })
      .orderBy('s.date', 'ASC')
      .addOrderBy('s.startTime', 'ASC');

    if (user.role === RoleEnum.TEACHER) {
      query.andWhere('COALESCE(s.substituteId, c.teacherId) = :me', {
        me: user.id,
      });
    }
    if (user.role === RoleEnum.STAFF) {
      const ids = user.branches.map((b) => b.id);
      if (!ids.length) return Promise.resolve([]);
      query.andWhere('c.branchId IN (:...ids)', { ids });
    }
    if (branchId) query.andWhere('c.branchId = :branchId', { branchId });
    if (classId) query.andWhere('s.classId = :classId', { classId });
    return query.getMany();
  }

  async createMakeup(dto: CreateMakeupCommand, user: User) {
    const found = await this.classesService.get(dto.classId, user);
    if (!found.isActive) throw new BadRequestException('Lớp đã đóng');
    this.assertTimes(dto.startTime, dto.endTime);
    await this.roomsService.assertInBranch(dto.roomId, found.branchId);

    return this.sessions.manager.transaction(async (m) => {
      await lockSchedule(m);
      await assertNoConflict(m, { ...dto, teacherId: found.teacherId });
      return m.save(m.create(Session, dto));
    });
  }

  async update(id: string, dto: UpdateSessionCommand, user: User) {
    const { session, found } = await this.findWithClass(id, user);
    const next = this.sessions.merge(session, dto);
    this.assertTimes(next.startTime.slice(0, 5), next.endTime.slice(0, 5));
    if (dto.roomId)
      await this.roomsService.assertInBranch(dto.roomId, found.branchId);
    if (dto.substituteId)
      await this.usersService.assertTeacher(dto.substituteId, found.branchId);

    return this.sessions.manager.transaction(async (m) => {
      await lockSchedule(m);
      await assertNoConflict(m, {
        ...next,
        teacherId: next.substituteId ?? found.teacherId,
      });
      return m.save(Session, next);
    });
  }

  async cancel(id: string, reason: string, user: User) {
    await this.findWithClass(id, user);
    await this.sessions.update(id, { isCancelled: true, note: reason });
  }

  private async findWithClass(id: string, user: User) {
    const session = await this.sessions.findOneBy({ id });
    if (!session) throw new NotFoundException('Không tìm thấy buổi học');
    const found = await this.classesService.get(session.classId, user);
    if (session.isCancelled) throw new BadRequestException('Buổi học đã hủy');
    return { session, found };
  }

  private assertTimes(start: string, end: string) {
    if (start >= end)
      throw new BadRequestException('Giờ kết thúc phải sau giờ bắt đầu');
  }

  // giáo viên dạy thay cũng được điểm danh buổi đó
  async findForAttendance(id: string, user: User) {
    const session = await this.sessions.findOne({
      where: { id },
      relations: { class: true },
    });
    if (!session) throw new NotFoundException('Không tìm thấy buổi học');
    const allowed =
      user.role === RoleEnum.ADMIN ||
      (user.role === RoleEnum.STAFF &&
        user.branches.some((b) => b.id === session.class.branchId)) ||
      (user.role === RoleEnum.TEACHER &&
        (session.substituteId ?? session.class.teacherId) === user.id);
    if (!allowed)
      throw new ForbiddenException('Bạn không phụ trách buổi học này');
    return session;
  }
}
