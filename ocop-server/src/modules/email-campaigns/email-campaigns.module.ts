import { MailModule } from '../../common/mail/mail.module.js';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { CollectionProduct } from '../collections/entities/collection-product.entity.js';
import { Collection } from '../collections/entities/collection.entity.js';
import { UsersModule } from '../users/users.module.js';
import { AdminEmailCampaignsController } from './admin-email-campaigns.controller.js';
import { EmailCampaignRecipient } from './entities/email-campaign-recipient.entity.js';
import { EmailCampaign } from './entities/email-campaign.entity.js';
import { EmailCampaignSchedulerService } from './jobs/email-campaign-scheduler.service.js';
import { EmailCampaignsCommandRepository } from './repositories/email-campaigns-command.repository.js';
import { EmailCampaignsQueryRepository } from './repositories/email-campaigns-query.repository.js';
import { CampaignMailService } from './services/campaign-mail.service.js';
import { CancelEmailCampaignUseCase } from './use-cases/cancel-email-campaign.use-case.js';
import { CreateEmailCampaignUseCase } from './use-cases/create-email-campaign.use-case.js';
import { DeleteEmailCampaignUseCase } from './use-cases/delete-email-campaign.use-case.js';
import { GetAdminEmailCampaignDetailUseCase } from './use-cases/get-admin-email-campaign-detail.use-case.js';
import { LaunchEmailCampaignUseCase } from './use-cases/launch-email-campaign.use-case.js';
import { ListAdminEmailCampaignsUseCase } from './use-cases/list-admin-email-campaigns.use-case.js';
import { ListEmailCampaignRecipientsUseCase } from './use-cases/list-email-campaign-recipients.use-case.js';
import { SendTestEmailCampaignUseCase } from './use-cases/send-test-email-campaign.use-case.js';
import { UpdateEmailCampaignUseCase } from './use-cases/update-email-campaign.use-case.js';

@Module({
  imports: [
    MailModule,
    TypeOrmModule.forFeature([
      EmailCampaign,
      EmailCampaignRecipient,
      Collection,
      CollectionProduct,
    ]),
    AuthModule,
    UsersModule,
  ],
  controllers: [AdminEmailCampaignsController],
  providers: [
    EmailCampaignsQueryRepository,
    EmailCampaignsCommandRepository,
    CampaignMailService,
    EmailCampaignSchedulerService,
    ListAdminEmailCampaignsUseCase,
    GetAdminEmailCampaignDetailUseCase,
    CreateEmailCampaignUseCase,
    UpdateEmailCampaignUseCase,
    DeleteEmailCampaignUseCase,
    SendTestEmailCampaignUseCase,
    LaunchEmailCampaignUseCase,
    CancelEmailCampaignUseCase,
    ListEmailCampaignRecipientsUseCase,
  ],
})
export class EmailCampaignsModule {}

