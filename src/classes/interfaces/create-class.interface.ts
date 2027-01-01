export class CreateClassCommand {
  branchId: string;
  teacherId?: string | null;
  name: string;
  subject: string;
  feePerSession: number;
  maxStudents: number;
}
