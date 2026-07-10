const path = require('path');
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');

require('dotenv').config();
require('dotenv').config({ path: path.resolve(__dirname, '../backend/.env') });

const DATABASE_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.PG_CONNECTION_STRING;
if (!DATABASE_URL) {
  console.error('Set DATABASE_URL in database/.env or backend/.env first.');
  process.exit(1);
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'true' || process.env.PGSSLMODE === 'require'
    ? { rejectUnauthorized: false }
    : undefined,
});

const ADMIN = {
  name: 'Admin Sukomanunggal',
  username: 'admin_sukomanunggal',
  password: 'ADM-20251020-017',
  legacyUsername: 'admin@timedoor.com',
};

async function updateAdmin() {
  const client = await pool.connect();
  try {
    const hashedPassword = await bcrypt.hash(ADMIN.password, 12);
    const result = await client.query(
      `UPDATE users
       SET name = $1, email = $2, password = $3, is_active = TRUE, updated_at = NOW()
       WHERE role = 'admin'
         AND (LOWER(email) = LOWER($4) OR LOWER(email) = LOWER($2) OR name = $1)
       RETURNING id`,
      [ADMIN.name, ADMIN.username, hashedPassword, ADMIN.legacyUsername]
    );

    if (result.rowCount === 0) {
      console.log('No admin row found to update.');
      return;
    }

    console.log(`Updated admin login: ${ADMIN.username} / ${ADMIN.password}`);
  } finally {
    client.release();
    await pool.end();
  }
}

updateAdmin().catch(error => {
  console.error(error);
  process.exit(1);
});
