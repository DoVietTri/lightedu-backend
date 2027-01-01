import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Class } from './entities/class.entity.js';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { RoleEnum, User } from '../users/entities/user.entity.js';
import { CreateClassCommand } from './interfaces/create-class.interface.js';
import { BranchesService } from '../branches/branch.service.js';
import { UsersService } from '../users/user.service.js';
import { UpdateClassCommand } from './interfaces/update-class.interface.js';
import { Enrollment } from './entities/enrollment.entity.js';

@Injectable()
export class ClassesService {
  constructor(
    @InjectRepository(Class)
    private readonly classes: Repository<Class>,
    private readonly branchesService: BranchesService,
    private readonly usersService: UsersService,
  ) {}

  async findAll(user: User, branchId?: string) {
    const query = this.classes
      .createQueryBuilder('c')
      .leftJoin('c.teacher', 't')
      .addSelect(['t.id', 't.fullName'])
      .orderBy('c.name', 'ASC');

    if (user.role === RoleEnum.TEACHER)
      query.andWhere('c.teacherId = :me', { me: user.id });
    if (user.role === RoleEnum.STAFF) {
      const ids = user.branches.map((b) => b.id);
      if (!ids.length) return [];
      query.andWhere('c.branchId IN (:...ids)', { ids });
    }
    if (branchId) query.andWhere('c.branchId = :branchId', { branchId });
    return this.withStudentCount(await query.getMany());
  }

  async create(command: CreateClassCommand, user: User) {
    this.assertBranch(user, command.branchId);
    await this.branchesService.assertExists(command.branchId);
    if (command.teacherId)
      await this.usersService.assertTeacher(
        command.teacherId,
        command.branchId,
      );
    return this.classes.save(this.classes.create(command));
  }

  async get(id: string, user: User) {
    const found = await this.classes.findOneBy({ id });
    if (!found) throw new NotFoundException('Không tìm thấy lớp');
    if (user.role === RoleEnum.TEACHER) {
      if (found.teacherId !== user.id) throw new ForbiddenException();
    } else {
      this.assertBranch(user, found.branchId);
    }
    return found;
  }

  teachers(branchId: string, user: User) {
    this.assertBranch(user, branchId);
    return this.usersService.findTeachers(branchId);
  }

  async update(id: string, dto: UpdateClassCommand, user: User) {
    const found = await this.get(id, user);
    if (dto.teacherId)
      await this.usersService.assertTeacher(dto.teacherId, found.branchId);
    return this.classes.save(this.classes.merge(found, dto));
  }

  private async withStudentCount(classes: Class[]) {
    if (!classes.length) return [];
    const rows: { classId: string; count: number }[] =
      await this.classes.manager
        .createQueryBuilder(Enrollment, 'e')
        .select('e.classId', 'classId')
        .addSelect('COUNT(*)::int', 'count')
        .where('e.classId IN (:...ids) AND e.endDate IS NULL', {
          ids: classes.map((c) => c.id),
        })
        .groupBy('e.classId')
        .getRawMany();
    const counts = new Map(rows.map((r) => [r.classId, r.count]));
    return classes.map((c) => ({ ...c, studentCount: counts.get(c.id) ?? 0 }));
  }

  private assertBranch(user: User, branchId: string) {
    if (
      user.role !== RoleEnum.ADMIN &&
      !user.branches.some((b) => b.id === branchId)
    ) {
      throw new ForbiddenException('Bạn không quản lý cơ sở này');
    }
  }
}
