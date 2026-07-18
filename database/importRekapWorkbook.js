'use strict';

const { createHash, randomBytes, randomUUID } = require('crypto');
const path = require('path');
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');
const XLSX = require('xlsx');

require('dotenv').config();
require('dotenv').config({ path: path.resolve(__dirname, '../backend/.env') });

const SOURCE_PREFIX = 'rekap-2026-01-01_2026-07-18';
const REQUIRED_SHEETS = ['Daftar Guru & Murid', 'Detail Pertemuan'];

const TEACHERS = {
  'Mr Bima': { name: 'Bima', email: 'import_mr_bima_2026', subjects: '' },
  'Mr Vio': { name: 'Brivio Darren', email: 'TCR20251022325', subjects: '' },
  'Mr. Life': { name: 'Elifele Fredrik', email: 'TCR20251022317', subjects: 'Roblox, Coding' },
  'Mr. Mansur': { name: 'Mansur Firmansah', email: 'TCR20251203003', subjects: '' },
  'Mr. Marc': { name: 'Marc Oliver Silas', email: 'TCR20251022326', subjects: '' },
  'Mr. Noel': { name: 'Noel', email: 'import_mr_noel_2026', subjects: '' },
  'Mr. Rayhan': { name: 'Rayhan Ramadhani Hendra Atmadja', email: 'TCR20260608018', subjects: '' },
  'Mr. Steven': { name: 'Steven Radityo Haryono', email: 'TCR20251022315', subjects: '' },
  'Mr. Trevor': { name: 'Trevor Jesse', email: 'TCR20251128073', subjects: '' },
  'Mr. Windu': { name: 'Windu Gigih Putra Dwijaya', email: 'TCR20251022313', subjects: 'Web, JavaScript' },
  'Ms. Eileen': { name: 'Eileen Cynthia Mark', email: 'TCR20251022318', subjects: '3D, Blender' },
  'Ms. Ellis': { name: 'Ellis C', email: 'TCR20251022314', subjects: 'Scratch, Python' },
};

const MONTHS = {
  january: 1,
  february: 2,
  march: 3,
  april: 4,
  may: 5,
  june: 6,
  july: 7,
  august: 8,
  september: 9,
  october: 10,
  november: 11,
  december: 12,
};

const DAYS = {
  monday: 'Senin',
  tuesday: 'Selasa',
  wednesday: 'Rabu',
  thursday: 'Kamis',
  friday: 'Jumat',
  saturday: 'Sabtu',
  sunday: 'Minggu',
  'mon - fri': 'Senin-Jumat',
};

const DAY_BY_INDEX = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

const normalize = value => String(value ?? '').trim().replace(/\s+/g, ' ');
const normalizeKey = value => normalize(value).toLocaleLowerCase('id-ID');
const compactHash = value => createHash('sha1').update(normalizeKey(value)).digest('hex').slice(0, 16);
const sourceKeyForStudent = displayName => SOURCE_PREFIX + ':student:' + compactHash(displayName);

const parseDisplayedName = displayName => {
  const value = normalize(displayName);
  const match = value.match(/^(.*?)(?:\s+\(([^()]*)\))?$/);
  return {
    name: normalize(match?.[1] || value),
    nickname: normalize(match?.[2] || '') || null,
  };
};

const parseDisplayDate = value => {
  const text = normalize(value);
  let match = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (match) return text;

  match = text.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  if (match) {
    const month = MONTHS[match[2].toLowerCase()];
    if (!month) return null;
    return [match[3], String(month).padStart(2, '0'), String(Number(match[1])).padStart(2, '0')].join('-');
  }

  match = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (match) {
    return [match[3], String(Number(match[2])).padStart(2, '0'), String(Number(match[1])).padStart(2, '0')].join('-');
  }

  return null;
};

