import { Injectable } from '@nestjs/common';
import { GmailService } from '../../../common/mail/gmail.service.js';
import type {
  MailMessageInput,
  MailSendResult,
} from '../interfaces/email-campaign.interface.js';

/** Gửi thư thử nghiệm và thư theo lịch của chiến dịch qua Gmail API. */
@Injectable()
export class CampaignMailService {
  constructor(private readonly gmail: GmailService) {}

  sendMail(input: MailMessageInput): Promise<MailSendResult> {
    return this.gmail.send(input);
  }
}
