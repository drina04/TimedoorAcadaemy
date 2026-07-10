const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const { adminOnly, auth } = require('../middleware/auth');

// Helper akses siswa: teacher hanya boleh mengelola siswa yang dia ajar.
const canAccessStudent = (req, student) => {
  const teacherId = student.teacherId?._id?.toString() || student.teacherId?.toString();
  return req.user.role !== 'teacher' || teacherId === req.user.id;
};

// GET /api/students
// Admin melihat semua siswa, sedangkan teacher hanya melihat siswa miliknya.
router.get('/', auth, async (req, res) => {
  try {
    const students = await Student.findAll({
      teacherId: req.user.role === 'teacher' ? req.user.id : undefined,
    });
    res.json(students);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/students/:id
// Mengambil detail satu siswa dan menolak akses teacher bila siswa bukan miliknya.
router.get('/:id', auth, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    if (!canAccessStudent(req, student)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(student);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/students
// Membuat data siswa baru. Akses dibatasi untuk admin.
router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json(student);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// PUT /api/students/:id
// Mengubah data siswa dan mengandalkan validasi constraint PostgreSQL.
router.put('/:id', auth, adminOnly, async (req, res) => {
  try {
    const student = await Student.update(req.params.id, req.body);
    if (!student) return res.status(404).json({ message: 'Not found' });
    res.json(student);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// DELETE /api/students/:id
// Menghapus data siswa dari database.
router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    await Student.delete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/students/:id/notes
// Menambahkan catatan progres baru ke array progressNotes milik siswa.
router.post('/:id/notes', auth, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Not found' });
    if (!canAccessStudent(req, student)) return res.status(403).json({ message: 'Access denied' });
    const updated = await Student.addNote(req.params.id, {
      note: req.body.note,
      teacherId: req.user.id,
      date: req.body.date || new Date(),
    });
    res.json(updated);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/students/:id/notes/:noteId
// Mengedit catatan progres jika ada typo atau tanggal perlu diperbaiki.
router.put('/:id/notes/:noteId', auth, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Not found' });
    if (!canAccessStudent(req, student)) return res.status(403).json({ message: 'Access denied' });

    const updated = await Student.updateNote(req.params.id, req.params.noteId, {
      note: req.body.note,
      date: req.body.date,
    });
    if (!updated) return res.status(404).json({ message: 'Progress note not found' });
    res.json(updated);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// DELETE /api/students/:id/notes/:noteId
// Menghapus catatan progres yang salah atau tidak diperlukan.
router.delete('/:id/notes/:noteId', auth, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Not found' });
    if (!canAccessStudent(req, student)) return res.status(403).json({ message: 'Access denied' });

    const updated = await Student.deleteNote(req.params.id, req.params.noteId);
    if (!updated) return res.status(404).json({ message: 'Progress note not found' });
    res.json(updated);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PATCH /api/students/:id/ptm
// Mengubah status dan jadwal PTM siswa.
router.patch('/:id/ptm', auth, adminOnly, async (req, res) => {
  try {
    const student = await Student.updatePTM(req.params.id, {
      ptmDone: req.body.ptmDone,
      ptmSchedule: req.body.ptmSchedule,
    });
    res.json(student);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