const dayForDate = date => {
  const [year, month, day] = date.split('-').map(Number);
  return DAY_BY_INDEX[new Date(Date.UTC(year, month - 1, day, 12)).getUTCDay()];
};

const parseSchedule = value => {
  const raw = normalize(value);
  const parts = raw.split(/\s*\|\s*/).filter(Boolean);
  const parsed = parts.slice(0, 2).map(part => {
    const match = part.match(/^(.+?)\s+(\d{1,2})[.:](\d{2})\s*-\s*(\d{1,2})[.:](\d{2})$/);
    if (!match) return { raw: part, day: part, time: null, valid: false };
    const dayKey = normalizeKey(match[1]);
    return {
      raw: part,
      day: DAYS[dayKey] || normalize(match[1]),
      time: String(Number(match[2])).padStart(2, '0') + ':' + match[3],
      valid: true,
    };
  });

  return {
    raw,
    lessonDay1: parsed[0]?.day || null,
    lessonTime1: parsed[0]?.time || null,
    lessonDay2: parsed[1]?.day || null,
    lessonTime2: parsed[1]?.time || null,
    frequency: parsed.length > 1 ? 'TWICE' : 'ONCE',
    invalidParts: parsed.filter(item => !item.valid).map(item => item.raw),
    extraParts: Math.max(0, parts.length - 2),
  };
};

const categoryFor = (rawCategory, program) => {
  const tokens = String(rawCategory || '')
    .toUpperCase()
    .split(/\s+/)
    .filter(Boolean);
  const valid = tokens.filter(value => ['KIDS', 'JUNIOR', 'TEENS'].includes(value));
  if (valid.length) {
    return { category: valid[valid.length - 1], status: 'active', inferred: false };
  }

  const level = String(program || '').toUpperCase();
  let category = 'KIDS';
  if (/3D|VIRTUAL WORLD|WEB DESIGNER|LITTLE PROGRAMMER/.test(level)) category = 'JUNIOR';
  if (/WEB DEV|ANDROID|\bJS\b|AI|DATA SCIENCE|MACHINE LEARNING|COMPUTER VISION/.test(level)) category = 'TEENS';
  return { category, status: 'inactive', inferred: true };
};

const sheetRows = (workbook, sheetName) => {
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) throw new Error('Sheet wajib tidak ditemukan: ' + sheetName);
  return XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    defval: '',
    raw: false,
  });
};

