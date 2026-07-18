const { Pool } = require('pg');
const path = require('path');

require('dotenv').config();
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const DATABASE_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.PG_CONNECTION_STRING;

const sslEnabled = process.env.DATABASE_SSL === 'true' || process.env.PGSSLMODE === 'require';

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: sslEnabled ? { rejectUnauthorized: false } : undefined,
});

const query = (text, params) => pool.query(text, params);

const initDb = async () => {
  if (!DATABASE_URL) {
    throw new Error('DATABASE_URL is required for PostgreSQL connection');
  }

  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'teacher')),
      phone TEXT,
      subjects TEXT,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS students (
      id UUID PRIMARY KEY,
      no INTEGER,
      name TEXT NOT NULL,
      nickname TEXT,
      lms_username TEXT NOT NULL UNIQUE,
      rent_laptop BOOLEAN NOT NULL DEFAULT FALSE,
      category TEXT NOT NULL CHECK (category IN ('KIDS', 'JUNIOR', 'TEENS')),
      level TEXT NOT NULL,
      language TEXT NOT NULL DEFAULT 'ID' CHECK (language IN ('ID', 'EN')),
      teacher_id UUID REFERENCES users(id) ON DELETE SET NULL,
      teacher_name TEXT,
      lesson_day1 TEXT,
      lesson_time1 TEXT,
      lesson_day2 TEXT,
      lesson_time2 TEXT,
      frequency TEXT NOT NULL DEFAULT 'ONCE' CHECK (frequency IN ('ONCE', 'TWICE')),
      scratch_account TEXT,
      scratch_password TEXT,
      co_space_no TEXT,
      google_account TEXT,
      project_type TEXT,
      project_title TEXT,
      project_link TEXT,
      ptm_done BOOLEAN NOT NULL DEFAULT FALSE,
      ptm_schedule TIMESTAMPTZ,
      status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS progress_notes (
      id UUID PRIMARY KEY,
      student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
      date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      note TEXT NOT NULL,
      teacher_id UUID REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await query('ALTER TABLE students ADD COLUMN IF NOT EXISTS source_key TEXT;');
  await query('ALTER TABLE progress_notes ADD COLUMN IF NOT EXISTS day TEXT;');
  await query('ALTER TABLE progress_notes ADD COLUMN IF NOT EXISTS lesson_number TEXT;');
  await query('ALTER TABLE progress_notes ADD COLUMN IF NOT EXISTS program_level TEXT;');
  await query('ALTER TABLE progress_notes ADD COLUMN IF NOT EXISTS schedule TEXT;');
  await query('ALTER TABLE progress_notes ADD COLUMN IF NOT EXISTS source_row INTEGER;');
  await query('ALTER TABLE progress_notes ADD COLUMN IF NOT EXISTS source_key TEXT;');

  await query('CREATE INDEX IF NOT EXISTS idx_students_teacher_id ON students(teacher_id);');
  await query('CREATE INDEX IF NOT EXISTS idx_progress_notes_student_id ON progress_notes(student_id);');
  await query('CREATE UNIQUE INDEX IF NOT EXISTS idx_students_source_key ON students(source_key);');
  await query('CREATE UNIQUE INDEX IF NOT EXISTS idx_progress_notes_source_key ON progress_notes(source_key);');
};

const closeDb = () => pool.end();

module.exports = { closeDb, initDb, pool, query };
