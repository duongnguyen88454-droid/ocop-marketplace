import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from 'typeorm';
import { ApprovalStatus } from '../../../common/enums/index.js';
import { Product } from '../../products/entities/product.entity.js';
import { User } from './user.entity.js';

@Entity('cooperatives')
export class Cooperative {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid', unique: true })
  userId: string;

  @Column({ name: 'cooperative_name', type: 'varchar', length: 255 })
  cooperativeName: string;

  @Column({ name: 'province_code', type: 'varchar', length: 20 })
  provinceCode: string;

  @Column({ type: 'text' })
  address: string;

  @Column({ name: 'dest_lat', type: 'double precision', nullable: true })
  destLat: number | null;

  @Column({ name: 'dest_lng', type: 'double precision', nullable: true })
  destLng: number | null;

  @Column({ name: 'business_license_url', type: 'text', nullable: true })
  businessLicenseUrl: string | null;

  @Column({
    name: 'approval_status',
    type: 'enum',
    enum: ApprovalStatus,
    default: ApprovalStatus.PENDING,
  })
  approvalStatus: ApprovalStatus;

  @Column({ name: 'reject_reason', type: 'text', nullable: true })
  rejectReason: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @OneToOne(() => User, (user) => user.cooperative, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: Relation<User>;

  @OneToMany(() => Product, (product) => product.cooperative)
  products?: Relation<Product>[];
}