const parseWorkbook = filePath => {
  const workbook = XLSX.readFile(filePath, { cellDates: true });
  const missingSheets = REQUIRED_SHEETS.filter(name => !workbook.SheetNames.includes(name));
  if (missingSheets.length) throw new Error('Sheet wajib tidak ditemukan: ' + missingSheets.join(', '));

  const assignmentRows = sheetRows(workbook, 'Daftar Guru & Murid')
    .slice(4)
    .filter(row => normalize(row[1]) && normalize(row[2]));
  const detailRows = sheetRows(workbook, 'Detail Pertemuan')
    .slice(4)
    .filter(row => normalize(row[1]) && normalize(row[2]) && normalize(row[4]));

  const diagnostics = {
    unknownTeachers: new Set(),
    invalidAssignmentDates: [],
    invalidNoteDates: [],
    blankNotes: [],
    missingStudents: [],
    duplicateNoteNumbers: [],
    dayMismatches: [],
    scheduleFailures: [],
    extraScheduleParts: [],
  };

  const assignments = assignmentRows.map((row, index) => {
    const teacherAlias = normalize(row[1]);
    const displayName = normalize(row[2]);
    const firstDate = parseDisplayDate(row[8]);
    const lastDate = parseDisplayDate(row[9]);
    const schedule = parseSchedule(row[6]);

    if (!TEACHERS[teacherAlias]) diagnostics.unknownTeachers.add(teacherAlias);
    if (!firstDate || !lastDate) diagnostics.invalidAssignmentDates.push(index + 5);
    if (schedule.invalidParts.length) {
      diagnostics.scheduleFailures.push({ student: displayName, schedule: schedule.raw });
    }
    if (schedule.extraParts) {
      diagnostics.extraScheduleParts.push({ student: displayName, schedule: schedule.raw });
    }

    return {
      order: index + 1,
      teacherAlias,
      displayName,
      program: normalize(row[3]),
      rawCategory: normalize(row[4]),
      language: normalize(row[5]).toUpperCase() === 'EN' ? 'EN' : 'ID',
      schedule,
      meetingCount: Number(row[7]) || 0,
      firstDate,
      lastDate,
    };
  });

  const assignmentGroups = new Map();
  for (const assignment of assignments) {
    const key = normalizeKey(assignment.displayName);
    if (!assignmentGroups.has(key)) assignmentGroups.set(key, []);
    assignmentGroups.get(key).push(assignment);
  }

  const students = [];
  const studentByDisplay = new Map();
  let studentNo = 1;
  for (const [key, group] of assignmentGroups.entries()) {
    const current = [...group].sort((left, right) => {
      const dateOrder = String(left.lastDate).localeCompare(String(right.lastDate));
      return dateOrder || left.order - right.order;
    }).at(-1);
    const parsedName = parseDisplayedName(current.displayName);
    const classification = categoryFor(current.rawCategory, current.program);
    const student = {
      no: studentNo++,
      sourceKey: sourceKeyForStudent(current.displayName),
      lmsUsername: 'rekap2026_' + compactHash(current.displayName),
      displayName: current.displayName,
      name: parsedName.name,
      nickname: parsedName.nickname,
      teacherAlias: current.teacherAlias,
      category: classification.category,
      categoryInferred: classification.inferred,
      status: classification.status,
      level: current.program || 'UNKNOWN',
      language: current.language,
      lessonDay1: current.schedule.lessonDay1,
      lessonTime1: current.schedule.lessonTime1,
      lessonDay2: current.schedule.lessonDay2,
      lessonTime2: current.schedule.lessonTime2,
      frequency: current.schedule.frequency,
      assignments: group,
    };
    students.push(student);
    studentByDisplay.set(key, student);
  }

  const seenNoteNumbers = new Set();
  const notes = detailRows.map((row, index) => {
    const number = Number(row[0]);
    const teacherAlias = normalize(row[1]);
    const displayName = normalize(row[2]);
    const day = normalize(row[3]);
    const date = parseDisplayDate(row[4]);
    const note = String(row[10] || '').trim();
    const sourceRow = Number(row[13]) || null;
    const student = studentByDisplay.get(normalizeKey(displayName));

    if (!TEACHERS[teacherAlias]) diagnostics.unknownTeachers.add(teacherAlias);
    if (!date) diagnostics.invalidNoteDates.push(index + 5);
    if (!note) diagnostics.blankNotes.push(index + 5);
    if (!student) diagnostics.missingStudents.push(displayName);
    if (seenNoteNumbers.has(number)) diagnostics.duplicateNoteNumbers.push(number);
    seenNoteNumbers.add(number);
    if (date && normalizeKey(dayForDate(date)) !== normalizeKey(day)) {
      diagnostics.dayMismatches.push({ row: index + 5, date, workbookDay: day, expectedDay: dayForDate(date) });
    }

    return {
      sourceKey: SOURCE_PREFIX + ':note:' + number,
      studentSourceKey: student?.sourceKey || null,
      teacherAlias,
      date,
      dateTime: date ? date + 'T12:00:00+07:00' : null,
      day,
      lessonNumber: normalize(row[5]),
      programLevel: normalize(row[6]),
      schedule: normalize(row[9]),
      note,
      sourceRow,
    };
  });

  const summary = {
    sourceFile: path.basename(filePath),
    teachers: new Set(assignments.map(item => item.teacherAlias)).size,
    assignmentRows: assignments.length,
    uniqueStudents: students.length,
    multiTeacherStudents: students.filter(student => student.assignments.length > 1).length,
    meetingNotes: notes.length,
    assignmentMeetingTotal: assignments.reduce((sum, item) => sum + item.meetingCount, 0),
    inferredCategories: students.filter(student => student.categoryInferred).length,
    inactiveStudents: students.filter(student => student.status === 'inactive').length,
    scheduleParseWarnings: diagnostics.scheduleFailures.length,
    extraScheduleWarnings: diagnostics.extraScheduleParts.length,
    fatalDiagnostics: {
      unknownTeachers: [...diagnostics.unknownTeachers],
      invalidAssignmentDates: diagnostics.invalidAssignmentDates,
      invalidNoteDates: diagnostics.invalidNoteDates,
      blankNotes: diagnostics.blankNotes,
      missingStudents: diagnostics.missingStudents,
      duplicateNoteNumbers: diagnostics.duplicateNoteNumbers,
      dayMismatches: diagnostics.dayMismatches,
    },
  };

  return {
    teachers: [...new Set(assignments.map(item => item.teacherAlias))],
    students,
    notes,
    diagnostics,
    summary,
  };
};

