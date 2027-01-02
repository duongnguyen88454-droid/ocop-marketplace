import { settleRefund } from './refund-settlement.repository.js';
import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { DataSource, QueryFailedError } from 'typeorm';
import {
  EscrowStatus,
  OrderPaymentStatus,
  PaymentAttemptStatus,
  PaymentMethod,
  RefundReasonType,
  RefundStatus,
  SubOrderStatus,
  WalletBucket,
  WalletTransactionType,
} from '../../../common/enums/index.js';
import paymentConfig, {
  type PaymentConfig,
} from '../../../config/payment.config.js';
import { Order } from '../../orders/entities/order.entity.js';
import { SubOrder } from '../../orders/entities/sub-order.entity.js';
import { Cooperative } from '../../users/entities/cooperative.entity.js';
import { Payment } from '../entities/payment.entity.js';
import { Refund } from '../entities/refund.entity.js';
import { SplitLedger } from '../entities/split-ledger.entity.js';
import { WalletTransaction } from '../entities/wallet-transaction.entity.js';
import { PaymentGatewayRegistry } from '../gateways/payment-gateway.registry.js';
import type { CompleteRefundDto } from '../dto/complete-refund.dto.js';
import type { UpdateHtxBankAccountDto } from '../dto/update-htx-bank-account.dto.js';
import type {
  CreateOrderPaymentResponse,
  VerifiedPaymentOutcome,
} from '../interfaces/payment.interface.js';
import type { RefundResponse } from '../interfaces/refund.interface.js';
import type { HtxBankAccountView } from '../interfaces/wallet.interface.js';
import { mapRefundToResponse } from '../mappers/refund.mapper.js';

const PLATFORM_COMMISSION_RATE = 0.05;

export interface HandleVerifiedPaymentInput {
  txnRef: string;
  verifiedAmount: number;
  gatewayTxnNo: string;
  rawCallback: Record<string, unknown>;
}

/**
 * Repository chuyên trách GHI dữ liệu thanh toán Pay-First, chia sổ cái `SplitLedger`
 * và ghi nhận `OVERPAYMENT` (thanh toán trùng hoặc tiền về sau khi quá hạn TTL 15 phút).
 *
 * Thứ tự khóa dòng (`FOR UPDATE`) bắt buộc để chống Deadlock:
 * `Payment` -> `Order` -> `SubOrder (id ASC)` -> `Cooperative (coopId ASC)`.
 */
@Injectable()
export class PaymentsCommandRepository {
  private readonly cfg: PaymentConfig;

  constructor(
    private readonly dataSource: DataSource,
    private readonly gatewayRegistry: PaymentGatewayRegistry,
    @Optional()
    @Inject(paymentConfig.KEY)
    config?: PaymentConfig,
  ) {
    this.cfg = config ?? {
      paymentTtlMinutes: 15,
      confirmSlaHours: 24,
      shipAlertHours: 48,
      escrowHoldHours: 48,
      enableDemoTools: false,
      vnpay: {
        tmnCode: 'OCOPTEST',
        hashSecret: 'dev-vnpay-hash-secret',
        paymentUrl: 'https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html',
        returnUrl: 'http://localhost:5173/checkout/vnpay-return',
      },
    };
  }

