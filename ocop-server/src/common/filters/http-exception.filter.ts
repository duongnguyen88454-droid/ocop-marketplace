import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';

const DEFAULT_ERROR_CODES: Record<number, string> = {
  [HttpStatus.BAD_REQUEST]: 'VALIDATION_ERROR',
  [HttpStatus.UNAUTHORIZED]: 'UNAUTHORIZED',
  [HttpStatus.FORBIDDEN]: 'FORBIDDEN',
  [HttpStatus.NOT_FOUND]: 'NOT_FOUND',
  [HttpStatus.CONFLICT]: 'CONFLICT',
  [HttpStatus.TOO_MANY_REQUESTS]: 'TOO_MANY_REQUESTS',
  [HttpStatus.INTERNAL_SERVER_ERROR]: 'INTERNAL_SERVER_ERROR',
};

//Nơi này dùng để chuẩn hóa response lỗi từ be lên fe

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    let code = DEFAULT_ERROR_CODES[status] ?? 'HTTP_ERROR';
    let message = exception.message;

    if (typeof exceptionResponse === 'string') {
      message = exceptionResponse;
    } else if (
      typeof exceptionResponse === 'object' &&
      exceptionResponse !== null
    ) {
      const body = exceptionResponse as Record<string, unknown>;
      if (typeof body.code === 'string') {
        code = body.code;
      }
      if (Array.isArray(body.message)) {
        message = body.message.join('; ');
      } else if (typeof body.message === 'string') {
        message = body.message;
      }
    }
    //Chuẩn hóa lại respone trước khi gửi lên fe
    response.status(status).json({
      code,
      message,
    });
  }
}

// ConflictException: Email đã tồn tại
//     at AuthService.register (auth.service.ts:25:13)
//     at AuthController.register (auth.controller.ts:15:29)
// {
//     response: {
//         message: 'Email đã tồn tại',
//         error: 'Conflict',
//         statusCode: 409
//     },
//     status: 409,
//     options: {},
//     message: 'Email đã tồn tại',
//     name: 'ConflictException'
// }

