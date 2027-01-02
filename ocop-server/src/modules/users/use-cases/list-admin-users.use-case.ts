import { Injectable } from '@nestjs/common';
import type { PaginatedResult } from '../../../common/dto/index.js';
import type { ListAdminUsersQueryDto } from '../dto/list-admin-users.query.dto.js';
import type { AdminUserSummary } from '../interfaces/admin-user.interface.js';
import { toAdminUserSummary } from '../mappers/user.mapper.js';
import { UsersQueryRepository } from '../repositories/users-query.repository.js';

/**
 * Use Case: Lấy danh sách người dùng cho màn hình Admin (`GET /api/v1/admin/users`).
 *
 * Luồng hoạt động:
 * 1. Chuẩn hóa `page` (mặc định 1) và `limit` (mặc định 10).
 * 2. Gọi `UsersRepository.findAdminUsers(...)` để truy vấn có lọc & phân trang từ PostgreSQL.
 * 3. Dùng `toAdminUserSummary` map từng Entity sang object sạch (không lộ `passwordHash`) rồi trả về.
 */
@Injectable()
export class ListAdminUsersUseCase {
  constructor(private readonly usersQueryRepository: UsersQueryRepository) {}

  async execute(
    query: ListAdminUsersQueryDto,
  ): Promise<PaginatedResult<AdminUserSummary>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const { items, total } = await this.usersQueryRepository.findAdminUsers({
      keyword: query.keyword,
      role: query.role,
      status: query.status,
      page,
      limit,
    });

    return {
      items: items.map(toAdminUserSummary),
      page,
      total,
    };
  }
}

