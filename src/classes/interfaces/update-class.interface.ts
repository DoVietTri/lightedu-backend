import { PartialType } from '@nestjs/mapped-types';
import { CreateClassCommand } from './create-class.interface.js';

export class UpdateClassCommand extends PartialType(CreateClassCommand) {
  isActive?: boolean;
}
