import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { Role } from '../../common/enums/index.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import type { User } from '../users/entities/user.entity.js';
import { CancelEmailCampaignDto } from './dto/cancel-email-campaign.dto.js';
import { CreateEmailCampaignDto } from './dto/create-email-campaign.dto.js';
import { LaunchEmailCampaignDto } from './dto/launch-email-campaign.dto.js';
import { ListAdminEmailCampaignsQueryDto } from './dto/list-admin-email-campaigns.query.dto.js';
import { ListEmailCampaignRecipientsQueryDto } from './dto/list-email-campaign-recipients.query.dto.js';
import { SendTestEmailCampaignDto } from './dto/send-test-email-campaign.dto.js';
import { UpdateEmailCampaignDto } from './dto/update-email-campaign.dto.js';
import type {
  AdminEmailCampaignItem,
  AdminEmailCampaignListResult,
  DeletedEmailCampaignResult,
  EmailCampaignRecipientsResult,
  SendTestEmailResult,
} from './interfaces/email-campaign.interface.js';
import { CancelEmailCampaignUseCase } from './use-cases/cancel-email-campaign.use-case.js';
import { CreateEmailCampaignUseCase } from './use-cases/create-email-campaign.use-case.js';
import { DeleteEmailCampaignUseCase } from './use-cases/delete-email-campaign.use-case.js';
import { GetAdminEmailCampaignDetailUseCase } from './use-cases/get-admin-email-campaign-detail.use-case.js';
import { LaunchEmailCampaignUseCase } from './use-cases/launch-email-campaign.use-case.js';
import { ListAdminEmailCampaignsUseCase } from './use-cases/list-admin-email-campaigns.use-case.js';
import { ListEmailCampaignRecipientsUseCase } from './use-cases/list-email-campaign-recipients.use-case.js';
import { SendTestEmailCampaignUseCase } from './use-cases/send-test-email-campaign.use-case.js';
import { UpdateEmailCampaignUseCase } from './use-cases/update-email-campaign.use-case.js';

/**
 * Controller quản trị Chiến dịch Email giới thiệu đặc sản theo mùa dành cho `ADMIN` (`/api/v1/admin/email-campaigns`).
 * Bảo vệ bởi: `JwtAuthGuard` -> `RolesGuard(ADMIN)`.
 * Hỗ trợ tạo/sửa/xóa bản nháp, gắn kết Bộ sưu tập mùa vụ, gửi email thử, phát hành (gửi ngay / hẹn giờ động) và xem log từng Buyer.
 */
@Controller('admin/email-campaigns')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AdminEmailCampaignsController {
  constructor(
    private readonly listUseCase: ListAdminEmailCampaignsUseCase,
    private readonly getDetailUseCase: GetAdminEmailCampaignDetailUseCase,
    private readonly createUseCase: CreateEmailCampaignUseCase,
    private readonly updateUseCase: UpdateEmailCampaignUseCase,
    private readonly deleteUseCase: DeleteEmailCampaignUseCase,
    private readonly sendTestUseCase: SendTestEmailCampaignUseCase,
    private readonly launchUseCase: LaunchEmailCampaignUseCase,
    private readonly cancelUseCase: CancelEmailCampaignUseCase,
    private readonly listRecipientsUseCase: ListEmailCampaignRecipientsUseCase,
  ) {}

  // GET /api/v1/admin/email-campaigns (danh sách phân trang chiến dịch email kèm thống kê trạng thái)
  @Get()
  list(
    @Query() query: ListAdminEmailCampaignsQueryDto,
  ): Promise<AdminEmailCampaignListResult> {
    return this.listUseCase.execute(query);
  }

  // GET /api/v1/admin/email-campaigns/:campaignId (chi tiết 1 chiến dịch kèm tóm tắt Bộ sưu tập mùa vụ)
  @Get(':campaignId')
  getDetail(
    @Param('campaignId', new ParseUUIDPipe()) campaignId: string,
  ): Promise<AdminEmailCampaignItem> {
    return this.getDetailUseCase.execute(campaignId);
  }

  // POST /api/v1/admin/email-campaigns (tạo mới chiến dịch email ở trạng thái Nháp DRAFT; mã 201)
  @Post()
  create(
    @CurrentUser() admin: User,
    @Body() dto: CreateEmailCampaignDto,
  ): Promise<AdminEmailCampaignItem> {
    return this.createUseCase.execute(admin.id, dto);
  }

  // PATCH /api/v1/admin/email-campaigns/:campaignId (cập nhật chiến dịch ở trạng thái DRAFT hoặc SCHEDULED)
  @Patch(':campaignId')
  update(
    @Param('campaignId', new ParseUUIDPipe()) campaignId: string,
    @Body() dto: UpdateEmailCampaignDto,
  ): Promise<AdminEmailCampaignItem> {
    return this.updateUseCase.execute(campaignId, dto);
  }

  // DELETE /api/v1/admin/email-campaigns/:campaignId (xóa cứng chiến dịch đang ở trạng thái Nháp DRAFT)
  @Delete(':campaignId')
  remove(
    @Param('campaignId', new ParseUUIDPipe()) campaignId: string,
  ): Promise<DeletedEmailCampaignResult> {
    return this.deleteUseCase.execute(campaignId);
  }

  // POST /api/v1/admin/email-campaigns/:campaignId/send-test (gửi 1 email thử [TEST] tới địa chỉ nhập tay; mã 200)
  @Post(':campaignId/send-test')
  @HttpCode(HttpStatus.OK)
  sendTest(
    @CurrentUser() admin: User,
    @Param('campaignId', new ParseUUIDPipe()) campaignId: string,
    @Body() dto: SendTestEmailCampaignDto,
  ): Promise<SendTestEmailResult> {
    return this.sendTestUseCase.execute(campaignId, dto, admin.fullName);
  }

  // POST /api/v1/admin/email-campaigns/:campaignId/launch (phát hành: gửi ngay SENDING hoặc hẹn giờ SCHEDULED; mã 200)
  @Post(':campaignId/launch')
  @HttpCode(HttpStatus.OK)
  launch(
    @Param('campaignId', new ParseUUIDPipe()) campaignId: string,
    @Body() dto: LaunchEmailCampaignDto,
  ): Promise<AdminEmailCampaignItem> {
    return this.launchUseCase.execute(campaignId, dto);
  }

  // POST /api/v1/admin/email-campaigns/:campaignId/cancel (hủy chiến dịch đang ở trạng thái SCHEDULED; mã 200)
  @Post(':campaignId/cancel')
  @HttpCode(HttpStatus.OK)
  cancel(
    @Param('campaignId', new ParseUUIDPipe()) campaignId: string,
    @Body() dto: CancelEmailCampaignDto,
  ): Promise<AdminEmailCampaignItem> {
    return this.cancelUseCase.execute(campaignId, dto);
  }

  // GET /api/v1/admin/email-campaigns/:campaignId/recipients (danh sách phân trang kết quả gửi từng Buyer)
  @Get(':campaignId/recipients')
  listRecipients(
    @Param('campaignId', new ParseUUIDPipe()) campaignId: string,
    @Query() query: ListEmailCampaignRecipientsQueryDto,
  ): Promise<EmailCampaignRecipientsResult> {
    return this.listRecipientsUseCase.execute(campaignId, query);
  }
}

