import { AttendanceStatus } from '../entities/attendance.entity.js';

export class AttendanceRecordCommand {
  enrollmentId: string;
  status: AttendanceStatus;
  note?: string;
}
