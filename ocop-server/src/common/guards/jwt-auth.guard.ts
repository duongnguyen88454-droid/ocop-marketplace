import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { TokenService } from '../../modules/auth/services/token.service.js';
import { UsersQueryRepository } from '../../modules/users/repositories/users-query.repository.js';
import type { RequestWithUser } from '../decorators/current-user.decorator.js';
import { AccountStatus } from '../enums/index.js';

@Injectable()
// Cái này là dùng để kiểm tra xem có access token 
// hay không hoặc access token đã hết hạn chưa
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly tokenService: TokenService,
    private readonly usersQueryRepository: UsersQueryRepository,
  ) { }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const token = this.extractBearerToken(request);

    if (!token) {
      throw new UnauthorizedException({
        code: 'ACCESS_TOKEN_INVALID',
        message: 'Thiếu hoặc sai token: đăng nhập lại',
      });
    }

    const payload = await this.tokenService.verifyAccessTokenJwt(token);
    const user = await this.usersQueryRepository.findByActiveSession(payload.sub, token);

    if (!user) {
      throw new UnauthorizedException({
        code: 'ACCESS_TOKEN_INVALID',
        message: 'Thiếu hoặc sai token vui lòng đăng nhập lại',
      });
    }

    if (user.accountStatus === AccountStatus.INACTIVE) {
      throw new ForbiddenException({
        code: 'ACCOUNT_INACTIVE',
        message: 'Tài khoản chưa được kích hoạt hoặc đang chờ xét duyệt',
      });
    }

    if (user.accountStatus !== AccountStatus.ACTIVE) {
      throw new ForbiddenException({
        code: 'ACCOUNT_SUSPENDED',
        message: 'Tài khoản đã bị khóa',
      });
    }

    request.user = user;
    return true;
  }

  private extractBearerToken(request: RequestWithUser): string | null {
    const authHeader = request.headers.authorization; // dùng để lấy cấu trúc deax liệu authorization trong header
    if (!authHeader || typeof authHeader !== 'string') {
      return null;
    }
    // dùng để lấy token có cấu trúc Bearer eyJhbGciOiJIUzI1NiIs...
    // token là phần  eyJhbGciOiJIUzI1NiIs...
    const [type, token] = authHeader.split(' ');
    if (type !== 'Bearer' || !token) {
      return null;
    }
    return token;
  }
}

