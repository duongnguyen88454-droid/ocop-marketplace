import { IsEmail } from 'class-validator';

/**
 * DTO gửi 1 email thử nghiệm (`[TEST]`) tới địa chỉ bất kỳ để kiểm tra hiển thị trước khi phát hành.
 */
export class SendTestEmailCampaignDto {
  @IsEmail()
  toEmail: string;
}

