import { GuardianInputCommand } from './guardian-input.interface.js';

export class CreateStudentCommand {
  code?: string;
  branchId: string;
  fullName: string;
  birthDate?: string;
  guardians?: GuardianInputCommand[];
}
