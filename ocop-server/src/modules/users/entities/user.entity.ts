import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { AccountStatus, Role } from '../../../common/enums/index.js';
import { AuthToken } from '../../auth/entities/auth-token.entity.js';
import { BuyerBusiness } from './buyer-business.entity.js';
import { Cooperative } from './cooperative.entity.js';

/** Lưu tài khoản và thông tin đặt lại mật khẩu dùng nội bộ cho /api/v1/auth. */
@Entity('users')
@Check(
  'chk_users_password_reset',
  '(reset_otp_hash IS NULL) = (reset_otp_expires_at IS NULL) AND ' +
    '(reset_token_hash IS NULL) = (reset_token_expires_at IS NULL) AND ' +
    '(reset_otp_hash IS NULL OR reset_token_hash IS NULL)',
)
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ name: 'password_hash', type: 'varchar', length: 255 })
  passwordHash: string;

  // Chỉ truy vấn thông tin khôi phục khi xác thực OTP hoặc đặt lại mật khẩu.
  @Column({
    name: 'reset_otp_hash',
    type: 'varchar',
    length: 64,
    nullable: true,
    select: false,
  })
  resetOtpHash?: string | null;

  @Column({
    name: 'reset_otp_expires_at',
    type: 'timestamptz',
    nullable: true,
    select: false,
  })
  resetOtpExpiresAt?: Date | null;

  @Index('uq_users_reset_token_hash', {
    unique: true,
    where: 'reset_token_hash IS NOT NULL',
  })
  @Column({
    name: 'reset_token_hash',
    type: 'varchar',
    length: 64,
    nullable: true,
    select: false,
  })
  resetTokenHash?: string | null;

  @Column({
    name: 'reset_token_expires_at',
    type: 'timestamptz',
    nullable: true,
    select: false,
  })
  resetTokenExpiresAt?: Date | null;

  @Column({ name: 'full_name', type: 'varchar', length: 255 })
  fullName: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string | null;

  @Column({
    name: 'account_status',
    type: 'enum',
    enum: AccountStatus,
    default: AccountStatus.ACTIVE,
  })
  accountStatus: AccountStatus;

  @Column({
    type: 'enum',
    enum: Role,
    default: Role.BUYER,
  })
  role: Role;

  // Cờ đồng ý nhận email chiến dịch đặc sản theo mùa (áp dụng cho Buyer)
  @Column({
    name: 'marketing_email_opt_in',
    type: 'boolean',
    default: true,
  })
  marketingEmailOptIn: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @OneToOne(() => BuyerBusiness, (buyerBusiness) => buyerBusiness.user)
  buyerBusiness?: Relation<BuyerBusiness>;

  @OneToOne(() => Cooperative, (cooperative) => cooperative.user)
  cooperative?: Relation<Cooperative>;

  @OneToMany(() => AuthToken, (authToken) => authToken.user)
  authTokens?: Relation<AuthToken>[];
}