const assertSafeToImport = data => {
  const fatal = data.summary.fatalDiagnostics;
  const failures = Object.entries(fatal).filter(([, value]) => value.length);
  if (data.summary.assignmentMeetingTotal !== data.summary.meetingNotes) {
    failures.push(['meetingTotalMismatch', [data.summary.assignmentMeetingTotal, data.summary.meetingNotes]]);
  }
  if (failures.length) {
    throw new Error('Dry-run menemukan masalah fatal: ' + JSON.stringify(Object.fromEntries(failures)));
  }
};

const ensureSchema = async client => {
  const statements = [
    'ALTER TABLE students ADD COLUMN IF NOT EXISTS source_key TEXT',
    'ALTER TABLE progress_notes ADD COLUMN IF NOT EXISTS day TEXT',
    'ALTER TABLE progress_notes ADD COLUMN IF NOT EXISTS lesson_number TEXT',
    'ALTER TABLE progress_notes ADD COLUMN IF NOT EXISTS program_level TEXT',
    'ALTER TABLE progress_notes ADD COLUMN IF NOT EXISTS schedule TEXT',
    'ALTER TABLE progress_notes ADD COLUMN IF NOT EXISTS source_row INTEGER',
    'ALTER TABLE progress_notes ADD COLUMN IF NOT EXISTS source_key TEXT',
    'CREATE UNIQUE INDEX IF NOT EXISTS idx_students_source_key ON students(source_key)',
    'CREATE UNIQUE INDEX IF NOT EXISTS idx_progress_notes_source_key ON progress_notes(source_key)',
  ];
  for (const statement of statements) await client.query(statement);
};

const ensureTeachers = async (client, aliases) => {
  const teacherIds = new Map();
  const created = [];

  for (const alias of aliases) {
    const teacher = TEACHERS[alias];
    const candidateNames = [teacher.name, alias].map(normalizeKey);
    const existing = await client.query(
      [
        'SELECT id, name, email FROM users',
        "WHERE role = 'teacher'",
        'AND (LOWER(email) = LOWER($1) OR LOWER(name) = ANY($2::text[]))',
        'ORDER BY CASE WHEN LOWER(email) = LOWER($1) THEN 0 ELSE 1 END',
        'LIMIT 1',
      ].join(' '),
      [teacher.email, candidateNames]
    );

    let id = existing.rows[0]?.id;
    if (id) {
      await client.query(
        [
          'UPDATE users SET is_active = TRUE,',
          "subjects = CASE WHEN subjects IS NULL OR subjects = '' THEN $2 ELSE subjects END,",
          'updated_at = NOW() WHERE id = $1',
        ].join(' '),
        [id, teacher.subjects || null]
      );
    } else {
      id = randomUUID();
      const generatedPassword = randomBytes(32).toString('hex');
      const passwordHash = await bcrypt.hash(generatedPassword, 12);
      await client.query(
        [
          'INSERT INTO users (id, name, email, password, role, subjects, is_active)',
          "VALUES ($1, $2, $3, $4, 'teacher', $5, TRUE)",
        ].join(' '),
        [id, teacher.name, teacher.email, passwordHash, teacher.subjects || null]
      );
      created.push({ alias, name: teacher.name, username: teacher.email, passwordResetRequired: true });
    }
    teacherIds.set(alias, id);
  }

  return { teacherIds, created };
};

