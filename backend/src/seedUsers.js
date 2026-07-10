const bcrypt = require('bcryptjs');
const { randomUUID } = require('crypto');
const { closeDb, initDb, query } = require('./db');

const ADMIN = {
  name: 'Admin Sukomanunggal',
  email: 'admin_sukomanunggal',
  password: 'ADM-20251020-017',
  role: 'admin',
  legacyEmails: ['admin@timedoor.com'],
};

const TEACHERS = [
  { name: 'Ellis C', email: 'TCR20251022314', password: 'TCR20251022314', role: 'teacher', subjects: 'Scratch, Python', legacyNames: ['Ms. Ellis'] },
  { name: 'Steven Radityo Haryono', email: 'TCR20251022315', password: 'TCR20251022315', role: 'teacher', subjects: '', legacyNames: [] },
  { name: 'Windu Gigih Putra Dwijaya', email: 'TCR20251022313', password: 'TCR20251022313', role: 'teacher', subjects: 'Web, JavaScript', legacyNames: ['Mr. Windu'] },
  { name: 'Elifele Fredrik', email: 'TCR20251022317', password: 'TCR20251022317', role: 'teacher', subjects: 'Roblox, Coding', legacyNames: ['Mr. Life'] },
  { name: 'Eileen Cynthia Mark', email: 'TCR20251022318', password: 'TCR20251022318', role: 'teacher', subjects: '3D, Blender', legacyNames: ['Ms. Eileen'] },
  { name: 'Brivio Darren', email: 'TCR20251022325', password: 'TCR20251022325', role: 'teacher', subjects: '', legacyNames: [] },
  { name: 'Marc Oliver Silas', email: 'TCR20251022326', password: 'TCR20251022326', role: 'teacher', subjects: '', legacyNames: [] },
  { name: 'Adriano Emmanuel', email: 'TCR20251101001', password: 'TCR20251101001', role: 'teacher', subjects: '', legacyNames: [] },
  { name: 'Trevor Jesse', email: 'TCR20251128073', password: 'TCR20251128073', role: 'teacher', subjects: '', legacyNames: [] },
  { name: 'Mansur Firmansah', email: 'TCR20251203003', password: 'TCR20251203003', role: 'teacher', subjects: '', legacyNames: [] },
  { name: 'Sandrina Bramudya', email: 'TCR20260126041', password: 'TCR20260126041', role: 'teacher', subjects: 'AI, Python', legacyNames: ['Ms. Laila'] },
  { name: 'Vincent Marcelo Pranoto', email: 'TCR20260504002', password: 'TCR20260504002', role: 'teacher', subjects: '', legacyNames: [] },
  { name: 'Franco Jackson Chandra', email: 'TCR20260504003', password: 'TCR20260504003', role: 'teacher', subjects: '', legacyNames: [] },
  { name: 'Rayhan Ramadhani Hendra Atmadja', email: 'TCR20260608018', password: 'TCR20260608018', role: 'teacher', subjects: '', legacyNames: [] },
];

const findUser = async (user) => {
  const emails = [user.email, ...(user.legacyEmails || [])];
  const names = [user.name, ...(user.legacyNames || [])];
  const result = await query(
    `SELECT *
     FROM users
     WHERE role = $1
       AND (LOWER(email) = ANY($2::text[]) OR name = ANY($3::text[]))
     ORDER BY CASE WHEN LOWER(email) = LOWER($4) THEN 0 ELSE 1 END
     LIMIT 1`,
    [user.role, emails.map(email => email.toLowerCase()), names, user.email]
  );
  return result.rows[0];
};

const upsertUser = async (user) => {
  const existing = await findUser(user);
  const password = await bcrypt.hash(user.password, 12);

  if (existing) {
    const result = await query(
      `UPDATE users
       SET name = $1, email = $2, password = $3, subjects = $4, is_active = TRUE, updated_at = NOW()
       WHERE id = $5
       RETURNING id`,
      [user.name, user.email, password, user.subjects || null, existing.id]
    );
    return result.rows[0].id;
  }

  const id = randomUUID();
  await query(
    `INSERT INTO users (id, name, email, password, role, subjects, is_active)
     VALUES ($1, $2, $3, $4, $5, $6, TRUE)`,
    [id, user.name, user.email, password, user.role, user.subjects || null]
  );
  return id;
};

const seedUsers = async () => {
  await initDb();
  await upsertUser(ADMIN);

  for (const teacher of TEACHERS) {
    const teacherId = await upsertUser(teacher);
    await query(
      `UPDATE students
       SET teacher_name = $1, updated_at = NOW()
       WHERE teacher_id = $2 OR teacher_name = ANY($3::text[])`,
      [teacher.name, teacherId, teacher.legacyNames]
    );
  }

  console.log(`Seeded ${TEACHERS.length} teachers and admin login.`);
};

if (require.main === module) {
  seedUsers()
    .catch(error => {
      console.error(error);
      process.exitCode = 1;
    })
    .finally(closeDb);
}

module.exports = { seedUsers };
