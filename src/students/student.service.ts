import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ListStudentsCommand } from './interfaces/list-students.interface.js';
import { RoleEnum, User } from '../users/entities/user.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Student } from './entities/student.entity.js';
import { Brackets, EntityManager, Repository } from 'typeorm';
import { GuardiansService } from '../guardians/guardian.service.js';
import { BranchesService } from '../branches/branch.service.js';
import { CreateStudentCommand } from './interfaces/create-student.interface.js';
import { randomBytes } from 'node:crypto';
import { GuardianInputCommand } from './interfaces/guardian-input.interface.js';
import { StudentGuardian } from './entities/student-guardian.entity.js';
import { UpdateStudentCommand } from './interfaces/update-student.interface.js';

@Injectable()
export class StudentsService {
  constructor(
    @InjectRepository(Student) private students: Repository<Student>,
    private guardiansService: GuardiansService,
    private branchesService: BranchesService,
  ) {}

  async findAll(command: ListStudentsCommand, user: User) {
    const { search, isActive, branchId, page, limit } = command;

    const query = this.students
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.guardians', 'link')
      .leftJoinAndSelect('link.guardian', 'g');

    if (user.role !== RoleEnum.ADMIN) {
      const branchIds = user.branches.map((branch) => branch.id);

      if (!branchIds) {
        return {
          items: [],
          total: 0,
          page,
          limit,
          totalPages: 0,
        };
      }

      query.andWhere('s.branchId IN (:...ids)', { ids: branchIds });
    }

    if (branchId) {
      query.andWhere('s.branchId = :branchId', { branchId });
    }

    if (isActive) {
      query.andWhere('s.isActive = :active', { active: isActive === 'true' });
    }

    if (search?.trim()) {
      const keyword = `%${search.trim().replace(/[\\%_]/g, '\\$&')}%`;
      query.andWhere(
        new Brackets((q) =>
          q
            .where('s.fullName ILIKE :keyword', { keyword })
            .orWhere('s.code ILIKE :keyword', { keyword })
            .orWhere(
              `EXISTS (SELECT 1 FROM student_guardians sg JOIN guardians gd ON gd.id = sg.guardian_id
             WHERE sg.student_id = s.id AND gd.phone ILIKE :keyword)`,
            ),
        ),
      );
    }

    const [items, total] = await query
      .orderBy('s.fullName', 'ASC')
      .addOrderBy('s.id', 'ASC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async create(command: CreateStudentCommand, user: User) {
    this.assertAccess(user, command.branchId);
    await this.branchesService.assertExists(command.branchId);

    const { guardians = [], code, ...data } = command;

    return this.students.manager.transaction(async (manager) => {
      const student = await manager
        .save(
          manager.create(Student, { ...data, code: code || this.newCode() }),
        )
        .catch(this.duplicateCode);

      await this.setGuardians(student.id, guardians, manager);

      return student;
    });
  }

  async update(id: string, dto: UpdateStudentCommand, user: User) {
    const { guardians: _current, ...student } = await this.findOne(id, user);
    const { guardians, ...data } = dto;
    if (data.branchId) {
      this.assertAccess(user, data.branchId);
      await this.branchesService.assertExists(data.branchId);
    }

    await this.students.manager.transaction(async (manager) => {
      await manager
        .save(Student, { ...student, ...data, code: data.code || student.code })
        .catch(this.duplicateCode);
      if (guardians) await this.setGuardians(id, guardians, manager);
    });
    return this.findOne(id, user);
  }

  async findOne(studentId: string, user: User) {
    const student = await this.students.findOne({
      where: {
        id: studentId,
      },
      relations: {
        guardians: true,
      },
    });

    if (!student) throw new NotFoundException('Không tìm thấy học sinh này');

    this.assertAccess(user, student.branchId);

    return student;
  }

  // Kiểm tra người dùng hiện tại có quyền xem/sửa/xóa học sinh hay không ?
  // Chỉ người có RoleEnum.ADMIN || Role.STAFF (quản lý của cơ sở đó)
  // mới có quyền xem/sửa/xóa học sinh cho cơ sở đó
  assertAccess(user: User, branchId: string) {
    const userBranches = user.branches.map((branch) => branch.id);

    if (user.role !== RoleEnum.ADMIN && !userBranches.includes(branchId)) {
      throw new ForbiddenException(
        'Bạn không có quyền xem/sửa/xóa học sinh cho cơ sở này',
      );
    }
  }

  private newCode() {
    return `HS${randomBytes(4).toString('hex').toUpperCase()}`;
  }

  private duplicateCode = (error: { code?: string }): never => {
    if (error.code === '23505')
      throw new ConflictException('Mã học viên đã tồn tại');
    throw error;
  };

  private async setGuardians(
    studentId: string,
    list: GuardianInputCommand[],
    manager: EntityManager,
  ) {
    await manager.delete(StudentGuardian, { studentId });
    for (const { relationship, ...data } of list) {
      const guardian = await this.guardiansService.findOrCreate(data, manager);
      await manager.insert(StudentGuardian, {
        studentId,
        guardianId: guardian.id,
        relationship,
      });
    }
  }

  // dùng khi nhập Excel để không tạo trùng
  exists(row: CreateStudentCommand) {
    if (row.code) return this.students.existsBy({ code: row.code });
    return this.students.existsBy({
      branchId: row.branchId,
      fullName: row.fullName,
      ...(row.birthDate && { birthDate: row.birthDate }),
      ...(row.guardians?.[0] && {
        guardians: { guardian: { phone: row.guardians[0].phone } },
      }),
    });
  }

  async assertActive(id: string) {
    if (!(await this.students.existsBy({ id, isActive: true }))) {
      throw new BadRequestException('Học viên không tồn tại hoặc đã nghỉ');
    }
  }
}
