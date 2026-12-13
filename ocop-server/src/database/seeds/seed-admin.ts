import { NestFactory } from '@nestjs/core';
import bcrypt from 'bcryptjs';
import { DataSource } from 'typeorm';
import { AppModule } from '../../app.module.js';
import { AccountStatus, Role } from '../../common/enums/index.js';
import { User } from '../../modules/users/entities/user.entity.js';

async function seedAdmin() {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });

  try {
    const dataSource = app.get(DataSource);
    const userRepo = dataSource.getRepository(User);

    const email = process.env.ADMIN_EMAIL ?? 'admin@ocop.vn';
    const password = process.env.ADMIN_PASSWORD ?? 'Admin@123';
    const fullName = process.env.ADMIN_FULL_NAME ?? 'System Admin';

    const existing = await userRepo.findOne({ where: { email } });
    if (existing) {
      console.log(`Admin account already exists: ${existing.email} (id: ${existing.id})`);
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const admin = userRepo.create({
      email,
      passwordHash,
      fullName,
      phone: null,
      role: Role.ADMIN,
      accountStatus: AccountStatus.ACTIVE,
    });

    const saved = await userRepo.save(admin);
    console.log(`Created ADMIN account: ${saved.email} (id: ${saved.id})`);
  } finally {
    await app.close();
  }
}

await seedAdmin();

