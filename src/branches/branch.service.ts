import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Branch } from './entities/branch.entity.js';
import { RoleEnum, User } from '../users/entities/user.entity.js';
import { CreateBranchCommand } from './interfaces/create-branch.interface.js';
import { UpdateBranchCommand } from './interfaces/update-branch.interface.js';

@Injectable()
export class BranchesService {
  constructor(
    @InjectRepository(Branch)
    private readonly branches: Repository<Branch>,
  ) {}

  // Lấy danh sách tất cả các cơ sở mà user có trong đấy
  async findAll(user: User) {
    const ids = user.branches?.map((b) => b.id) ?? [];
    const data = await this.branches.find({
      where: user.role === RoleEnum.ADMIN ? {} : { id: In(ids) },
      order: { name: 'ASC' },
    });
    return data;
  }

  create(dto: CreateBranchCommand) {
    return this.save(this.branches.create(dto));
  }

  async update(id: string, dto: UpdateBranchCommand) {
    const branch = await this.branches.findOneBy({ id });
    if (!branch) throw new NotFoundException('Không tìm thấy cơ sở');
    return this.save(this.branches.merge(branch, dto));
  }

  async assertExists(id: string) {
    if (!(await this.branches.existsBy({ id }))) {
      throw new NotFoundException('Không tìm thấy cơ sở');
    }
  }

  private async save(branch: Branch) {
    try {
      return await this.branches.save(branch);
    } catch (error) {
      if ((error as { code?: string }).code === '23505') {
        throw new ConflictException('Mã cơ sở đã tồn tại');
      }
      throw error;
    }
  }
}
