const { randomUUID } = require('crypto');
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

const TEACHERS = [
  { name: 'Ellis C', code: 'TCR20251022314', subjects: 'Scratch, Python', legacyNames: ['Ms. Ellis'] },
  { name: 'Steven Radityo Haryono', code: 'TCR20251022315', subjects: '', legacyNames: [] },
  { name: 'Windu Gigih Putra Dwijaya', code: 'TCR20251022313', subjects: 'Web, JavaScript', legacyNames: ['Mr. Windu'] },
  { name: 'Elifele Fredrik', code: 'TCR20251022317', subjects: 'Roblox, Coding', legacyNames: ['Mr. Life'] },
  { name: 'Eileen Cynthia Mark', code: 'TCR20251022318', subjects: '3D, Blender', legacyNames: ['Ms. Eileen'] },
  { name: 'Brivio Darren', code: 'TCR20251022325', subjects: '', legacyNames: [] },
  { name: 'Marc Oliver Silas', code: 'TCR20251022326', subjects: '', legacyNames: [] },
  { name: 'Adriano Emmanuel', code: 'TCR20251101001', subjects: '', legacyNames: [] },
  { name: 'Trevor Jesse', code: 'TCR20251128073', subjects: '', legacyNames: [] },
  { name: 'Mansur Firmansah', code: 'TCR20251203003', subjects: '', legacyNames: [] },
  { name: 'Sandrina Bramudya', code: 'TCR20260126041', subjects: 'AI, Python', legacyNames: ['Ms. Laila'] },
  { name: 'Vincent Marcelo Pranoto', code: 'TCR20260504002', subjects: '', legacyNames: [] },
  { name: 'Franco Jackson Chandra', code: 'TCR20260504003', subjects: '', legacyNames: [] },
  { name: 'Rayhan Ramadhani Hendra Atmadja', code: 'TCR20260608018', subjects: '', legacyNames: [] },
];

async function findExistingTeacher(client, teacher) {
  const names = [teacher.name, ...teacher.legacyNames];
  const result = await client.query(
    `SELECT *
     FROM users
     WHERE role = 'teacher'
       AND (LOWER(email) = LOWER($1) OR name = ANY($2::text[]))
     ORDER BY CASE WHEN LOWER(email) = LOWER($1) THEN 0 ELSE 1 END
     LIMIT 1`,
    [teacher.code, names]
  );
  return result.rows[0];
}

async function upsertTeacher(client, teacher) {
  const existing = await findExistingTeacher(client, teacher);
  const password = await bcrypt.hash(teacher.code, 12);

  if (existing) {
    const result = await client.query(
      `UPDATE users
       SET name = $1, email = $2, password = $3, subjects = $4, is_active = TRUE, updated_at = NOW()
       WHERE id = $5
       RETURNING id`,
      [teacher.name, teacher.code, password, teacher.subjects || null, existing.id]
    );
    return result.rows[0].id;
  }

  const id = randomUUID();
  await client.query(
    `INSERT INTO users (id, name, email, password, role, subjects, is_active)
     VALUES ($1, $2, $3, $4, 'teacher', $5, TRUE)`,
    [id, teacher.name, teacher.code, password, teacher.subjects || null]
  );
  return id;
}

async function updateTeachers() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    for (const teacher of TEACHERS) {
      const teacherId = await upsertTeacher(client, teacher);
      await client.query(
        `UPDATE students
         SET teacher_name = $1, updated_at = NOW()
         WHERE teacher_id = $2 OR teacher_name = ANY($3::text[])`,
        [teacher.name, teacherId, teacher.legacyNames]
      );
      console.log(`Updated teacher: ${teacher.name} (${teacher.code})`);
    }

    await client.query('COMMIT');
    console.log('\nTeacher update finished.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

updateTeachers().catch(error => {
  console.error(error);
  process.exit(1);
});
