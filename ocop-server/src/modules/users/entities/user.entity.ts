import {
  Column,
  CreateDateColumn,
  Entity,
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

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ name: 'password_hash', type: 'varchar', length: 255 })
  passwordHash: string;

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