const upsertStudent = async (client, student, teacherId) => {
  let existing = await client.query(
    'SELECT id FROM students WHERE source_key = $1 LIMIT 1',
    [student.sourceKey]
  );

  if (!existing.rows[0]) {
    existing = await client.query(
      'SELECT id FROM students WHERE LOWER(TRIM(name)) = LOWER(TRIM($1)) LIMIT 2',
      [student.name]
    );
  }

  const values = [
    student.sourceKey,
    student.no,
    student.name,
    student.nickname,
    student.category,
    student.level,
    student.language,
    teacherId,
    TEACHERS[student.teacherAlias].name,
    student.lessonDay1,
    student.lessonTime1,
    student.lessonDay2,
    student.lessonTime2,
    student.frequency,
    student.status,
  ];

  if (existing.rows.length === 1) {
    const id = existing.rows[0].id;
    await client.query(
      [
        'UPDATE students SET source_key = $1, no = $2, name = $3, nickname = $4,',
        'category = $5, level = $6, language = $7, teacher_id = $8, teacher_name = $9,',
        'lesson_day1 = $10, lesson_time1 = $11, lesson_day2 = $12, lesson_time2 = $13,',
        'frequency = $14, status = $15, updated_at = NOW() WHERE id = $16',
      ].join(' '),
      [...values, id]
    );
    return id;
  }

  const id = randomUUID();
  await client.query(
    [
      'INSERT INTO students (',
      'id, source_key, no, name, nickname, lms_username, rent_laptop, category, level, language,',
      'teacher_id, teacher_name, lesson_day1, lesson_time1, lesson_day2, lesson_time2, frequency,',
      'ptm_done, status',
      ') VALUES (',
      '$1, $2, $3, $4, $5, $6, FALSE, $7, $8, $9,',
      '$10, $11, $12, $13, $14, $15, $16, FALSE, $17',
      ')',
    ].join(' '),
    [
      id,
      student.sourceKey,
      student.no,
      student.name,
      student.nickname,
      student.lmsUsername,
      student.category,
      student.level,
      student.language,
      teacherId,
      TEACHERS[student.teacherAlias].name,
      student.lessonDay1,
      student.lessonTime1,
      student.lessonDay2,
      student.lessonTime2,
      student.frequency,
      student.status,
    ]
  );
  return id;
};

const upsertNotes = async (client, notes, studentIds, teacherIds) => {
  const rows = notes.map(note => ({
    id: randomUUID(),
    source_key: note.sourceKey,
    student_id: studentIds.get(note.studentSourceKey),
    date: note.dateTime,
    note: note.note,
    teacher_id: teacherIds.get(note.teacherAlias),
    day: note.day,
    lesson_number: note.lessonNumber,
    program_level: note.programLevel,
    schedule: note.schedule,
    source_row: note.sourceRow,
  }));

  const batchSize = 250;
  for (let index = 0; index < rows.length; index += batchSize) {
    const batch = rows.slice(index, index + batchSize);
    await client.query(
      [
        'INSERT INTO progress_notes (',
        'id, source_key, student_id, date, note, teacher_id, day, lesson_number,',
        'program_level, schedule, source_row',
        ')',
        'SELECT item.id, item.source_key, item.student_id, item.date, item.note,',
        'item.teacher_id, item.day, item.lesson_number, item.program_level,',
        'item.schedule, item.source_row',
        'FROM jsonb_to_recordset($1::jsonb) AS item(',
        'id uuid, source_key text, student_id uuid, date timestamptz, note text,',
        'teacher_id uuid, day text, lesson_number text, program_level text,',
        'schedule text, source_row integer',
        ')',
        'ON CONFLICT (source_key) DO UPDATE SET',
        'student_id = EXCLUDED.student_id, date = EXCLUDED.date, note = EXCLUDED.note,',
        'teacher_id = EXCLUDED.teacher_id, day = EXCLUDED.day,',
        'lesson_number = EXCLUDED.lesson_number, program_level = EXCLUDED.program_level,',
        'schedule = EXCLUDED.schedule, source_row = EXCLUDED.source_row, updated_at = NOW()',
      ].join(' '),
      [JSON.stringify(batch)]
    );
  }
};

