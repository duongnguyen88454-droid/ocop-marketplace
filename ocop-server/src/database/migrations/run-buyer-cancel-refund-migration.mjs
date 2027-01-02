import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const pg = require('pg');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '../../..');
const envPath = path.join(serverRoot, '.env');
const sqlPath = path.join(__dirname, '20270102_04_buyer_cancel_refund_reason.sql');

function loadDatabaseUrl() {
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }
  if (!fs.existsSync(envPath)) {
    throw new Error(
      'Không tìm thấy DATABASE_URL hoặc file .env trong ocop-server',
    );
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

try {
  await client.connect();
  await client.query(sql);
  const res = await client.query(`
    SELECT enumlabel
    FROM pg_enum e
    JOIN pg_type t ON e.enumtypid = t.oid
    WHERE t.typname = 'refunds_reason_type_enum'
    ORDER BY e.enumsortorder
  `);
  console.log(
    'MIGRATION_OK:',
    JSON.stringify(res.rows.map((row) => row.enumlabel)),
  );
} finally {
  await client.end().catch(() => {});
}
