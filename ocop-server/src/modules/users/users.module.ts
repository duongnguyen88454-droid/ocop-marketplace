import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BuyerBusiness } from './entities/buyer-business.entity.js';
import { Cooperative } from './entities/cooperative.entity.js';
import { User } from './entities/user.entity.js';
import { UsersRepository } from './repositories/users.repository.js';

@Module({
  imports: [TypeOrmModule.forFeature([User, BuyerBusiness, Cooperative])],
  providers: [UsersRepository],
  exports: [TypeOrmModule, UsersRepository],
})
export class UsersModule {}
