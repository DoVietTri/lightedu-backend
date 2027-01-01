import { Injectable } from '@nestjs/common';
import { EntityManager } from 'typeorm';
import { Guardian } from './entities/guardian.entity.js';

@Injectable()
export class GuardiansService {
  // anh chị em dùng chung một phụ huynh, nhận diện theo số điện thoại
  async findOrCreate(
    data: { fullName: string; phone: string },
    manager: EntityManager,
  ) {
    await manager
      .createQueryBuilder()
      .insert()
      .into(Guardian)
      .values({ fullName: data.fullName, phone: data.phone })
      .orIgnore()
      .execute();
    return manager.findOneByOrFail(Guardian, { phone: data.phone });
  }
}
