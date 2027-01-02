import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Cooperative } from '../../modules/users/entities/cooperative.entity.js';
import type { RequestWithUser } from './current-user.decorator.js';

/**
 * Parameter Decorator lấy thông tin `Cooperative` đã được `ApprovedHtxGuard` xác thực và gắn vào `request.cooperative`
 * (tránh truy vấn lặp lại bảng `cooperatives` bên trong các use-case HTX).
 */
export const CurrentCooperative = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): Cooperative | undefined => {
    const request = ctx.switchToHttp().getRequest<RequestWithUser>();
    return request.cooperative;
  },
);