const importData = async data => {
  const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.PG_CONNECTION_STRING;
  if (!databaseUrl) throw new Error('DATABASE_URL wajib diisi untuk --apply');

  const sslEnabled = process.env.DATABASE_SSL === 'true' || process.env.PGSSLMODE === 'require';
  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: sslEnabled ? { rejectUnauthorized: false } : undefined,
  });
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    await ensureSchema(client);
    const { teacherIds, created } = await ensureTeachers(client, data.teachers);

    const studentIds = new Map();
    for (const student of data.students) {
      const studentId = await upsertStudent(client, student, teacherIds.get(student.teacherAlias));
      studentIds.set(student.sourceKey, studentId);
    }

    await upsertNotes(client, data.notes, studentIds, teacherIds);

    const sourceKeys = data.notes.map(note => note.sourceKey);
    const stale = await client.query(
      'DELETE FROM progress_notes WHERE source_key LIKE $1 AND NOT (source_key = ANY($2::text[]))',
      [SOURCE_PREFIX + ':note:%', sourceKeys]
    );

    const studentCount = await client.query(
      'SELECT COUNT(*)::int AS count FROM students WHERE source_key LIKE $1',
      [SOURCE_PREFIX + ':student:%']
    );
    const noteCount = await client.query(
      'SELECT COUNT(*)::int AS count FROM progress_notes WHERE source_key LIKE $1',
      [SOURCE_PREFIX + ':note:%']
    );
    const teacherCount = await client.query(
      'SELECT COUNT(*)::int AS count FROM users WHERE id = ANY($1::uuid[])',
      [[...teacherIds.values()]]
    );

    await client.query('COMMIT');
    return {
      teachers: teacherCount.rows[0].count,
      students: studentCount.rows[0].count,
      meetingNotes: noteCount.rows[0].count,
      staleNotesRemoved: stale.rowCount,
      createdTeacherAccounts: created,
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
};

const readArgs = argv => {
  const args = [...argv];
  const apply = args.includes('--apply');
  const fileFlag = args.indexOf('--file');
  const file = fileFlag >= 0 ? args[fileFlag + 1] : args.find(arg => !arg.startsWith('--'));
  if (!file) {
    throw new Error('Gunakan: npm run import:rekap -- --file <workbook.xlsx> [--apply]');
  }
  return { apply, file: path.resolve(file) };
};

const main = async () => {
  const options = readArgs(process.argv.slice(2));
  const data = parseWorkbook(options.file);
  console.log(JSON.stringify({ mode: options.apply ? 'apply' : 'dry-run', ...data.summary }, null, 2));
  assertSafeToImport(data);

  if (!options.apply) {
    console.log('Dry-run berhasil. Tambahkan --apply untuk menulis ke database.');
    return;
  }

  const result = await importData(data);
  console.log(JSON.stringify({ importResult: result }, null, 2));
};

if (require.main === module) {
  main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = { parseWorkbook, assertSafeToImport };
