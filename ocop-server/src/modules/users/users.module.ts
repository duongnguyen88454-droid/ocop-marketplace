import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { AdminUsersController } from './admin-users.controller.js';
import { BuyerBusiness } from './entities/buyer-business.entity.js';
import { Cooperative } from './entities/cooperative.entity.js';
import { User } from './entities/user.entity.js';
import { UsersRepository } from './repositories/users.repository.js';
import { ListAdminUsersUseCase } from './use-cases/list-admin-users.use-case.js';
import { UpdateUserStatusUseCase } from './use-cases/update-user-status.use-case.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, BuyerBusiness, Cooperative]),
    // Dùng forwardRef vì AuthModule cũng import UsersModule (lấy UsersRepository),
    // còn AdminUsersController trong UsersModule cần JwtAuthGuard/TokenService từ AuthModule.
    forwardRef(() => AuthModule),
  ],
  controllers: [AdminUsersController],
  providers: [UsersRepository, ListAdminUsersUseCase, UpdateUserStatusUseCase],
  exports: [TypeOrmModule, UsersRepository],
})
export class UsersModule { }
