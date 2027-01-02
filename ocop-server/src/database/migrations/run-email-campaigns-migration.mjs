import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const pg = require('pg');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '../../..');
const envPath = path.join(serverRoot, '.env');
const sqlPath = path.join(__dirname, '20270102_03_email_campaigns.sql');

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
    SELECT
      to_regclass('public.email_campaigns') AS email_campaigns_table,
      to_regclass('public.email_campaign_recipients') AS email_campaign_recipients_table,
      EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'users'
          AND column_name = 'marketing_email_opt_in'
      ) AS has_marketing_opt_in
  `);
  console.log('MIGRATION_OK:', JSON.stringify(res.rows[0]));
} finally {
  await client.end().catch(() => {});
}

