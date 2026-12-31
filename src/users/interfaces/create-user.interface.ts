import { RoleEnum } from '../entities/user.entity.js';

export class CreateUserCommand {
  phone: string;
  password: string;
  fullName: string;
  role: RoleEnum;
  branchIds?: string[];
}
