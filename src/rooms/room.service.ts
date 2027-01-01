import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateRoomDto } from './dto/create-room.dto.js';
import { UpdateRoomDto } from './dto/update-room.dto.js';
import { Room } from './entities/room.entity.js';
import { BranchesService } from '../branches/branch.service.js';
import { RoleEnum, User } from '../users/entities/user.entity.js';

@Injectable()
export class RoomsService {
  constructor(
    @InjectRepository(Room) private rooms: Repository<Room>,
    private branchesService: BranchesService,
  ) {}

  findAll(branchId: string, user: User) {
    if (
      user.role !== RoleEnum.ADMIN &&
      !user.branches.some((b) => b.id === branchId)
    ) {
      throw new ForbiddenException();
    }
    return this.rooms.find({ where: { branchId }, order: { name: 'ASC' } });
  }

  async create(branchId: string, dto: CreateRoomDto) {
    await this.branchesService.assertExists(branchId);
    return this.save(this.rooms.create({ ...dto, branchId }));
  }

  async update(branchId: string, id: string, dto: UpdateRoomDto) {
    const room = await this.rooms.findOneBy({ id, branchId });
    if (!room) throw new NotFoundException('Không tìm thấy phòng');
    return this.save(this.rooms.merge(room, dto));
  }

  private async save(room: Room) {
    try {
      return await this.rooms.save(room);
    } catch (error) {
      if ((error as { code?: string }).code === '23505') {
        throw new ConflictException('Tên phòng đã tồn tại ở cơ sở này');
      }
      throw error;
    }
  }

  async assertInBranch(id: string, branchId: string) {
    if (!(await this.rooms.existsBy({ id, branchId, isActive: true }))) {
      throw new BadRequestException(
        'Phòng không thuộc cơ sở này hoặc đã ngừng dùng',
      );
    }
  }
}
