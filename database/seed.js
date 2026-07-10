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

const USERS = [
  { name: 'Admin Sukomanunggal', email: 'admin_sukomanunggal', password: 'ADM-20251020-017', role: 'admin' },
  { name: 'Ellis C', email: 'TCR20251022314', password: 'TCR20251022314', role: 'teacher', subjects: 'Scratch, Python' },
  { name: 'Steven Radityo Haryono', email: 'TCR20251022315', password: 'TCR20251022315', role: 'teacher', subjects: '' },
  { name: 'Windu Gigih Putra Dwijaya', email: 'TCR20251022313', password: 'TCR20251022313', role: 'teacher', subjects: 'Web, JavaScript' },
  { name: 'Elifele Fredrik', email: 'TCR20251022317', password: 'TCR20251022317', role: 'teacher', subjects: 'Roblox, Coding' },
  { name: 'Eileen Cynthia Mark', email: 'TCR20251022318', password: 'TCR20251022318', role: 'teacher', subjects: '3D, Blender' },
  { name: 'Brivio Darren', email: 'TCR20251022325', password: 'TCR20251022325', role: 'teacher', subjects: '' },
  { name: 'Marc Oliver Silas', email: 'TCR20251022326', password: 'TCR20251022326', role: 'teacher', subjects: '' },
  { name: 'Adriano Emmanuel', email: 'TCR20251101001', password: 'TCR20251101001', role: 'teacher', subjects: '' },
  { name: 'Trevor Jesse', email: 'TCR20251128073', password: 'TCR20251128073', role: 'teacher', subjects: '' },
  { name: 'Mansur Firmansah', email: 'TCR20251203003', password: 'TCR20251203003', role: 'teacher', subjects: '' },
  { name: 'Sandrina Bramudya', email: 'TCR20260126041', password: 'TCR20260126041', role: 'teacher', subjects: 'AI, Python' },
  { name: 'Vincent Marcelo Pranoto', email: 'TCR20260504002', password: 'TCR20260504002', role: 'teacher', subjects: '' },
  { name: 'Franco Jackson Chandra', email: 'TCR20260504003', password: 'TCR20260504003', role: 'teacher', subjects: '' },
  { name: 'Rayhan Ramadhani Hendra Atmadja', email: 'TCR20260608018', password: 'TCR20260608018', role: 'teacher', subjects: '' },
];