  /**
   * Tạo phiên VNPay mới cho đơn tổng. Buyer có thể thử lại trong thời hạn thanh toán.
   */
  async createPaymentAttempt(
    buyerId: string,
    orderId: string,
    method: PaymentMethod,
    clientIp?: string,
  ): Promise<CreateOrderPaymentResponse> {
    return this.dataSource.transaction(async (manager) => {
      // Bước 1: Khóa Order kiểm tra chủ sở hữu, trạng thái và TTL 15 phút
      const order = await manager.findOne(Order, {
        where: { id: orderId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!order) {
        throw new NotFoundException({
          code: 'ORDER_NOT_FOUND',
          message: 'Không tìm thấy đơn hàng',
        });
      }
      if (order.buyerId !== buyerId) {
        throw new ForbiddenException({
          code: 'ORDER_FORBIDDEN',
          message: 'Bạn không có quyền thanh toán đơn hàng của tài khoản khác',
        });
      }
      if (
        order.paymentStatus !== OrderPaymentStatus.UNPAID &&
        order.paymentStatus !== OrderPaymentStatus.PENDING
      ) {
        throw new ConflictException({
          code: 'ORDER_PAYMENT_NOT_ALLOWED',
          message: `Đơn hàng đang ở trạng thái ${order.paymentStatus}, không thể tạo giao dịch thanh toán mới`,
        });
      }

      const now = new Date();
      const expiresAt =
        order.paymentExpiresAt ??
        new Date(now.getTime() + this.cfg.paymentTtlMinutes * 60_000);

      if (expiresAt.getTime() <= now.getTime()) {
        throw new ConflictException({
          code: 'PAYMENT_WINDOW_EXPIRED',
          message:
            'Đơn hàng đã quá thời hạn thanh toán 15 phút, vui lòng đặt lại đơn mới',
        });
      }

      const pendingSubOrderCount = await manager.count(SubOrder, {
        where: { orderId: order.id, orderStatus: SubOrderStatus.PENDING },
      });
      if (pendingSubOrderCount === 0) {
        throw new ConflictException({
          code: 'ORDER_PAYMENT_NOT_ALLOWED',
          message: 'Đơn hàng không còn đơn con khả dụng để thanh toán',
        });
      }

      // Bước 2: Sinh `txnRef` duy nhất và khởi tạo bản ghi `payments` ở trạng thái PENDING
      const suffix = randomUUID().replaceAll('-', '').slice(0, 8).toUpperCase();
      const txnRef = `${order.orderCode}-${method}-${suffix}`;
      const amount = Math.round(Number(order.totalAmount));

      const paymentEntity = manager.create(Payment, {
        orderId: order.id,
        method,
        txnRef,
        gatewayTxnNo: null,
        amount,
        status: PaymentAttemptStatus.PENDING,
        paymentUrl: null,
        rawCallback: null,
        expiresAt,
        paidAt: null,
      });
      const savedPayment = await manager.save(Payment, paymentEntity);

      // Bước 3: Gọi Gateway Provider tạo link VNPay Sandbox
      const provider = this.gatewayRegistry.getProvider(method);
      const gatewayResult = await provider.createPayment({
        paymentId: savedPayment.id,
        orderId: order.id,
        orderCode: order.orderCode,
        txnRef,
        amount,
        expiresAt,
        clientIp,
      });

      savedPayment.paymentUrl = gatewayResult.paymentUrl;
      await manager.save(Payment, savedPayment);

      // Đưa đơn tổng sang trạng thái PENDING (đang chờ thanh toán) nếu còn UNPAID
      if (order.paymentStatus === OrderPaymentStatus.UNPAID) {
        order.paymentStatus = OrderPaymentStatus.PENDING;
        if (!order.paymentExpiresAt) {
          order.paymentExpiresAt = expiresAt;
        }
        await manager.save(Order, order);
      }

      return {
        paymentId: savedPayment.id,
        method: savedPayment.method,
        amount: savedPayment.amount,
        paymentUrl: gatewayResult.paymentUrl,
        expiresAt: savedPayment.expiresAt,
      };
    });
  }

  /**
   * Xử lý thanh toán đã xác thực qua VNPay IPN hoặc cron đối soát.
   * - Idempotent: gọi trùng chỉ ghi sổ 1 lần.
   * - Nếu đơn đã `PAID` từ phiên khác hoặc đã quá hạn TTL / bị hủy -> rẽ sang `OVERPAYMENT` + tạo phiếu `refunds`.
   * - Nếu hợp lệ -> `PAID`, set `confirm_deadline_at` (24h), tạo `SplitLedger` (5% chỉ trên tiền hàng),
   *   cộng `cooperatives.escrow_balance` và ghi `wallet_transactions` theo thứ tự khóa `coopId ASC`.
   */
  async handleVerifiedPaymentSuccess(
    input: HandleVerifiedPaymentInput,
  ): Promise<VerifiedPaymentOutcome> {
    return this.dataSource.transaction(async (manager) => {
      // Bước 1: Định vị `orderId` từ `txnRef` trước rồi khóa theo đúng thứ tự chuẩn `Order -> Payment -> SubOrder`
      const paymentMeta = await manager.findOne(Payment, {
        select: { id: true, orderId: true },
        where: { txnRef: input.txnRef, method: PaymentMethod.VNPAY },
      });
      if (!paymentMeta) {
        return { kind: 'NOT_FOUND' };
      }

      const order = await manager.findOne(Order, {
        where: { id: paymentMeta.orderId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!order) {
        return { kind: 'NOT_FOUND' };
      }

      const payment = await manager.findOne(Payment, {
        where: { id: paymentMeta.id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!payment) {
        return { kind: 'NOT_FOUND' };
      }

      const receivedAmount = Math.round(Number(input.verifiedAmount));
      if (receivedAmount !== payment.amount) {
        return {
          kind: 'AMOUNT_MISMATCH',
          expectedAmount: payment.amount,
          receivedAmount,
        };
      }

      // Chống ghi sổ trùng khi webhook/IPN bắn lại nhiều lần
      if (
        payment.status === PaymentAttemptStatus.PAID ||
        payment.status === PaymentAttemptStatus.OVERPAYMENT
      ) {
        return {
          kind: 'ALREADY_CONFIRMED',
          paymentId: payment.id,
          orderId: payment.orderId,
          status: payment.status,
        };
      }

      // Bước 2: Khóa các `SubOrder` theo thứ tự `id ASC`
      const subOrders = await manager
        .createQueryBuilder(SubOrder, 'so')
        .where('so.orderId = :orderId', { orderId: order.id })
        .orderBy('so.id', 'ASC')
        .setLock('pessimistic_write')
        .getMany();

      const now = new Date();
      const isOrderExpired =
        Boolean(order.paymentExpiresAt) &&
        order.paymentExpiresAt!.getTime() < now.getTime();
      const activeSubOrders = subOrders.filter(
        (s) => s.orderStatus === SubOrderStatus.PENDING,
      );
      const hasPayableSubOrder = activeSubOrders.length > 0;
      const orderAmountMatches =
        order.totalAmount == null ||
        Math.round(Number(order.totalAmount)) === payment.amount;
      const isOrderPayable =
        payment.status === PaymentAttemptStatus.PENDING &&
        (order.paymentStatus === OrderPaymentStatus.UNPAID ||
          order.paymentStatus === OrderPaymentStatus.PENDING) &&
        !isOrderExpired &&
        hasPayableSubOrder &&
        orderAmountMatches;

      // Bước 3A: Nhánh OVERPAYMENT (thanh toán nhiều lần hoặc tiền về muộn sau khi hết hạn 15 phút / phiên đã hết hạn / đơn đã hủy)
      if (!isOrderPayable) {
        const previousPaymentStatus = payment.status;
        payment.status = PaymentAttemptStatus.OVERPAYMENT;
        payment.gatewayTxnNo = input.gatewayTxnNo || null;
        payment.rawCallback = input.rawCallback;
        payment.paidAt = now;
        await manager.save(Payment, payment);

        const refundEntity = manager.create(Refund, {
          orderId: order.id,
          subOrderId: null,
          paymentId: payment.id,
          buyerId: order.buyerId,
          amount: payment.amount,
          reasonType: RefundReasonType.OVERPAYMENT,
          status: RefundStatus.PENDING,
          adminNote: isOrderExpired
            ? 'Tiền về sau khi đơn hàng đã hết hạn TTL thanh toán 15 phút'
            : previousPaymentStatus === PaymentAttemptStatus.EXPIRED ||
                !hasPayableSubOrder ||
                !orderAmountMatches
              ? 'Tiền về cho phiên thanh toán đã hết hạn hoặc đơn hàng đã bị hủy/điều chỉnh'
              : `Thanh toán trùng khi đơn hàng đang ở trạng thái ${order.paymentStatus}`,
        });
        await manager.save(Refund, refundEntity);

        return {
          kind: 'OVERPAYMENT',
          paymentId: payment.id,
          orderId: order.id,
          status: PaymentAttemptStatus.OVERPAYMENT,
        };
      }

      // Bước 3B: Nhánh PAID chính thức -> đánh dấu PAID, đặt hạn HTX confirm 24h & ghi SplitLedger chỉ cho đơn con đang PENDING
      payment.status = PaymentAttemptStatus.PAID;
      payment.gatewayTxnNo = input.gatewayTxnNo || null;
      payment.rawCallback = input.rawCallback;
      payment.paidAt = now;
      await manager.save(Payment, payment);

      order.paymentStatus = OrderPaymentStatus.PAID;
      await manager.save(Order, order);

      const confirmDeadlineAt = new Date(
        now.getTime() + this.cfg.confirmSlaHours * 3_600_000,
      );
      for (const subOrder of activeSubOrders) {
        subOrder.confirmDeadlineAt = confirmDeadlineAt;
      }
      if (activeSubOrders.length > 0) {
        await manager.save(SubOrder, activeSubOrders);
      }

      // Bước 4: Khóa các bản ghi `Cooperative` theo thứ tự `coopId ASC` (luôn khóa sau cùng chống Deadlock)
      const sortedCoopIds = Array.from(
        new Set(activeSubOrders.map((s) => s.coopId)),
      ).sort();

      const cooperatives =
        sortedCoopIds.length > 0
          ? await manager
              .createQueryBuilder(Cooperative, 'coop')
              .where('coop.id IN (:...coopIds)', { coopIds: sortedCoopIds })
              .orderBy('coop.id', 'ASC')
              .setLock('pessimistic_write')
              .getMany()
          : [];

      const coopById = new Map(cooperatives.map((c) => [c.id, c]));
      const splitLedgers: SplitLedger[] = [];
      const walletTxs: WalletTransaction[] = [];

      for (const subOrder of activeSubOrders) {
        const coop = coopById.get(subOrder.coopId);
        if (!coop) {
          throw new NotFoundException({
            code: 'COOPERATIVE_NOT_FOUND',
            message: `Không tìm thấy hợp tác xã (${subOrder.coopId}) để ghi sổ cái`,
          });
        }

        const subtotalAmount = Math.round(Number(subOrder.subTotal));
        const shippingPool = Math.round(Number(subOrder.shippingFee));
        const grossAmount = subtotalAmount + shippingPool;
        // Hoa hồng 5% CHỈ tính trên tiền hàng (subtotal_amount), không tính trên shipping_pool
        const platformFee = Math.round(
          subtotalAmount * PLATFORM_COMMISSION_RATE,
        );
        const netCoopAmount = subtotalAmount - platformFee;

        splitLedgers.push(
          manager.create(SplitLedger, {
            subOrderId: subOrder.id,
            coopId: subOrder.coopId,
            grossAmount,
            subtotalAmount,
            shippingPool,
            platformFee,
            netCoopAmount,
            releasedAmount: 0,
            refundedAmount: 0,
            escrowStatus: EscrowStatus.HELD,
          }),
        );

        coop.escrowBalance += netCoopAmount;
        walletTxs.push(
          manager.create(WalletTransaction, {
            coopId: coop.id,
            subOrderId: subOrder.id,
            payoutBatchId: null,
            bucket: WalletBucket.ESCROW,
            entryType: WalletTransactionType.ESCROW_CREDIT,
            amount: netCoopAmount,
            balanceAfter: coop.escrowBalance,
            note: `Tạm giữ doanh thu đơn hàng ${order.orderCode} (khấu trừ ${platformFee.toLocaleString('en-US')}đ hoa hồng 5%)`,
          }),
        );
      }

      if (splitLedgers.length > 0) {
        await manager.save(SplitLedger, splitLedgers);
      }
      if (cooperatives.length > 0) {
        await manager.save(Cooperative, cooperatives);
      }
      if (walletTxs.length > 0) {
        await manager.save(WalletTransaction, walletTxs);
      }

      return {
        kind: 'PAID',
        paymentId: payment.id,
        orderId: order.id,
        status: PaymentAttemptStatus.PAID,
      };
    });
  }

  /**
   * Đánh dấu 1 phiên thanh toán thất bại (`PENDING -> FAILED`) mà KHÔNG hủy `Order`,
   * cho phép Buyer tạo phiên VNPay mới trong cửa sổ TTL 15 phút.
   */
  async markPaymentAttemptFailed(
    txnRef: string,
    gatewayTxnNo: string,
    rawCallback: Record<string, unknown>,
  ): Promise<VerifiedPaymentOutcome> {
    return this.dataSource.transaction(async (manager) => {
      const payment = await manager.findOne(Payment, {
        where: { txnRef, method: PaymentMethod.VNPAY },
        lock: { mode: 'pessimistic_write' },
      });
      if (!payment) {
        return { kind: 'NOT_FOUND' };
      }

      if (
        payment.status === PaymentAttemptStatus.PAID ||
        payment.status === PaymentAttemptStatus.OVERPAYMENT
      ) {
        return {
          kind: 'ALREADY_CONFIRMED',
          paymentId: payment.id,
          orderId: payment.orderId,
          status: payment.status,
        };
      }

      if (payment.status === PaymentAttemptStatus.PENDING) {
        payment.status = PaymentAttemptStatus.FAILED;
        payment.gatewayTxnNo = gatewayTxnNo || payment.gatewayTxnNo;
        payment.rawCallback = rawCallback;
        await manager.save(Payment, payment);
      }

      return {
        kind: 'ALREADY_CONFIRMED',
        paymentId: payment.id,
        orderId: payment.orderId,
        status: payment.status,
      };
    });
  }

  /**
   * Cập nhật thông tin tài khoản ngân hàng pháp nhân HTX (`PATCH /api/v1/htx/bank-account`).
   */
  async updateHtxBankAccount(
    coopId: string,
    dto: UpdateHtxBankAccountDto,
  ): Promise<HtxBankAccountView> {
    const coop = await this.dataSource
      .getRepository(Cooperative)
      .findOne({ where: { id: coopId } });

    if (!coop) {
      throw new NotFoundException({
        code: 'COOPERATIVE_NOT_FOUND',
        message: 'Không tìm thấy hồ sơ hợp tác xã',
      });
    }

    coop.bankName = dto.bankName.trim();
    coop.bankAccountNumber = dto.bankAccountNumber.trim();
    coop.bankAccountHolder = dto.bankAccountHolder.trim();
    coop.bankBranch = dto.bankBranch?.trim() || null;

    await this.dataSource.getRepository(Cooperative).save(coop);

    return {
      bankName: coop.bankName,
      bankAccountNumber: coop.bankAccountNumber,
      bankAccountHolder: coop.bankAccountHolder,
      bankBranch: coop.bankBranch,
    };
  }

  /**
   * Admin xác nhận đã hoàn tiền thủ công cho Buyer (`POST /api/v1/admin/refunds/:refundId/complete`).
   * Khóa dòng `Refund` chống thao tác trùng lặp và chỉ cho phép chốt khi đang `PENDING` hoặc `PROCESSING`.
   */
  completeRefundWithLock(
    adminId: string,
    refundId: string,
    dto: CompleteRefundDto,
  ): Promise<RefundResponse> {
    const trimmedRef = dto.refundRef.trim();
    if (!trimmedRef) {
      throw new BadRequestException({
        code: 'INVALID_REFUND_REF',
        message: 'Mã giao dịch hoàn tiền (refundRef) không được để trống',
      });
    }

    // Chỉ mục duy nhất chặn cả hai Admin xác nhận đồng thời bằng cùng một mã.
    return this.dataSource
      .transaction(async (manager) =>
        mapRefundToResponse(
          await settleRefund(
            manager,
            refundId,
            adminId,
            trimmedRef,
            dto.adminNote,
          ),
        ),
      )
      .catch((error: unknown) => {
        if (
          error instanceof QueryFailedError &&
          'constraint' in error.driverError &&
          error.driverError.constraint === 'uq_refunds_reference'
        ) {
          throw new ConflictException({
            code: 'DUPLICATE_REFUND_REFERENCE',
            message: 'Mã giao dịch đã được dùng cho phiếu hoàn khác.',
          });
        }
        throw error;
      });
  }
}
