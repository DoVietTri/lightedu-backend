import { RoleEnum } from '../entities/user.entity.js';

export class ListUsersCommand {
  search?: string;
  role?: RoleEnum;
  branchId?: string;
  isActive?: 'true' | 'false';
  page: number;
  limit: number;
}
