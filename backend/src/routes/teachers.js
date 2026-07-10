const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Student = require('../models/Student');
const { adminOnly, auth } = require('../middleware/auth');

// GET /api/teachers
// Mengambil semua guru aktif lalu menghitung statistik siswa per guru.
router.get('/', auth, adminOnly, async (req, res) => {
  try {
    const teachers = await User.findActiveTeachers();
    const teachersWithStats = await Promise.all(teachers.map(async (t) => {
      const students = await Student.findByTeacherId(t._id);
      return {
        ...t,
        totalStudents: students.length,
        activeStudents: students.filter(s => s.status === 'active').length,
        ptmDone: students.filter(s => s.ptmDone).length,
        totalNotes: students.reduce((a, s) => a + (s.progressNotes?.length || 0), 0),
      };
    }));
    res.json(teachersWithStats);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/teachers/:id
// Mengambil detail satu guru beserta daftar siswa yang diajar.
router.get('/:id', auth, adminOnly, async (req, res) => {
  try {
    const teacher = await User.findById(req.params.id);
    if (!teacher) return res.status(404).json({ message: 'Not found' });
    const students = await Student.findByTeacherId(req.params.id);
    res.json({ ...teacher, students });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/teachers
// Membuat akun teacher baru setelah validasi field wajib dan username unik.
router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const { name, email, password, phone, subjects } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Nama, username, dan password wajib diisi' });
    const exists = await User.findByEmail(email);
    if (exists) return res.status(400).json({ message: 'Username sudah digunakan' });
    const teacher = await User.createTeacher({ name, email, password, phone, subjects });
    res.status(201).json(teacher);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// PUT /api/teachers/:id
// Mengubah profil teacher. Password hanya di-update bila field password diisi.
router.put('/:id', auth, adminOnly, async (req, res) => {
  try {
    const { name, email, password, phone, subjects } = req.body;
    const teacher = await User.updateTeacher(req.params.id, { name, email, password, phone, subjects });
    if (!teacher) return res.status(404).json({ message: 'Not found' });
    res.json(teacher);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// PATCH /api/teachers/:id/migrate
// Memindahkan siswa terpilih dari teacher lama ke satu atau beberapa teacher pengganti.
router.patch('/:id/migrate', auth, adminOnly, async (req, res) => {
  try {
    const assignments = Array.isArray(req.body.assignments) ? req.body.assignments : [];
    if (assignments.length === 0) return res.status(400).json({ message: 'Pilih minimal satu siswa untuk dimigrasi' });

    const grouped = assignments.reduce((acc, item) => {
      if (!item.studentId || !item.toTeacherId || item.toTeacherId === req.params.id) return acc;
      if (!acc[item.toTeacherId]) acc[item.toTeacherId] = [];
      acc[item.toTeacherId].push(item.studentId);
      return acc;
    }, {});
    const targetTeacherIds = Object.keys(grouped);
    if (targetTeacherIds.length === 0) return res.status(400).json({ message: 'Guru tujuan tidak valid' });

    const targetTeachers = await User.findActiveTeachersByIds(targetTeacherIds);
    const teacherMap = new Map(targetTeachers.map(teacher => [teacher._id.toString(), teacher]));
    let migrated = 0;
    const summary = {};

    for (const [toTeacherId, studentIds] of Object.entries(grouped)) {
      const targetTeacher = teacherMap.get(toTeacherId);
      if (!targetTeacher) continue;

      const count = await Student.migrateStudents(
        req.params.id,
        targetTeacher._id,
        studentIds,
        targetTeacher.name
      );
      migrated += count;
      summary[toTeacherId] = { count, teacherName: targetTeacher.name };
    }

    res.json({ migrated, summary });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/teachers/:id
// Soft delete teacher dengan menandai isActive false agar data historis tetap aman.
router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    await User.softDelete(req.params.id);
    res.json({ message: 'Teacher deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
