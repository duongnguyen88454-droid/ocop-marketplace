import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import {
  TRAFFIC_DEVICE_TYPES,
  TRAFFIC_EVENT_TYPES,
  type TrafficDeviceType,
  type TrafficEventType,
} from '../interfaces/analytics-event.interface.js';

export class TrafficEventItemDto {
  @IsOptional()
  @IsDateString()
  occurredAt?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  visitorId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  sessionId: string;

  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsIn(TRAFFIC_EVENT_TYPES)
  eventType: TrafficEventType;

  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  path: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  referrer?: string;

  @IsOptional()
  @IsUUID()
  productId?: string;

  @IsOptional()
  @IsUUID()
  coopId?: string;

  @IsOptional()
  @IsUUID()
  orderId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  provinceCode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  utmSource?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  utmMedium?: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  utmCampaign?: string;

  @IsIn(TRAFFIC_DEVICE_TYPES)
  deviceType: TrafficDeviceType;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}

/**
 * DTO nhận batch sự kiện traffic từ Frontend (tối đa 50 sự kiện/request để chống spam).
 */
export class IngestTrafficEventsDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => TrafficEventItemDto)
  events: TrafficEventItemDto[];
}

