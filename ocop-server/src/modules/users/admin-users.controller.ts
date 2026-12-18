import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import type { PaginatedResult } from '../../common/dto/index.js';
import { Role } from '../../common/enums/index.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { ListAdminUsersQueryDto } from './dto/list-admin-users.query.dto.js';
import { UpdateUserStatusDto } from './dto/update-user-status.dto.js';
import type { User } from './entities/user.entity.js';
import type {
  AdminUserSummary,
  UpdateUserStatusResponse,
} from './interfaces/admin-user.interface.js';
import { ListAdminUsersUseCase } from './use-cases/list-admin-users.use-case.js';
import { UpdateUserStatusUseCase } from './use-cases/update-user-status.use-case.js';

/**
 * Controller quản trị người dùng dành riêng cho `ADMIN`.
 * Prefix toàn cục là `/api/v1` (cấu hình trong `main.ts`) => route thực tế: `/api/v1/admin/users`.
 *
 * Luồng bảo vệ request (chạy từ trên xuống dưới):
 * 1. `JwtAuthGuard`: kiểm tra Bearer Access Token và xác nhận tài khoản Admin đang `ACTIVE`.
 * 2. `RolesGuard` + `@Roles(Role.ADMIN)`: kiểm tra `user.role === 'ADMIN'`, sai trả 403 Forbidden.
 * 3. `ValidationPipe` / `ParseUUIDPipe`: kiểm tra kiểu UUID ở `:userId` và validate DTO đầu vào.
 * 4. Gọi Use Case tương ứng xử lý nghiệp vụ và trả JSON.
 */
@Controller('admin/users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminUsersController {
  constructor(
    private readonly listAdminUsersUseCase: ListAdminUsersUseCase,
    private readonly updateUserStatusUseCase: UpdateUserStatusUseCase,
  ) { }

  // GET /api/v1/admin/users?keyword=...&role=...&status=...&page=1&limit=10
  @Get()
  listUsers(
    @Query() query: ListAdminUsersQueryDto,
  ): Promise<PaginatedResult<AdminUserSummary>> {
    return this.listAdminUsersUseCase.execute(query);
  }

  // PATCH /api/v1/admin/users/:userId/status  (Body: { "status": "SUSPENDED" | "ACTIVE" })
  @Patch(':userId/status')
  updateUserStatus(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Body() dto: UpdateUserStatusDto,
    @CurrentUser() currentAdmin: User,
  ): Promise<UpdateUserStatusResponse> {
    return this.updateUserStatusUseCase.execute(userId, dto, currentAdmin.id);
  }
}

