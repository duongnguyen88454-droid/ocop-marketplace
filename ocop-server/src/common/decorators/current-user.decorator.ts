import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import type { Cooperative } from '../../modules/users/entities/cooperative.entity.js';
import type { User } from '../../modules/users/entities/user.entity.js';

export interface RequestWithUser extends Request {
  user?: User;
  cooperative?: Cooperative;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): User | undefined => {
    const request = ctx.switchToHttp().getRequest<RequestWithUser>();
    return request.user;
  },
);

