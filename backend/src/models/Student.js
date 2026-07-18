const { randomUUID } = require('crypto');
const { query } = require('../db');

const fields = {
  no: 'no',
  name: 'name',
  nickname: 'nickname',
  lmsUsername: 'lms_username',
  rentLaptop: 'rent_laptop',
  category: 'category',
  level: 'level',
  language: 'language',
  teacherId: 'teacher_id',
  teacherName: 'teacher_name',
  lessonDay1: 'lesson_day1',
  lessonTime1: 'lesson_time1',
  lessonDay2: 'lesson_day2',
  lessonTime2: 'lesson_time2',
  frequency: 'frequency',
  scratchAccount: 'scratch_account',
  scratchPassword: 'scratch_password',
  coSpaceNo: 'co_space_no',
  googleAccount: 'google_account',
  projectType: 'project_type',
  projectTitle: 'project_title',
  projectLink: 'project_link',
  ptmDone: 'ptm_done',
  ptmSchedule: 'ptm_schedule',
  status: 'status',
};

const emptyToNull = (value) => value === '' ? null : value;

const buildStudentInput = (data) => {
  const input = {};
  for (const [apiName, column] of Object.entries(fields)) {
    if (Object.prototype.hasOwnProperty.call(data, apiName)) {
      input[column] = emptyToNull(data[apiName]);
    }
  }
  return input;
};

const mapProgressNote = row => ({
  _id: row.id,
  id: row.id,
  date: row.date,
  note: row.note,
  teacherId: row.teacher_id,
  day: row.day,
  lessonNumber: row.lesson_number,
  programLevel: row.program_level,
  schedule: row.schedule,
  sourceRow: row.source_row,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const mapStudent = (row, notes = []) => {
  if (!row) return null;

  const teacherId = row.teacher_id
    ? {
        _id: row.teacher_id,
        id: row.teacher_id,
        name: row.teacher_display_name || row.teacher_name || '',
        email: row.teacher_email || '',
      }
    : null;

  return {
    _id: row.id,
    id: row.id,
    no: row.no,
    name: row.name,
    nickname: row.nickname,
    lmsUsername: row.lms_username,
    rentLaptop: row.rent_laptop,
    category: row.category,
    level: row.level,
    language: row.language,
    teacherId,
    teacherName: row.teacher_display_name || row.teacher_name || '',
    lessonDay1: row.lesson_day1,
    lessonTime1: row.lesson_time1,
    lessonDay2: row.lesson_day2,
    lessonTime2: row.lesson_time2,
    frequency: row.frequency,
    scratchAccount: row.scratch_account,
    scratchPassword: row.scratch_password,
    coSpaceNo: row.co_space_no,
    googleAccount: row.google_account,
    projectType: row.project_type,
    projectTitle: row.project_title,
    projectLink: row.project_link,
    ptmDone: row.ptm_done,
    ptmSchedule: row.ptm_schedule,
    status: row.status,
    progressNotes: notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

const studentSelect = `
  SELECT
    s.*,
    u.name AS teacher_display_name,
    u.email AS teacher_email
  FROM students s
  LEFT JOIN users u ON u.id = s.teacher_id
`;

const notesForStudents = async (studentIds) => {
  if (!studentIds.length) return new Map();

  const result = await query(
    `SELECT * FROM progress_notes
     WHERE student_id = ANY($1::uuid[])
     ORDER BY date DESC, created_at DESC`,
    [studentIds]
  );

  return result.rows.reduce((map, row) => {
    const current = map.get(row.student_id) || [];
    current.push(mapProgressNote(row));
    map.set(row.student_id, current);
    return map;
  }, new Map());
};

const Student = {
  async findAll({ teacherId } = {}) {
    const params = [];
    const where = teacherId ? 'WHERE s.teacher_id = $1' : '';
    if (teacherId) params.push(teacherId);

    const result = await query(`${studentSelect} ${where} ORDER BY s.no ASC NULLS LAST, s.name ASC`, params);
    const noteMap = await notesForStudents(result.rows.map(row => row.id));
    return result.rows.map(row => mapStudent(row, noteMap.get(row.id) || []));
  },

  async findById(id) {
    const result = await query(`${studentSelect} WHERE s.id = $1 LIMIT 1`, [id]);
    const row = result.rows[0];
    if (!row) return null;

    const noteMap = await notesForStudents([row.id]);
    return mapStudent(row, noteMap.get(row.id) || []);
  },

  async findByTeacherId(teacherId) {
    return this.findAll({ teacherId });
  },

  async create(data) {
    const input = { id: randomUUID(), ...buildStudentInput(data) };
    const columns = Object.keys(input);
    const placeholders = columns.map((_, index) => `$${index + 1}`);
    const values = Object.values(input);

    const result = await query(
      `INSERT INTO students (${columns.join(', ')})
       VALUES (${placeholders.join(', ')})
       RETURNING *`,
      values
    );
    return this.findById(result.rows[0].id);
  },

  async update(id, data) {
    const input = buildStudentInput(data);
    const columns = Object.keys(input);
    if (!columns.length) return this.findById(id);

    const setSql = columns.map((column, index) => `${column} = $${index + 2}`).join(', ');
    const values = [id, ...Object.values(input)];
    const result = await query(
      `UPDATE students SET ${setSql}, updated_at = NOW()
       WHERE id = $1
       RETURNING id`,
      values
    );
    if (!result.rows[0]) return null;
    return this.findById(result.rows[0].id);
  },

  async delete(id) {
    await query('DELETE FROM students WHERE id = $1', [id]);
  },

  async addNote(studentId, { note, date, teacherId }) {
    await query(
      `INSERT INTO progress_notes (id, student_id, date, note, teacher_id)
       VALUES ($1, $2, COALESCE($3, NOW()), $4, $5)`,
      [randomUUID(), studentId, emptyToNull(date), note, teacherId]
    );
    return this.findById(studentId);
  },

  async updateNote(studentId, noteId, { note, date }) {
    const result = await query(
      `UPDATE progress_notes
       SET note = COALESCE($3, note),
           date = COALESCE($4, date),
           updated_at = NOW()
       WHERE student_id = $1 AND id = $2
       RETURNING id`,
      [studentId, noteId, note, emptyToNull(date)]
    );
    return result.rows[0] ? this.findById(studentId) : null;
  },

  async deleteNote(studentId, noteId) {
    const result = await query(
      'DELETE FROM progress_notes WHERE student_id = $1 AND id = $2 RETURNING id',
      [studentId, noteId]
    );
    return result.rows[0] ? this.findById(studentId) : null;
  },

  async updatePTM(id, { ptmDone, ptmSchedule }) {
    return this.update(id, { ptmDone, ptmSchedule });
  },

  async migrateStudents(fromTeacherId, toTeacherId, studentIds, teacherName) {
    const result = await query(
      `UPDATE students
       SET teacher_id = $1, teacher_name = $2, updated_at = NOW()
       WHERE teacher_id = $3 AND id = ANY($4::uuid[])`,
      [toTeacherId, teacherName, fromTeacherId, studentIds]
    );
    return result.rowCount || 0;
  },
};

module.exports = Student;
