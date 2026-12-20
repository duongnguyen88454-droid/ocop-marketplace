import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AccountStatus, Role } from '../../../common/enums/index.js';
import type { UpdateUserStatusDto } from '../dto/update-user-status.dto.js';
import type { UpdateUserStatusResponse } from '../interfaces/admin-user.interface.js';
import { UsersCommandRepository } from '../repositories/users-command.repository.js';
import { UsersQueryRepository } from '../repositories/users-query.repository.js';

/**
 * Use Case: Khóa (`SUSPENDED`) hoặc mở khóa (`ACTIVE`) tài khoản người dùng (`PATCH /api/v1/admin/users/:userId/status`).
 *
 * Luồng kiểm tra nghiệp vụ theo đúng thứ tự ưu tiên:
 * 1. Chặn Admin tự khóa / tự đổi trạng thái chính mình -> 400 Bad Request.
 * 2. Kiểm tra user mục tiêu có tồn tại trong DB không -> không có trả 404 Not Found.
 * 3. Chặn tác động lên tài khoản ADMIN khác -> 403 Forbidden.
 * 4. Nếu trạng thái đích trùng với trạng thái hiện tại -> 409 Conflict.
 * 5. Nếu user là HTX đang INACTIVE (chờ duyệt hồ sơ) mà Admin bấm mở ACTIVE trực tiếp -> 409 Conflict
 *    (bắt buộc phải duyệt thông qua `POST /admin/cooperatives/:coopId/approve` để đảm bảo đủ quy trình).
 * 6. Thực thi cập nhật trạng thái (và thu hồi toàn bộ refresh token nếu khóa) trong Transaction.
 */
@Injectable()
export class UpdateUserStatusUseCase {
  constructor(
    private readonly usersQueryRepository: UsersQueryRepository,
    private readonly usersCommandRepository: UsersCommandRepository,
  ) {}

  async execute(
    targetUserId: string,
    dto: UpdateUserStatusDto,
    currentAdminId: string,
  ): Promise<UpdateUserStatusResponse> {
    // Bước 1: Không cho phép tự thay đổi trạng thái của chính mình
    if (targetUserId === currentAdminId) {
      throw new BadRequestException({
        code: 'CANNOT_UPDATE_SELF_STATUS',
        message: 'Không thể tự khóa hoặc thay đổi trạng thái chính mình',
      });
    }

    // Bước 2: Tìm người dùng mục tiêu
    const user = await this.usersQueryRepository.findById(targetUserId);
    if (!user) {
      throw new NotFoundException({
        code: 'USER_NOT_FOUND',
        message: 'Không tìm thấy người dùng',
      });
    }

    // Bước 3: Bảo vệ các tài khoản ADMIN khác
    if (user.role === Role.ADMIN) {
      throw new ForbiddenException({
        code: 'FORBIDDEN_ADMIN_STATUS_CHANGE',
        message: 'Không thể khóa hoặc thay đổi trạng thái tài khoản ADMIN khác',
      });
    }

    // Bước 4: Tránh cập nhật dư thừa khi đã ở đúng trạng thái
    if (user.accountStatus === dto.status) {
      throw new ConflictException({
        code: 'USER_STATUS_UNCHANGED',
        message: 'Tài khoản đã ở trạng thái này',
      });
    }

    // Bước 5: HTX chưa được duyệt (INACTIVE) phải đi qua luồng duyệt hồ sơ HTX
    if (
      user.role === Role.HTX &&
      user.accountStatus === AccountStatus.INACTIVE &&
      dto.status === AccountStatus.ACTIVE
    ) {
      throw new ConflictException({
        code: 'HTX_NOT_APPROVED',
        message:
          'Không thể bật ACTIVE trực tiếp cho HTX đang INACTIVE; vui lòng duyệt qua hồ sơ HTX',
      });
    }

    // Bước 6: Lưu trạng thái mới & thu hồi token nếu là SUSPENDED
    const updated =
      await this.usersCommandRepository.updateStatusAndRevokeTokens(
      user.id,
      dto.status,
    );

    return {
      id: updated.id,
      accountStatus: updated.accountStatus as
        | AccountStatus.ACTIVE
        | AccountStatus.SUSPENDED,
    };
  }
}

