import { PartialType } from '@nestjs/mapped-types';
import { CreateStudentCommand } from './create-student.interface.js';

export class UpdateStudentCommand extends PartialType(CreateStudentCommand) {
  isActive?: boolean;
}
