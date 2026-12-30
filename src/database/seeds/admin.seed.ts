import 'reflect-metadata';
import * as bcrypt from 'bcryptjs';
import { DataSource } from 'typeorm';
import { Role, User } from '../../users/entities/user.entity.js';
import { Branch } from '../../branches/entities/branch.entity.js';

async function seed() {
  const {
    DB_HOST,
    DB_PORT,
    DB_USERNAME,
    DB_PASSWORD,
    DB_NAME,
    ADMIN_PHONE,
    ADMIN_PASSWORD,
  } = process.env;
  if (!ADMIN_PHONE || !ADMIN_PASSWORD) {
    throw new Error('Thiếu ADMIN_PHONE hoặc ADMIN_PASSWORD');
  }

  const dataSource = new DataSource({
    type: 'postgres',
    host: DB_HOST,
    port: Number(DB_PORT),
    username: DB_USERNAME,
    password: DB_PASSWORD,
    database: DB_NAME,
    entities: [User, Branch],
  });
  await dataSource.initialize();

  try {
    const users = dataSource.getRepository(User);
    if (await users.existsBy({ role: Role.ADMIN })) {
      console.log('Đã có admin, bỏ qua.');
      return;
    }
    await users.save({
      phone: ADMIN_PHONE,
      fullName: 'Quản trị viên',
      role: Role.ADMIN,
      passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 10),
    });
    console.log('Đã tạo tài khoản admin.');
  } finally {
    await dataSource.destroy();
  }
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
