// Chạy tại ocop-server sau npm run build. Chỉ dùng DB mới odr_test_<timestamp> trên PostgreSQL thử nghiệm cục bộ.
// Không đọc .env, không truy cập Neon. Mô phỏng kho ảnh, không gửi ảnh thật.
require('reflect-metadata');
const { DataSource } = require('typeorm');
const ds = new DataSource({
  type: 'postgres',
  host: '127.0.0.1',
  port: 55483,
  username: 'odr',
  password: process.env.PGPASSWORD,
  database: 'odr_test_' + Date.now(),
  entities: ['dist/modules/**/entities/*.entity.js'],
  synchronize: false,
  installExtensions: false,
});
async function run() {
  const { Client } = require('pg');
  const local = new Client({
    host: ds.options.host,
    port: ds.options.port,
    user: ds.options.username,
    password: ds.options.password,
    database: 'postgres',
  });
  await local.connect();
  try {
    await local.query('CREATE DATABASE "' + ds.options.database + '"');
  } finally {
    await local.end();
  }
  await ds.initialize();
  const [{ empty }] = await ds.query(
    "select not exists(select 1 from information_schema.tables where table_schema='public') as empty",
  );
  if (!empty) throw new Error('Cần DB odr_test mới, không có dữ liệu.');
  await ds.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
  await ds.synchronize();
  const query = (s, p) => ds.query(s, p);
  // Mô phỏng cấu trúc cũ để chạy migration thật trên bảng trống.
  const migration = require('fs').readFileSync(
    'src/database/migrations/20270102_01_dispute_evidence.sql',
    'utf8',
  );
  await query(
    'ALTER TABLE disputes DROP COLUMN evidence_image_ids,DROP COLUMN chat_screenshot_ids,ADD COLUMN evidence_url text NOT NULL;',
  );
  await query(migration);
  await query(
    'ALTER TABLE disputes DROP COLUMN reviewed_by, DROP COLUMN reviewed_at; ALTER TABLE refunds ALTER COLUMN payment_id DROP NOT NULL;',
  );
  const settlement = require('fs').readFileSync(
    'src/database/migrations/20270102_02_dispute_settlement.sql',
    'utf8',
  );
  await query(settlement.slice(0, settlement.indexOf('BEGIN;')));

  console.log('schema migrated');
  // Tạo đơn thử có hai HTX và kiểm tra các khóa ghi đồng thời.
  const assert = require('node:assert/strict'),
    base = '../dist/modules/',
    { randomUUID: id } = require('crypto');
  const mod = (file, name) => require(base + file)[name];
  const insert = async (sql, args) =>
    (await query('INSERT INTO ' + sql + ' RETURNING id', args))[0].id;
  const user = (role) =>
    insert(
      "users(email,password_hash,full_name,role) values($1,'unusable','ODR',$2)",
      [id() + '@example.test', role],
    );
  const buyer = await user('BUYER'),
    admin = await user('ADMIN'),
    seller = await user('HTX'),
    seller2 = await user('HTX');
  const coop = (uid) =>
    insert(
      "cooperatives(user_id,province_code,address,cooperative_name,escrow_balance) values($1,'79','address','Test',900000)",
      [uid],
    );
  const a = await coop(seller),
    b = await coop(seller2);
  let order = await insert(
    "orders(order_code,buyer_id,idempotency_key,receiver_name,receiver_phone,shipping_address,sub_total,shipping_fee,total_amount,payment_status) values($1,$2,$3,'test','0900000000','Test',200000,10000,210000,'PAID')",
    [id().slice(0, 12), buyer, id()],
  );
  async function sub(coop) {
    await query(
      "insert into payments(order_id,method,txn_ref,amount,status,expires_at) select id,'VNPAY',$2,total_amount,'PAID',now() from orders where id=$1 on conflict do nothing",
      [order, id()],
    );
    const sub = await insert(
      "sub_orders(order_id,coop_id,sub_total,shipping_fee,order_status,delivered_at) values($1,$2,100000,5000,'DELIVERED',now())",
      [order, coop],
    );
    await query(
      "INSERT INTO split_ledgers(sub_order_id,coop_id,gross_amount,shipping_pool,subtotal_amount,net_coop_amount,platform_fee,escrow_status,escrow_release_at) values($1,$2,105000,5000,100000,90000,10000,'HELD',now()+interval '48 hours')",
      [sub, coop],
    );
    return sub;
  }
  // Dựng một phiếu đang chờ theo cấu trúc trước migration và đối chiếu bút toán khi nâng cấp.
  const fixtureOrder = await insert(
    "orders(order_code,buyer_id,idempotency_key,receiver_name,receiver_phone,shipping_address,sub_total,shipping_fee,total_amount,payment_status) values($1,$2,$3,'test','0900000000','Test',100000,5000,105000,'PARTIALLY_REFUNDED')",
    [id().slice(0, 12), buyer, id()],
  );
  const fixtureSub = await insert(
    "sub_orders(order_id,coop_id,sub_total,shipping_fee,order_status,delivered_at) values($1,$2,100000,5000,'DELIVERED',now())",
    [fixtureOrder, a],
  );
  const fixturePayment = await insert(
    "payments(order_id,method,txn_ref,amount,status,expires_at) values($1,'VNPAY',$2,105000,'PAID',now())",
    [fixtureOrder, id()],
  );
  await query(
    "insert into split_ledgers(sub_order_id,coop_id,gross_amount,subtotal_amount,shipping_pool,platform_fee,net_coop_amount,released_amount,refunded_amount,escrow_status) values($1,$2,105000,100000,5000,5000,95000,85000,10000,'REFUNDED')",
    [fixtureSub, a],
  );
  const fixtureRefund = await insert(
    "refunds(order_id,sub_order_id,buyer_id,amount,reason_type,status) values($1,$2,$3,10000,'DISPUTE_PARTIAL_REFUND','PENDING')",
    [fixtureOrder, fixtureSub, buyer],
  );
  await query(
    "insert into wallet_transactions(coop_id,sub_order_id,bucket,entry_type,amount,balance_after) values($1,$2,'ESCROW','ESCROW_REFUND_DEDUCT',-95000,900000),($1,$2,'AVAILABLE','ESCROW_RELEASE',85000,85000)",
    [a, fixtureSub],
  );
  await query('update cooperatives set wallet_balance=85000 where id=$1', [a]);
  await query(settlement.slice(settlement.indexOf('BEGIN;')));
  assert.deepEqual(
    await query('select payment_id,status from refunds where id=$1', [
      fixtureRefund,
    ]),
    [{ payment_id: fixturePayment, status: 'PENDING' }],
  );
  assert.deepEqual(
    await query(
      "select amount,balance_after from wallet_transactions where bucket='ESCROW' and sub_order_id=$1 order by amount",
      [fixtureSub],
    ),
    [
      { amount: '-85000', balance_after: '900000' },
      { amount: '-10000', balance_after: '985000' },
    ],
  );
  assert.equal(
    (
      await query('select payment_status from orders where id=$1', [
        fixtureOrder,
      ])
    )[0].payment_status,
    'PAID',
  );
  assert.equal(
    (
      await query(
        'select escrow_status from split_ledgers where sub_order_id=$1',
        [fixtureSub],
      )
    )[0].escrow_status,
    'REFUND_PENDING',
  );
  assert.equal(
    (await query('select wallet_balance from cooperatives where id=$1', [a]))[0]
      .wallet_balance,
    '85000',
  );
  console.log(
    'PASS migrate pending refund, payment link, unchanged wallet and corrected entries',
  );
  const sub1 = await sub(a),
    sub2 = await sub(b);

  const { imageUrl } = require(base + 'disputes/utils/dispute-images');
  const evidence = (owner) => ({
    reason: 'test',
    evidenceImageUrls: [
      imageUrl('ocop/disputes/' + owner + '/' + 'a'.repeat(64) + '.jpg'),
    ],
    chatScreenshotUrls: [
      imageUrl('ocop/disputes/' + owner + '/' + 'b'.repeat(64) + '.png'),
    ],
  });
  const command = new (mod(
    'disputes/repositories/disputes-command.repository',
    'DisputesCommandRepository',
  ))(ds, { escrowHoldHours: 48 });
  const openUseCase = new (mod(
    'disputes/use-cases/open-dispute.use-case',
    'OpenDisputeUseCase',
  ))({ checkDisputeImages: async () => {} }, command);
  const open = (sub, owner = buyer) =>
    openUseCase.execute(owner, sub, evidence(owner));
  const q = new (mod(
    'disputes/repositories/disputes-query.repository',
    'DisputesQueryRepository',
  ))(ds.getRepository('Dispute'), {
    findByUserId: async (uid) => ({ id: uid === seller ? a : b }),
  });
  const ledger = async (sub) =>
    (
      await query(
        'select escrow_status from split_ledgers where sub_order_id=$1',
        [sub],
      )
    )[0].escrow_status;
  const buyerUser = { id: buyer, role: 'BUYER' };
  const conflict = (e) => e.status === 409;
  await assert.rejects(
    open(sub1, await user('BUYER')),
    (e) => e.status === 403,
  );
  const attempts = await Promise.allSettled([open(sub1), open(sub1)]);
  const won = attempts.find((r) => r.status === 'fulfilled');
  if (!won) throw attempts[0].reason;
  assert.equal(attempts.filter((r) => r.reason?.status === 409).length, 1);
  const d = won.value;
  const asset = 'ocop/disputes/' + buyer + '/' + 'a'.repeat(64) + '.jpg';
  await q.assertImageAccess({ id: buyer, role: 'BUYER' }, buyer, asset);
  await q.assertImageAccess({ id: seller, role: 'HTX' }, buyer, asset);
  await q.assertImageAccess({ id: admin, role: 'ADMIN' }, buyer, asset);
  await assert.rejects(
    q.assertImageAccess({ id: seller2, role: 'HTX' }, buyer, asset),
    (e) => e.status === 403,
  );
  await assert.rejects(
    q.assertImageAccess({ id: id(), role: 'BUYER' }, buyer, asset),
    (e) => e.status === 403,
  );
  console.log('PASS image access');
  assert.equal(await ledger(sub1), 'FROZEN');
  assert.equal(await ledger(sub2), 'HELD');
  assert.equal(
    (await q.listDisputesByUser({ id: seller2, role: 'HTX' }, {})).total,
    0,
  );
  await assert.rejects(
    q.getDisputeDetailByUser({ id: seller2, role: 'HTX' }, d.id),
    (e) => e.status === 403,
  );
  assert.equal(
    (await q.getDisputeDetailByUser({ id: seller, role: 'HTX' }, d.id)).status,
    'OPEN',
  );
  const admin2 = await user('ADMIN');
  await assert.rejects(
    command.resolveDisputeWithLock(admin, d.id, {
      decision: 'RELEASE',
      note: 'before review',
    }),
    conflict,
  );
  const reviews = await Promise.allSettled([
    command.reviewDisputeWithLock(admin, d.id),
    command.reviewDisputeWithLock(admin, d.id),
  ]);
  assert.equal(reviews.filter((x) => x.status === 'fulfilled').length, 1);
  await assert.rejects(command.reviewDisputeWithLock(admin2, d.id), conflict);
  await assert.rejects(
    command.resolveDisputeWithLock(admin2, d.id, {
      decision: 'RELEASE',
      note: 'other',
    }),
    (e) => e.status === 403,
  );
  const detail = await q.getDisputeDetailByUser(
    { id: admin, role: 'ADMIN' },
    d.id,
  );
  assert.equal(detail.financialSummary.maxPartialRefundAmount, 90000);
  assert.equal(detail.reviewedBy, admin);
  assert.equal(detail.status, 'UNDER_REVIEW');
  assert.equal(
    (await q.getDisputeDetailByUser(buyerUser, d.id)).financialSummary,
    null,
  );
  const resolve = (d, decision) =>
    command.resolveDisputeWithLock(admin, d.id, { decision, note: 'verified' });
  const decisions = await Promise.allSettled([
    resolve(d, 'REFUND'),
    resolve(d, 'REFUND'),
  ]);
  const refund = decisions.find((r) => r.status === 'fulfilled')?.value;
  if (!refund) throw decisions[0].reason;
  assert.equal(decisions.filter((r) => r.reason?.status === 409).length, 1);
  assert.equal(refund.refundStatus, 'PENDING');
  assert.equal(refund.refundAmount, 105000);
  assert.equal(
    (await query('select payment_status from orders where id=$1', [order]))[0]
      .payment_status,
    'PAID',
  );
  assert.equal(
    (await query('select * from refunds where sub_order_id=$1', [sub1])).length,
    1,
  );
  const pay = new (mod(
    'payments/repositories/payments-command.repository',
    'PaymentsCommandRepository',
  ))(ds);
  assert.equal(refund.subOrder.orderStatus, 'DELIVERED');
  assert.equal(await ledger(sub1), 'REFUND_PENDING');
  const ref = 'test-' + id();
  const [excessive] = await query(
    "insert into refunds(order_id,payment_id,buyer_id,amount,reason_type,status) select order_id,payment_id,buyer_id,105001,'HTX_CONFIRM_TIMEOUT','PENDING' from refunds where id=$1 returning id",
    [refund.refundId],
  );
  await assert.rejects(
    pay.completeRefundWithLock(admin, refund.refundId, { refundRef: ref }),
    (e) => e.response?.code === 'REFUND_LIMIT_EXCEEDED',
  );
  await query("update refunds set status='REJECTED' where id=$1", [
    excessive.id,
  ]);
  assert.equal(await ledger(sub1), 'REFUND_PENDING');
  await pay.completeRefundWithLock(admin, refund.refundId, {
    refundRef: ref,
  });
  assert.equal(
    (await q.getDisputeDetailByUser(buyerUser, d.id)).refundStatus,
    'COMPLETED',
  );
  assert.equal(
    (await q.listDisputesByUser(buyerUser, { decision: 'REFUND' })).items[0]
      .refundId,
    refund.refundId,
  );
  assert.equal(
    (await query('select payment_status from orders where id=$1', [order]))[0]
      .payment_status,
    'PARTIALLY_REFUNDED',
  );
  const d2 = await open(sub2);
  await command.reviewDisputeWithLock(admin, d2.id);
  const orderQuery = new (mod(
    'orders/repositories/orders-query.repository',
    'OrdersQueryRepository',
  ))(ds.getRepository('Order'), ds.getRepository('SubOrder'));
  const orders = new (mod(
    'orders/repositories/orders-command.repository',
    'OrdersCommandRepository',
  ))(ds, orderQuery);
  const confirm = (sub) => orders.confirmSubOrderReceiptWithLock(buyer, sub);
  await assert.rejects(confirm(sub2), conflict);
  const cron = new (mod(
    'payments/jobs/payment-cron.service',
    'PaymentCronService',
  ))(ds, null, pay, orders);
  await query(
    "update split_ledgers set escrow_release_at=now()-interval '1 hour' where sub_order_id=$1",
    [sub2],
  );
  await cron.releaseEscrowAfter48h();
  assert.equal(await ledger(sub2), 'FROZEN');
  await resolve(d2, 'RELEASE');
  assert.equal(await ledger(sub2), 'RELEASED');
  assert.equal(
    (await query('select wallet_balance from cooperatives where id=$1', [b]))[0]
      .wallet_balance,
    '90000',
  );
  assert.equal(
    (await query('select * from refunds where sub_order_id=$1', [sub2])).length,
    0,
  );
  console.log(
    'PASS ownership, 2 HTX, duplicate open, parallel resolution, refund and complete, release, cron',
  );
  const testOrder = async () =>
    insert(
      "orders(order_code,buyer_id,idempotency_key,receiver_name,receiver_phone,shipping_address,sub_total,shipping_fee,total_amount,payment_status) values($1,$2,$3,'test','0900000000','Test',100000,5000,105000,'PAID')",
      [id().slice(0, 12), buyer, id()],
    );
  order = await testOrder();
  const part = await sub(a);
  await assert.rejects(
    openUseCase.execute(buyer, part, {
      ...evidence(buyer),
      batchCode: 'UNKNOWN',
    }),
    (e) => e.status === 400,
  );
  assert.equal(await ledger(part), 'HELD');
  const claim = await open(part);
  await command.reviewDisputeWithLock(admin, claim.id);
  const partial = (refundAmount) =>
    command.resolveDisputeWithLock(admin, claim.id, {
      decision: 'PARTIAL_REFUND',
      refundAmount,
      note: 'Damage',
    });
  await assert.rejects(partial(90001), (e) => e.status === 400);
  assert.equal(await ledger(part), 'FROZEN');
  const result = await partial(30000);
  assert.equal(result.refundAmount, 30000);
  assert.equal(result.refundStatus, 'PENDING');
  assert.equal(result.subOrder.orderStatus, 'DELIVERED');
  await assert.rejects(resolve(claim, 'REFUND'), conflict);
  assert.deepEqual(
    await query(
      'select refunded_amount,released_amount from split_ledgers where sub_order_id=$1',
      [part],
    ),
    [{ refunded_amount: '0', released_amount: '60000' }],
  );
  assert.deepEqual(
    await query(
      'select amount from wallet_transactions where sub_order_id=$1 order by amount',
      [part],
    ),
    [{ amount: '-60000' }, { amount: '-30000' }, { amount: '60000' }],
  );
  assert.equal(
    (await q.listDisputesByUser(buyerUser, { decision: 'PARTIAL_REFUND' }))
      .items[0].refundId,
    result.refundId,
  );
  await assert.rejects(
    pay.completeRefundWithLock(admin, result.refundId, {
      refundRef: ' ' + ref.toUpperCase() + ' ',
    }),
    (e) => e.status === 409 && e.response.code === 'DUPLICATE_REFUND_REFERENCE',
  );
  assert.equal(await ledger(part), 'REFUND_PENDING');
  assert.equal(
    (await query('select payment_status from orders where id=$1', [order]))[0]
      .payment_status,
    'PAID',
  );
  await pay.completeRefundWithLock(admin, result.refundId, {
    refundRef: 'part-' + id(),
  });
  assert.equal(
    (await q.getDisputeDetailByUser(buyerUser, claim.id)).refundStatus,
    'COMPLETED',
  );
  order = await testOrder();
  const cap = await sub(a);
  const capped = await open(cap);
  await command.reviewDisputeWithLock(admin, capped.id);
  await command.resolveDisputeWithLock(admin, capped.id, {
    decision: 'PARTIAL_REFUND',
    refundAmount: 90000,
    note: 'cap',
  });
  assert.equal(
    (
      await query(
        'select count(*) as cnt from wallet_transactions where sub_order_id=$1',
        [cap],
      )
    )[0].cnt,
    '1',
  );
  console.log(
    'PASS partial refund, limit, accounting, lookup, duplicate resolution',
  );
  order = await testOrder();
  const race = await sub(a);
  const outcomes = await Promise.allSettled([open(race), confirm(race)]);
  assert.equal(outcomes.filter((x) => x.status === 'fulfilled').length, 1);
  assert.equal(outcomes.filter((x) => x.reason?.status === 409).length, 1);
  assert.equal(
    await ledger(race),
    outcomes[0].status === 'fulfilled' ? 'FROZEN' : 'RELEASED',
  );
  order = await testOrder();
  const expired = await sub(a);
  await query(
    "update split_ledgers set escrow_release_at=now()-interval '1 hour' where sub_order_id=$1",
    [expired],
  );
  await Promise.all([
    assert.rejects(open(expired), conflict),
    cron.releaseEscrowAfter48h(),
  ]);
  assert.equal(await ledger(expired), 'RELEASED');
  assert.equal(
    (await query('select * from disputes where sub_order_id=$1', [expired]))
      .length,
    0,
  );
  console.log('PASS receipt race, overdue vs cron');
  order = await testOrder();
  const single = await sub(a);
  const singleClaim = await open(single);
  await command.reviewDisputeWithLock(admin, singleClaim.id);
  const pending = await resolve(singleClaim, 'REFUND');
  const rows = await query('select payment_id from refunds where id=$1', [
    pending.refundId,
  ]);
  assert.ok(rows[0].payment_id);
  const [over] = await query(
    "insert into payments(order_id,method,txn_ref,amount,status,expires_at) values($1,'VNPAY',$2,105000,'OVERPAYMENT',now()) returning id",
    [order, id()],
  );
  const [dup] = await query(
    "insert into refunds(order_id,payment_id,buyer_id,amount,reason_type,status) values($1,$2,$3,105000,'OVERPAYMENT','PENDING') returning id",
    [order, over.id, buyer],
  );
  await pay.completeRefundWithLock(admin, dup.id, { refundRef: id() });
  assert.equal(
    (await query('select payment_status from orders where id=$1', [order]))[0]
      .payment_status,
    'PAID',
  );
  const results = await Promise.allSettled([
    pay.completeRefundWithLock(admin, pending.refundId, { refundRef: id() }),
    pay.completeRefundWithLock(admin2, pending.refundId, { refundRef: id() }),
  ]);
  assert.equal(results.filter((x) => x.status === 'fulfilled').length, 1);
  assert.equal(
    (await query('select payment_status from orders where id=$1', [order]))[0]
      .payment_status,
    'REFUNDED',
  );
  assert.equal(
    (
      await query('select order_status from sub_orders where id=$1', [single])
    )[0].order_status,
    'DELIVERED',
  );
  console.log(
    'PASS full refund without return, concurrent confirmation, independent overpayment',
  );
}
run()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => ds.isInitialized && ds.destroy());
