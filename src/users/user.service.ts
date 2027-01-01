import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RoleEnum, User } from './entities/user.entity.js';
import { Brackets, In, Repository } from 'typeorm';
import { CreateUserCommand } from './interfaces/create-user.interface.js';
import { Branch } from '../branches/entities/branch.entity.js';
import * as bcrypt from 'bcryptjs';
import { ListUsersCommand } from './interfaces/list-users.interface.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
    @InjectRepository(Branch)
    private readonly branches: Repository<Branch>,
  ) {}

  async create({ password, branchIds = [], ...data }: CreateUserCommand) {
    if (await this.users.existsBy({ phone: data.phone })) {
      throw new ConflictException('Số điện thoại đã được dùng');
    }
    const branches = await this.branches.findBy({ id: In(branchIds) });
    if (branches.length !== branchIds.length) {
      throw new BadRequestException('Cơ sở không hợp lệ');
    }
    const user = await this.users.save(
      this.users.create({
        ...data,
        branches,
        passwordHash: await bcrypt.hash(password, 10),
      }),
    );
    const { passwordHash, ...result } = user;
    return result;
  }

  async findAll({
    search,
    role,
    branchId,
    isActive,
    page,
    limit,
  }: ListUsersCommand) {
    const query = this.users
      .createQueryBuilder('u')
      .leftJoinAndSelect('u.branches', 'b');

    if (search) {
      const keyword = `%${search.replace(/[\\%_]/g, '\\$&')}%`;
      query.andWhere(
        new Brackets((q) =>
          q
            .where('u.fullName ILIKE :keyword', { keyword })
            .orWhere('u.phone ILIKE :keyword', { keyword }),
        ),
      );
    }
    if (role) query.andWhere('u.role = :role', { role });
    if (isActive)
      query.andWhere('u.isActive = :active', { active: isActive === 'true' });
    if (branchId) {
      // dùng EXISTS để vẫn trả đủ các cơ sở của mỗi người
      query.andWhere(
        'EXISTS (SELECT 1 FROM user_branches ub WHERE ub.user_id = u.id AND ub.branch_id = :branchId)',
        { branchId },
      );
    }

    const [items, total] = await query
      .orderBy('u.fullName', 'ASC')
      .addOrderBy('u.id', 'ASC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async assignBranch(userId: string, branchId: string) {
    const isStaff = await this.users.existsBy({
      id: userId,
      role: In([RoleEnum.STAFF, RoleEnum.TEACHER]),
    });
    if (!isStaff)
      throw new BadRequestException('Chỉ gán được giáo vụ hoặc giáo viên');

    const assigned = await this.users.existsBy({
      id: userId,
      branches: { id: branchId },
    });
    if (!assigned) await this.branchesOf(userId).add(branchId);
  }

  async removeBranch(userId: string, branchId: string) {
    await this.branchesOf(userId).remove(branchId);
  }

  private branchesOf(userId: string) {
    return this.users
      .createQueryBuilder()
      .relation(User, 'branches')
      .of(userId);
  }

  findTeachers(branchId: string) {
    return this.users.find({
      where: {
        role: RoleEnum.TEACHER,
        isActive: true,
        branches: { id: branchId },
      },
      select: { id: true, fullName: true },
      order: { fullName: 'ASC' },
    });
  }

  async assertTeacher(id: string, branchId: string) {
    const ok = await this.users.existsBy({
      id,
      role: RoleEnum.TEACHER,
      isActive: true,
      branches: { id: branchId },
    });
    if (!ok) throw new BadRequestException('Giáo viên không thuộc cơ sở này');
  }
}
