import { PartialType } from '@nestjs/mapped-types';
import { CreateBranchCommand } from './create-branch.interface.js';

export class UpdateBranchCommand extends PartialType(CreateBranchCommand) {
  isActive?: boolean;
}
