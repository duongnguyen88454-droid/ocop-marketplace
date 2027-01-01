import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const pg = require('pg');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '../../..');
const envPath = path.join(serverRoot, '.env');
const sqlPath = path.join(
  __dirname,
  '20270101_01_week2_payment_escrow_odr_payout.sql',
);

function loadDatabaseUrl() {
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }
  if (!fs.existsSync(envPath)) {
    throw new Error('Không tìm thấy DATABASE_URL hoặc file .env trong ocop-server');
  }
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex > 0) {
      const key = line.slice(0, eqIndex).trim();
      if (key === 'DATABASE_URL') {
        return line
          .slice(eqIndex + 1)
          .trim()
          .replace(/^"|"$/g, '');
      }
    }
  }
  throw new Error('Không tìm thấy biến DATABASE_URL trong .env');
}

const sql = fs.readFileSync(sqlPath, 'utf8');
const client = new pg.Client({
  connectionString: loadDatabaseUrl(),
  ssl: { rejectUnauthorized: false },
});

await client.connect();
try {
  await client.query('BEGIN');
  await client.query(sql);
  await client.query('COMMIT');

  const tablesRes = await client.query(
    `SELECT table_name
     FROM information_schema.tables
     WHERE table_schema = 'public'
       AND table_name IN ('payments','split_ledgers','wallet_transactions','refunds','disputes','payout_batches')
     ORDER BY table_name`,
  );
  const colsRes = await client.query(
    `SELECT table_name, column_name, udt_name
     FROM information_schema.columns
     WHERE table_schema = 'public'
       AND (
         (table_name = 'orders' AND column_name IN ('payment_expires_at','require_vat_invoice','vat_company_name','vat_tax_code','vat_address','vat_email'))
         OR (table_name = 'sub_orders' AND column_name IN ('confirmed_at','confirm_deadline_at','shipped_at','ship_deadline_at','buyer_confirmed_at'))
         OR (table_name = 'cooperatives' AND column_name IN ('wallet_balance','escrow_balance','bank_name','bank_account_number','bank_account_holder','bank_branch'))
       )
     ORDER BY table_name, column_name`,
  );
  const idxRes = await client.query(
    `SELECT indexname, indexdef
     FROM pg_indexes
     WHERE schemaname = 'public'
       AND indexname = 'uq_payments_one_paid_per_order'`,
  );

  console.log('MIGRATION_OK_TABLES:', tablesRes.rows.map((r) => r.table_name));
  console.log('MIGRATION_OK_NEW_COLS:', JSON.stringify(colsRes.rows));
  console.log('MIGRATION_OK_PARTIAL_INDEX:', JSON.stringify(idxRes.rows));
} catch (err) {
  await client.query('ROLLBACK');
  throw err;
} finally {
  await client.end();
}
