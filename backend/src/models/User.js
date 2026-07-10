const bcrypt = require('bcryptjs');
const { randomUUID } = require('crypto');
const { query } = require('../db');

const mapUser = (row, { includePassword = false } = {}) => {
  if (!row) return null;

  const user = {
    _id: row.id,
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    phone: row.phone,
    subjects: row.subjects,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };

  if (includePassword) {
    user.password = row.password;
    user.comparePassword = (candidate) => bcrypt.compare(candidate, row.password);
  }

  user.toJSON = () => ({ ...user, password: undefined, comparePassword: undefined, toJSON: undefined });
  return user;
};

const normalizeEmail = (email) => email?.trim();

const User = {
  async findActiveByEmail(email) {
    const result = await query(
      'SELECT * FROM users WHERE LOWER(email) = LOWER($1) AND is_active = TRUE LIMIT 1',
      [normalizeEmail(email)]
    );
    return mapUser(result.rows[0], { includePassword: true });
  },

  async findByEmail(email) {
    const result = await query('SELECT * FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1', [normalizeEmail(email)]);
    return mapUser(result.rows[0], { includePassword: true });
  },

  async findById(id, { includePassword = false } = {}) {
    const result = await query('SELECT * FROM users WHERE id = $1 LIMIT 1', [id]);
    return mapUser(result.rows[0], { includePassword });
  },

  async findActiveTeachers() {
    const result = await query(
      "SELECT * FROM users WHERE role = 'teacher' AND is_active = TRUE ORDER BY name ASC"
    );
    return result.rows.map(row => mapUser(row));
  },

  async findActiveTeachersByIds(ids) {
    if (!ids.length) return [];
    const result = await query(
      "SELECT * FROM users WHERE id = ANY($1::uuid[]) AND role = 'teacher' AND is_active = TRUE",
      [ids]
    );
    return result.rows.map(row => mapUser(row));
  },

  async create(data) {
    const id = data.id || randomUUID();
    const password = data.password?.startsWith('$2')
      ? data.password
      : await bcrypt.hash(data.password, 12);

    const result = await query(
      `INSERT INTO users (id, name, email, password, role, phone, subjects, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, COALESCE($8, TRUE))
       RETURNING *`,
      [
        id,
        data.name,
        normalizeEmail(data.email),
        password,
        data.role,
        data.phone || null,
        data.subjects || null,
        data.isActive,
      ]
    );
    return mapUser(result.rows[0]);
  },

  async createTeacher(data) {
    return this.create({ ...data, role: 'teacher', isActive: true });
  },

  async updateTeacher(id, data) {
    const values = [
      data.name,
      normalizeEmail(data.email),
      data.phone || null,
      data.subjects || null,
      id,
    ];

    let passwordSql = '';
    if (data.password && data.password.trim()) {
      values.push(await bcrypt.hash(data.password, 12));
      passwordSql = `, password = $${values.length}`;
    }

    const result = await query(
      `UPDATE users
       SET name = $1, email = $2, phone = $3, subjects = $4, updated_at = NOW()${passwordSql}
       WHERE id = $5 AND role = 'teacher'
       RETURNING *`,
      values
    );
    return mapUser(result.rows[0]);
  },

  async softDelete(id) {
    await query('UPDATE users SET is_active = FALSE, updated_at = NOW() WHERE id = $1', [id]);
  },

  mapUser,
};

module.exports = User;
