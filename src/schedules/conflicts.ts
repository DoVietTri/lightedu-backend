import { ConflictException } from '@nestjs/common';
import { Brackets, EntityManager } from 'typeorm';
import { Session } from './entities/session.entity.js';

type Slot = {
  id?: string;
  classId: string;
  date: string;
  startTime: string;
  endTime: string;
  roomId: string;
  teacherId: string | null;
};

// chặn hai người cùng xếp lịch một lúc; khóa tự nhả khi transaction kết thúc
export const lockSchedule = (m: EntityManager) =>
  m.query(`SELECT pg_advisory_xact_lock(hashtext('schedule'))`);

export async function assertNoConflict(m: EntityManager, slot: Slot) {
  const query = m
    .createQueryBuilder(Session, 's')
    .innerJoin('s.class', 'c')
    .where('s.date = :date AND s.isCancelled = false', { date: slot.date })
    .andWhere('s.startTime < :endTime AND s.endTime > :startTime', {
      startTime: slot.startTime,
      endTime: slot.endTime,
    })
    .andWhere(
      new Brackets((q) => {
        q.where('s.roomId = :roomId', { roomId: slot.roomId }).orWhere(
          's.classId = :classId',
          { classId: slot.classId },
        );
        if (slot.teacherId) {
          q.orWhere('COALESCE(s.substituteId, c.teacherId) = :teacherId', {
            teacherId: slot.teacherId,
          });
        }
      }),
    );
  if (slot.id) query.andWhere('s.id != :id', { id: slot.id });

  if (await query.getExists()) {
    throw new ConflictException(
      `Trùng phòng, giáo viên hoặc lớp vào ngày ${slot.date} lúc ${slot.startTime}`,
    );
  }
}
