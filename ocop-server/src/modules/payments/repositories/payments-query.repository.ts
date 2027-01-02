import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  PaymentMethod,
  WalletTransactionType,
} from '../../../common/enums/index.js';
import { Order } from '../../orders/entities/order.entity.js';
import { Cooperative } from '../../users/entities/cooperative.entity.js';
import type { ListAdminRefundsQueryDto } from '../dto/list-admin-refunds.query.dto.js';
import type { ListWalletTransactionsQueryDto } from '../dto/list-wallet-transactions.query.dto.js';
import { Payment } from '../entities/payment.entity.js';
import { Refund } from '../entities/refund.entity.js';
import { WalletTransaction } from '../entities/wallet-transaction.entity.js';
import type { OrderPaymentStatusResponse } from '../interfaces/payment.interface.js';
import type { RefundResponse } from '../interfaces/refund.interface.js';
import type {
  HtxWalletSummaryResponse,
  OpenApiTransactionStatus,
  WalletTransactionItemResponse,
} from '../interfaces/wallet.interface.js';
import { mapRefundToResponse } from '../mappers/refund.mapper.js';

function mapEntryTypeToStatus(
  entryType: WalletTransactionType,
): OpenApiTransactionStatus {
  switch (entryType) {
    case WalletTransactionType.ESCROW_CREDIT:
      return 'HELD';
    case WalletTransactionType.ESCROW_REFUND_DEDUCT:
      return 'DEDUCTED';
    case WalletTransactionType.ESCROW_RELEASE:
    case WalletTransactionType.PAYOUT_HOLD:
    case WalletTransactionType.PAYOUT_REVERSAL:
      return 'RELEASED';
  }
}

/**
 * Repository chuyên trách ĐỌC trạng thái phiên thanh toán & dữ liệu ví HTX.
 */
@Injectable()
export class PaymentsQueryRepository {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(Cooperative)
    private readonly coopRepo: Repository<Cooperative>,
    @InjectRepository(WalletTransaction)
    private readonly walletTxRepo: Repository<WalletTransaction>,
    @InjectRepository(Refund)
    private readonly refundRepo: Repository<Refund>,
  ) {}

  async getOrderPaymentStatus(
    buyerId: string,
    orderId: string,
  ): Promise<OrderPaymentStatusResponse> {
    const order = await this.orderRepo.findOne({ where: { id: orderId } });
    if (!order) {
      throw new NotFoundException({
        code: 'ORDER_NOT_FOUND',
        message: 'Không tìm thấy đơn hàng',
      });
    }

    if (order.buyerId !== buyerId) {
      throw new ForbiddenException({
        code: 'ORDER_FORBIDDEN',
        message:
          'Bạn không có quyền xem thông tin thanh toán đơn hàng của người khác',
      });
    }

    const latestPayment = await this.paymentRepo.findOne({
      where: { orderId, method: PaymentMethod.VNPAY },
      order: { createdAt: 'DESC' },
    });

    return {
      orderId: order.id,
      orderCode: order.orderCode,
      paymentStatus: order.paymentStatus,
      paymentExpiresAt: order.paymentExpiresAt ?? null,
      latestPayment: latestPayment
        ? {
            id: latestPayment.id,
            method: latestPayment.method,
            txnRef: latestPayment.txnRef,
            status: latestPayment.status,
            amount: latestPayment.amount,
            paymentUrl: latestPayment.paymentUrl,
            expiresAt: latestPayment.expiresAt,
            paidAt: latestPayment.paidAt,
            createdAt: latestPayment.createdAt,
          }
        : null,
    };
  }

  /**
   * Lấy số dư 2 ví (tạm giữ & khả dụng) kèm thông tin tài khoản ngân hàng pháp nhân HTX.
   */
  async getHtxWalletSummary(coopId: string): Promise<HtxWalletSummaryResponse> {
    const coop = await this.coopRepo.findOne({ where: { id: coopId } });
    if (!coop) {
      throw new NotFoundException({
        code: 'COOPERATIVE_NOT_FOUND',
        message: 'Không tìm thấy hồ sơ hợp tác xã',
      });
    }

    return {
      escrowBalance: Math.round(Number(coop.escrowBalance)),
      availableBalance: Math.round(Number(coop.walletBalance)),
      bankAccount: {
        bankName: coop.bankName ?? null,
        bankAccountNumber: coop.bankAccountNumber ?? null,
        bankAccountHolder: coop.bankAccountHolder ?? null,
        bankBranch: coop.bankBranch ?? null,
      },
    };
  }

  /**
   * Liệt kê lịch sử biến động ví của HTX (hỗ trợ lọc `bucket`, `entryType` và phân trang).
   */
  async listHtxWalletTransactions(
    coopId: string,
    query: ListWalletTransactionsQueryDto,
  ): Promise<{ items: WalletTransactionItemResponse[]; total: number }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const qb = this.walletTxRepo
      .createQueryBuilder('tx')
      .where('tx.coopId = :coopId', { coopId });

    if (query.bucket) {
      qb.andWhere('tx.bucket = :bucket', { bucket: query.bucket });
    }
    if (query.entryType) {
      qb.andWhere('tx.entryType = :entryType', { entryType: query.entryType });
    }

    // Hai bút toán giải ngân có thể cùng thời điểm, dùng ID để phân trang ổn định.
    qb.orderBy({ 'tx.createdAt': 'DESC', 'tx.id': 'DESC' })
      .skip((page - 1) * limit)
      .take(limit);

    const [rows, total] = await qb.getManyAndCount();
    const items: WalletTransactionItemResponse[] = rows.map((row) => ({
      id: row.id,
      subOrderId: row.subOrderId ?? null,
      payoutBatchId: row.payoutBatchId ?? null,
      bucket: row.bucket,
      entryType: row.entryType,
      amount: Math.round(Number(row.amount)),
      balanceAfter: Math.round(Number(row.balanceAfter)),
      status: mapEntryTypeToStatus(row.entryType),
      note: row.note ?? null,
      createdAt: row.createdAt,
    }));

    return { items, total };
  }

  /**
   * Admin xem hàng đợi phiếu hoàn tiền (`GET /api/v1/admin/refunds`), lọc theo `status`, `reasonType`, `orderId`.
   */
  async listAdminRefunds(
    query: ListAdminRefundsQueryDto,
  ): Promise<{ items: RefundResponse[]; total: number }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const qb = this.refundRepo
      .createQueryBuilder('refund')
      .leftJoinAndSelect('refund.order', 'order');

    if (query.status) {
      qb.andWhere('refund.status = :status', { status: query.status });
    }
    if (query.reasonType) {
      qb.andWhere('refund.reasonType = :reasonType', {
        reasonType: query.reasonType,
      });
    }
    if (query.orderId) {
      qb.andWhere('refund.orderId = :orderId', { orderId: query.orderId });
    }

    qb.orderBy('refund.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [rows, total] = await qb.getManyAndCount();
    return {
      items: rows.map(mapRefundToResponse),
      total,
    };
  }
}
