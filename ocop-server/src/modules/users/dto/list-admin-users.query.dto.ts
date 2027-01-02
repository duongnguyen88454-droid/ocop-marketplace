import { IsEnum, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/index.js';
import { AccountStatus, Role } from '../../../common/enums/index.js';

/**
 * DTO kiểm tra tham số truy vấn cho API `GET /api/v1/admin/users`.
 * Kế thừa `page`, `limit` từ `PaginationQueryDto` để không viết lặp lại.
 *
 * Luồng hoạt động:
 * Client gửi GET /admin/users?keyword=...&role=BUYER&status=ACTIVE&page=1&limit=10
 * -> ValidationPipe tự động ép kiểu và kiểm tra các decorator bên dưới
 * -> Nếu sai (vd: role=ADMIN hoặc limit=500), trả 400 Bad Request theo HttpExceptionFilter.
 */
export class ListAdminUsersQueryDto extends PaginationQueryDto {
  // Từ khóa tìm theo email, họ tên, SĐT, tên HTX, tên hộ kinh doanh hoặc MST
  @IsOptional()
  @IsString()
  @MaxLength(255)
  keyword?: string;

  // Chỉ cho phép lọc BUYER hoặc HTX (mặc định loại trừ ADMIN)
  @IsOptional()
  @IsIn([Role.BUYER, Role.HTX], {
    message: 'role chỉ chấp nhận BUYER hoặc HTX',
  })
  role?: Role.BUYER | Role.HTX;

  // Lọc theo trạng thái tài khoản: ACTIVE | INACTIVE | SUSPENDED
  @IsOptional()
  @IsEnum(AccountStatus, {
    message: 'status chỉ chấp nhận ACTIVE, INACTIVE hoặc SUSPENDED',
  })
  status?: AccountStatus;
}

