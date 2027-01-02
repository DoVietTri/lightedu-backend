import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, IsNull, Repository } from 'typeorm';
import { Enrollment } from './entities/enrollment.entity.js';
import { User } from '../users/entities/user.entity.js';
import { Class } from './entities/class.entity.js';
import { ClassesService } from './class.service.js';
import { StudentsService } from '../students/student.service.js';
import { EnrollCommand } from './interfaces/enroll.interface.js';
import { TransferCommand } from './interfaces/transfer.interface.js';
import { WithdrawCommand } from './interfaces/withdraw.interface.js';

@Injectable()
export class EnrollmentsService {
  constructor(
    @InjectRepository(Enrollment) private enrollments: Repository<Enrollment>,
    private classesService: ClassesService,
    private studentsService: StudentsService,
  ) {}

  async findByClass(classId: string, user: User) {
    await this.classesService.get(classId, user);
    return this.enrollments
      .createQueryBuilder('e')
      .innerJoin('e.student', 's')
      .addSelect(['s.id', 's.code', 's.fullName'])
      .where('e.classId = :classId', { classId })
      .orderBy('s.fullName', 'ASC')
      .getMany();
  }

  async enroll(classId: string, dto: EnrollCommand, user: User) {
    await this.classesService.get(classId, user);
    await this.studentsService.assertActive(dto.studentId);
    return this.enrollments.manager.transaction((m) =>
      this.add(m, classId, dto),
    );
  }

  async withdraw(
    classId: string,
    id: string,
    { endDate }: WithdrawCommand,
    user: User,
  ) {
    await this.classesService.get(classId, user);
    const current = await this.findOpen(classId, id);
    if (endDate < current.startDate)
      throw new BadRequestException('Ngày nghỉ trước ngày vào học');
    await this.enrollments.update(id, { endDate });
  }

  async transfer(
    classId: string,
    id: string,
    { toClassId, date }: TransferCommand,
    user: User,
  ) {
    await this.classesService.get(classId, user);
    await this.classesService.get(toClassId, user);
    if (toClassId === classId)
      throw new BadRequestException('Lớp chuyển đến trùng lớp hiện tại');
    const current = await this.findOpen(classId, id);
    if (date <= current.startDate)
      throw new BadRequestException('Ngày chuyển phải sau ngày vào học');

    const previousDay = new Date(`${date}T00:00:00Z`);
    previousDay.setUTCDate(previousDay.getUTCDate() - 1);

    return this.enrollments.manager.transaction(async (m) => {
      await m.update(Enrollment, id, {
        endDate: previousDay.toISOString().slice(0, 10),
      });
      return this.add(m, toClassId, {
        studentId: current.studentId,
        startDate: date,
        discountPercent: current.discountPercent,
      });
    });
  }

  private async findOpen(classId: string, id: string) {
    const found = await this.enrollments.findOneBy({
      id,
      classId,
      endDate: IsNull(),
    });
    if (!found) throw new NotFoundException('Không tìm thấy ghi danh đang học');
    return found;
  }

  private async add(m: EntityManager, classId: string, dto: EnrollCommand) {
    // khóa dòng lớp học để hai người ghi danh cùng lúc không vượt sĩ số
    const target = await m.findOneOrFail(Class, {
      where: { id: classId },
      lock: { mode: 'pessimistic_write' },
    });
    if (!target.isActive) throw new BadRequestException('Lớp đã đóng');
    const count = await m.countBy(Enrollment, { classId, endDate: IsNull() });
    if (count >= target.maxStudents)
      throw new BadRequestException('Lớp đã đủ sĩ số');

    try {
      return await m.save(m.create(Enrollment, { ...dto, classId }));
    } catch (error) {
      if ((error as { code?: string }).code === '23505') {
        throw new ConflictException('Học viên đang học lớp này rồi');
      }
      throw error;
    }
  }

  // học viên có ghi danh còn hiệu lực vào ngày đó
  findOnDate(classId: string, date: string) {
    return this.enrollments
      .createQueryBuilder('e')
      .innerJoin('e.student', 's')
      .leftJoin('s.guardians', 'link')
      .leftJoin('link.guardian', 'g')
      .addSelect([
        's.id',
        's.code',
        's.fullName',
        'link.studentId',
        'link.guardianId',
        'g.id',
        'g.phone',
      ])
      .where('e.classId = :classId AND e.startDate <= :date', { classId, date })
      .andWhere('(e.endDate IS NULL OR e.endDate >= :date)', { date })
      .orderBy('s.fullName', 'ASC')
      .getMany();
  }
}
