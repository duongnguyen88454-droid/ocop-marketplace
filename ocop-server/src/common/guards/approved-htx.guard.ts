import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { CooperativesQueryRepository } from '../../modules/cooperatives/repositories/cooperatives-query.repository.js';
import type { RequestWithUser } from '../decorators/current-user.decorator.js';
import { ApprovalStatus, Role } from '../enums/index.js';

/**
 * Guard chặn các tài khoản HTX chưa được Admin phê duyệt (`PENDING` hoặc `REJECTED`)
 * truy cập vào các API nghiệp vụ bán hàng (đăng sản phẩm, nộp chứng nhận OCOP, xử lý đơn...).
 * Lưu ý: Phải đặt SAU `JwtAuthGuard` và `RolesGuard`.
 */
@Injectable()
export class ApprovedHtxGuard implements CanActivate {
  constructor(
    private readonly cooperativesQueryRepository: CooperativesQueryRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const user = request.user;

    if (!user || user.role !== Role.HTX) {
      return true;
    }

    const cooperative = await this.cooperativesQueryRepository.findByUserId(
      user.id,
    );
    if (!cooperative) {
      throw new ForbiddenException({
        code: 'COOPERATIVE_NOT_FOUND',
        message: 'Không tìm thấy hồ sơ hợp tác xã của tài khoản này',
      });
    }

    if (cooperative.approvalStatus === ApprovalStatus.PENDING) {
      throw new ForbiddenException({
        code: 'COOPERATIVE_PENDING_APPROVAL',
        message: 'Hồ sơ hợp tác xã đang chờ quản trị viên phê duyệt',
      });
    }

    if (cooperative.approvalStatus === ApprovalStatus.REJECTED) {
      throw new ForbiddenException({
        code: 'COOPERATIVE_REJECTED',
        message:
          'Hồ sơ hợp tác xã đã bị từ chối; vui lòng chỉnh sửa và nộp lại hồ sơ',
      });
    }

    // Gắn bản ghi HTX đã xác thực vào `request` để Controller/Use-case tái sử dụng, không cần query DB lần 2
    request.cooperative = cooperative;
    return true;
  }
}