const initDb = async (client) => {
  await client.query(`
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

  await client.query(`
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

  await client.query(`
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

  await client.query('CREATE INDEX IF NOT EXISTS idx_students_teacher_id ON students(teacher_id);');
  await client.query('CREATE INDEX IF NOT EXISTS idx_progress_notes_student_id ON progress_notes(student_id);');
};

const insertStudent = async (client, student) => {
  const id = randomUUID();
  await client.query(
    `INSERT INTO students (
      id, no, name, nickname, lms_username, rent_laptop, category, level, language,
      teacher_id, teacher_name, lesson_day1, lesson_time1, lesson_day2, lesson_time2,
      frequency, scratch_account, scratch_password, co_space_no, google_account,
      project_type, project_title, project_link, ptm_done, ptm_schedule, status
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7, $8, $9,
      $10, $11, $12, $13, $14, $15,
      $16, $17, $18, $19, $20,
      $21, $22, $23, $24, $25, $26
    )`,
    [
      id,
      student.no,
      student.name,
      student.nickname || null,
      student.lmsUsername,
      student.rentLaptop,
      student.category,
      student.level,
      student.language,
      student.teacherId,
      student.teacherName,
      student.lessonDay1 || null,
      student.lessonTime1 || null,
      student.lessonDay2 || null,
      student.lessonTime2 || null,
      student.frequency,
      student.scratchAccount || null,
      student.scratchPassword || null,
      student.coSpaceNo || null,
      student.googleAccount || null,
      student.projectType || null,
      student.projectTitle || null,
      student.projectLink || null,
      student.ptmDone,
      student.ptmSchedule || null,
      student.status,
    ]
  );

  for (const progressNote of student.progressNotes || []) {
    await client.query(
      `INSERT INTO progress_notes (id, student_id, date, note, teacher_id)
       VALUES ($1, $2, $3, $4, $5)`,
      [randomUUID(), id, progressNote.date, progressNote.note, progressNote.teacherId]
    );
  }
};

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await initDb(client);

    await client.query('DELETE FROM progress_notes');
    await client.query('DELETE FROM students');
    await client.query('DELETE FROM users');
    console.log('Cleared existing data');

    const createdUsers = {};
    for (const user of USERS) {
      const id = randomUUID();
      const hashedPassword = await bcrypt.hash(user.password, 12);
      await client.query(
        `INSERT INTO users (id, name, email, password, role, phone, subjects, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE)`,
        [
          id,
          user.name,
          user.email.toLowerCase(),
          hashedPassword,
          user.role,
          user.phone || null,
          user.subjects || null,
        ]
      );
      createdUsers[user.name] = id;
      console.log(`Created user: ${user.name}`);
    }

    const students = [
      {
        no: 1, name: 'Syailendra Yudha Pratama', nickname: 'Lendra',
        lmsUsername: '202401001', rentLaptop: false,
        category: 'JUNIOR', level: '3D_ANIMATOR', language: 'ID',
        teacherId: createdUsers['Eileen Cynthia Mark'], teacherName: 'Eileen Cynthia Mark',
        lessonDay1: 'Sabtu', lessonTime1: '10:00', frequency: 'ONCE',
        projectType: 'Blender', projectTitle: 'Robot Character',
        ptmDone: true, status: 'active',
        progressNotes: [
          { date: new Date('2024-03-10'), note: 'Sudah bisa membuat basic 3D object', teacherId: createdUsers['Eileen Cynthia Mark'] },
          { date: new Date('2024-04-15'), note: 'Progress bagus, sudah mulai animasi', teacherId: createdUsers['Eileen Cynthia Mark'] },
        ],
      },
      {
        no: 2, name: 'Faeyza Naeemullah Afif', nickname: 'Faeyza',
        lmsUsername: '202401002', rentLaptop: true,
        category: 'KIDS', level: 'CODING_XPLORER_1', language: 'ID',
        teacherId: createdUsers['Ellis C'], teacherName: 'Ellis C',
        lessonDay1: 'Senin', lessonTime1: '14:00', frequency: 'ONCE',
        projectType: 'Scratch', projectTitle: 'My First Game',
        ptmDone: false, status: 'active',
        progressNotes: [
          { date: new Date('2024-03-05'), note: 'Antusias belajar Scratch', teacherId: createdUsers['Ellis C'] },
        ],
      },
      {
        no: 3, name: 'Valentino Kennard', nickname: 'Valen',
        lmsUsername: '202401003', rentLaptop: false,
        category: 'KIDS', level: 'CODING_XPLORER_1', language: 'ID',
        teacherId: createdUsers['Elifele Fredrik'], teacherName: 'Elifele Fredrik',
        lessonDay1: 'Rabu', lessonTime1: '15:00', frequency: 'ONCE',
        projectType: 'Scratch', projectTitle: 'Adventure Game',
        ptmDone: true, status: 'active',
        progressNotes: [],
      },
      {
        no: 4, name: 'Achmad Habibi Rafif', nickname: 'Habibi',
        lmsUsername: '202401004', rentLaptop: true,
        category: 'KIDS', level: 'CODING_XPLORER_2', language: 'ID',
        teacherId: createdUsers['Ellis C'], teacherName: 'Ellis C',
        lessonDay1: 'Senin', lessonTime1: '14:00', frequency: 'ONCE',
        projectType: 'Scratch', ptmDone: false, status: 'active',
        progressNotes: [
          { date: new Date('2024-04-20'), note: 'Sudah memahami loop dan kondisi', teacherId: createdUsers['Ellis C'] },
          { date: new Date('2024-05-10'), note: 'Bisa membuat game sederhana sendiri', teacherId: createdUsers['Ellis C'] },
        ],
      },
      {
        no: 5, name: 'Bintang Cahya Putra', nickname: 'Bintang',
        lmsUsername: '202401005', rentLaptop: false,
        category: 'JUNIOR', level: 'ROBLOX_DEVELOPER', language: 'ID',
        teacherId: createdUsers['Elifele Fredrik'], teacherName: 'Elifele Fredrik',
        lessonDay1: 'Kamis', lessonTime1: '16:00', frequency: 'TWICE',
        lessonDay2: 'Sabtu', lessonTime2: '09:00',
        projectType: 'Roblox', projectTitle: 'Obstacle Course',
        ptmDone: true, status: 'active',
        progressNotes: [],
      },
      {
        no: 6, name: 'Keisha Amara Putri', nickname: 'Keisha',
        lmsUsername: '202401006', rentLaptop: false,
        category: 'TEENS', level: 'PYTHON_BASIC', language: 'EN',
        teacherId: createdUsers['Sandrina Bramudya'], teacherName: 'Sandrina Bramudya',
        lessonDay1: 'Jumat', lessonTime1: '15:00', frequency: 'ONCE',
        projectType: 'Python', projectTitle: 'Quiz App',
        ptmDone: false, status: 'active',
        progressNotes: [
          { date: new Date('2024-05-01'), note: 'Sudah paham OOP dasar', teacherId: createdUsers['Sandrina Bramudya'] },
        ],
      },
      {
        no: 7, name: 'Rafael Devano Wijaya', nickname: 'Rafael',
        lmsUsername: '202401007', rentLaptop: true,
        category: 'TEENS', level: 'WEB_DEVELOPER', language: 'ID',
        teacherId: createdUsers['Windu Gigih Putra Dwijaya'], teacherName: 'Windu Gigih Putra Dwijaya',
        lessonDay1: 'Selasa', lessonTime1: '14:00', frequency: 'TWICE',
        lessonDay2: 'Kamis', lessonTime2: '14:00',
        projectType: 'Web', projectTitle: 'Portfolio Website',
        ptmDone: true, status: 'active',
        progressNotes: [],
      },
      {
        no: 8, name: 'Aisha Nur Fadilah', nickname: 'Aisha',
        lmsUsername: '202401008', rentLaptop: false,
        category: 'JUNIOR', level: 'VIRTUAL_WORLD_MAKER', language: 'ID',
        teacherId: createdUsers['Ellis C'], teacherName: 'Ellis C',
        lessonDay1: 'Sabtu', lessonTime1: '13:00', frequency: 'ONCE',
        projectType: 'CoSpace', projectTitle: 'Virtual Museum',
        ptmDone: false, status: 'active',
        progressNotes: [
          { date: new Date('2024-05-22'), note: 'Bisa mengikuti lesson dengan baik', teacherId: createdUsers['Ellis C'] },
          { date: new Date('2024-06-05'), note: '40% terakhir dikerjakan sendiri di rumah', teacherId: createdUsers['Ellis C'] },
        ],
      },
    ];

    for (const student of students) {
      await insertStudent(client, student);
      console.log(`Created student: ${student.name}`);
    }

    await client.query('COMMIT');
    console.log('\nSeeding finished.');
    console.log('Admin  : admin_sukomanunggal / ADM-20251020-017');
    console.log('Teacher: TCR20251022314 / TCR20251022314');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch(error => {
  console.error(error);
  process.exit(1);
});
