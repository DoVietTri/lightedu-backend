import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EnrollmentsService } from '../classes/enrollments.service.js';
import { SessionsService } from '../schedules/sessions.service.js';
import { Attendance } from './entities/attendance.entity.js';
import { User } from '../users/entities/user.entity.js';
import { SaveAttendanceCommand } from './interfaces/save-attendance.interface.js';
import { AttendanceLog } from './entities/attendance-log.entity.js';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectRepository(Attendance) private attendances: Repository<Attendance>,
    private sessionsService: SessionsService,
    private enrollmentsService: EnrollmentsService,
  ) {}

  async getSheet(sessionId: string, user: User) {
    const session = await this.sessionsService.findForAttendance(
      sessionId,
      user,
    );
    const roster = await this.enrollmentsService.findOnDate(
      session.classId,
      session.date,
    );
    const saved = await this.attendances.findBy({ sessionId });
    const byEnrollment = new Map(saved.map((a) => [a.enrollmentId, a]));

    return {
      className: session.class.name,
      date: session.date,
      startTime: session.startTime,
      isCancelled: session.isCancelled,
      students: roster.map((e) => ({
        enrollmentId: e.id,
        code: e.student.code,
        fullName: e.student.fullName,
        phone: e.student.guardians[0]?.guardian.phone ?? null,
        status: byEnrollment.get(e.id)?.status ?? null,
        note: byEnrollment.get(e.id)?.note ?? '',
      })),
    };
  }

  async save(
    sessionId: string,
    { records }: SaveAttendanceCommand,
    user: User,
  ) {
    const session = await this.sessionsService.findForAttendance(
      sessionId,
      user,
    );
    if (session.isCancelled) throw new BadRequestException('Buổi học đã hủy');
    const today = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Asia/Ho_Chi_Minh',
    }).format(new Date());
    if (session.date > today)
      throw new BadRequestException('Chưa đến ngày học');

    const roster = await this.enrollmentsService.findOnDate(
      session.classId,
      session.date,
    );
    const valid = new Set(roster.map((e) => e.id));
    if (records.some((r) => !valid.has(r.enrollmentId))) {
      throw new BadRequestException(
        'Có học viên không thuộc buổi học này, hãy tải lại trang',
      );
    }

    await this.attendances.manager.transaction(async (m) => {
      // tránh hai người lưu cùng một buổi đè lên nhau giữa chừng
      await m.query('SELECT pg_advisory_xact_lock(hashtext($1))', [sessionId]);
      const saved = await m.findBy(Attendance, { sessionId });
      const byEnrollment = new Map(saved.map((a) => [a.enrollmentId, a]));

      for (const record of records) {
        const current = byEnrollment.get(record.enrollmentId);
        const note = record.note?.trim() || null;
        if (current?.status === record.status && current.note === note)
          continue;

        const next = await m.save(Attendance, {
          ...current,
          sessionId,
          enrollmentId: record.enrollmentId,
          status: record.status,
          note,
        });
        if (current?.status !== record.status) {
          await m.insert(AttendanceLog, {
            attendanceId: next.id,
            userId: user.id,
            oldStatus: current?.status ?? null,
            newStatus: record.status,
          });
        }
      }
    });
  }
}
