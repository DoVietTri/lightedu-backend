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

  findAll(user: User) {
    const ids = user.branches?.map((b) => b.id) ?? [];
    return this.branches.find({
      where: user.role === RoleEnum.ADMIN ? {} : { id: In(ids) },
      order: { name: 'ASC' },
    });
  }

  create(dto: CreateBranchCommand) {
    return this.save(this.branches.create(dto));
  }

  async update(id: string, dto: UpdateBranchCommand) {
    const branch = await this.branches.findOneBy({ id });
    if (!branch) throw new NotFoundException('Không tìm thấy cơ sở');
    return this.save(this.branches.merge(branch, dto));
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
