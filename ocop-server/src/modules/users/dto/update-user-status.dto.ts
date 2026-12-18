import { IsIn } from 'class-validator';
import { AccountStatus } from '../../../common/enums/index.js';

/**
 * DTO kiểm tra body cho API `PATCH /api/v1/admin/users/:userId/status`.
 * Theo đặc tả OpenAPI, Admin chỉ được gửi trạng thái đích là ACTIVE (mở khóa)
 * hoặc SUSPENDED (cấm/khóa tài khoản), không được gửi INACTIVE.
 */
export class UpdateUserStatusDto {
  @IsIn([AccountStatus.ACTIVE, AccountStatus.SUSPENDED], {
    message: 'status chỉ chấp nhận ACTIVE hoặc SUSPENDED',
  })
  status: AccountStatus.ACTIVE | AccountStatus.SUSPENDED;
}

