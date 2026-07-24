import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../hooks/useAuth';
import { isApiEnabled, studentsAPI, teachersAPI } from '../utils/api';
import { db, LEVELS } from '../utils/mockData';
import { exportStudentsToExcel, exportStudentsToPDF } from '../utils/exportStudents';
import StudentModal from '../components/admin/StudentModal';
import ProgressNoteModal from '../components/teacher/ProgressNoteModal';

// Badge level mengambil label dan warna dari konfigurasi LEVELS.
const LevelBadge = ({ levelValue }) => {
  const { t } = useTranslation();
  const level = LEVELS.find(item => item.value === levelValue);
  const colors = { purple: '#4B645B', blue: '#277E93', green: '#036F00', yellow: '#715E00', pink: '#AA371C' };
  const color = colors[level?.color] || '#5D6152';

  return (
    <span style={{
      display: 'inline-block', padding: '3px 8px', borderRadius: '99px', fontSize: '0.7rem',
      fontWeight: 700, background: `${color}18`, color, border: `1px solid ${color}40`,
      maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
    }}>
      {t(`levels.${levelValue}`, { defaultValue: level?.label || levelValue })}
    </span>
  );
};

// Badge kategori untuk membedakan Kids, Junior, dan Teens.
const CatBadge = ({ category }) => {
  const { t } = useTranslation();
  const colors = { KIDS: '#036F00', JUNIOR: '#277E93', TEENS: '#4B645B' };
  const labels = {
    KIDS: t('kids'),
    JUNIOR: t('junior'),
    TEENS: t('teens'),
  };
  const color = colors[category] || '#999';
  const label = labels[category] || category;
  const labelParts = label.match(/^(.+?)\s*\((.+)\)$/);
  const categoryName = labelParts?.[1] || label;
  const ageRange = labelParts?.[2]?.replace(/(\d)-(\d)/g, '$1\u2013$2');

  return (
    <span className="student-category-badge" style={{ background: `${color}15`, borderColor: `${color}35`, color }}>
      <span>{categoryName}</span>
      {ageRange && <span className="student-category-age">{ageRange}</span>}
    </span>
  );
};

// Modal detail siswa: menampilkan data lengkap, project, PTM, dan riwayat catatan.
const StudentDetailModal = ({ student, onClose, onAddNote, currentUser, onEdit }) => {
  const { t, i18n } = useTranslation();
  if (!student) return null;

  const locale = (i18n.language || '').startsWith('en') ? 'en-US' : 'id-ID';
  const dayLabel = (day) => day ? t(`days.${day}`, { defaultValue: day }) : '';
  const formatDate = (value) => new Date(value).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
  const languageLabel = student.language === 'ID'
    ? `ID - ${t('indonesianLanguage')}`
    : `EN - ${t('englishLanguage')}`;

  const infoItems = [
    { label: t('category'), value: <CatBadge category={student.category} /> },
    { label: t('level'), value: <LevelBadge levelValue={student.level} /> },
    { label: t('language'), value: languageLabel },
    { label: t('teacher'), value: student.teacherName || '-' },
    { label: t('schedule'), value: student.lessonDay1 ? `${dayLabel(student.lessonDay1)} ${student.lessonTime1}` : '-' },
    { label: t('frequency'), value: student.frequency === 'ONCE' ? t('once') : t('twice') },
    { label: t('laptopRental'), value: student.rentLaptop ? t('yes') : t('no') },
    {
      label: t('status'),
      value: (
        <span style={{ color: student.status === 'active' ? '#036F00' : '#AA371C', fontWeight: 700 }}>
          {student.status === 'active' ? t('active') : t('inactive')}
        </span>
      ),
    },
  ];

  return (
    <div className="modal-overlay" onClick={event => event.target === event.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: '700px' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '44px', height: '44px', borderRadius: '12px',
              background: 'linear-gradient(135deg, #036F00, #3EE72D)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 900, fontSize: '1.2rem',
            }}>{(student.nickname || student.name).charAt(0)}</div>
            <div>
              <h2 style={{ fontWeight: 900, fontSize: '1.05rem', color: 'var(--text-primary)', margin: 0 }}>
                {student.name}
              </h2>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {student.nickname && `"${student.nickname}" ${'\u00B7'} `}{student.lmsUsername}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {currentUser?.role === 'admin' && (
              <button onClick={() => { onClose(); onEdit(student); }} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>edit</span>
                {t('edit')}
              </button>
            )}
            <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.3rem', cursor: 'pointer', color: 'var(--text-muted)' }}>&times;</button>
          </div>
        </div>

        <div className="modal-body">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
            {infoItems.map(item => (
              <div key={item.label} style={{ background: 'var(--bg-secondary)', borderRadius: '10px', padding: '10px 14px', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>{item.label}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: 600 }}>{item.value}</div>
              </div>
            ))}
          </div>

          {(student.scratchAccount || student.coSpaceNo || student.googleAccount) && (
            <div style={{ background: 'var(--bg-secondary)', borderRadius: '12px', padding: '14px', border: '1px solid var(--border)', marginBottom: '16px' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>{t('accounts')}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {student.scratchAccount && <span style={{ fontSize: '0.78rem', background: 'rgba(253,212,0,0.18)', color: '#715E00', padding: '4px 10px', borderRadius: '99px', fontWeight: 700 }}>Scratch: {student.scratchAccount}</span>}
                {student.coSpaceNo && <span style={{ fontSize: '0.78rem', background: 'rgba(39,126,147,0.12)', color: '#277E93', padding: '4px 10px', borderRadius: '99px', fontWeight: 700 }}>CoSpace: {student.coSpaceNo}</span>}
                {student.googleAccount && <span style={{ fontSize: '0.78rem', background: 'rgba(170,55,28,0.12)', color: '#AA371C', padding: '4px 10px', borderRadius: '99px', fontWeight: 700 }}>{student.googleAccount}</span>}
              </div>
            </div>
          )}

          {student.projectType && (
            <div style={{ background: 'var(--bg-secondary)', borderRadius: '12px', padding: '14px', border: '1px solid var(--border)', marginBottom: '16px' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' }}>{t('finalProject')}</div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9rem' }}>{student.projectTitle || t('projectUntitled')}</span>
                <span style={{ fontSize: '0.75rem', background: 'var(--badge-bg)', color: 'var(--accent)', padding: '3px 8px', borderRadius: '99px', fontWeight: 700 }}>{student.projectType}</span>
                {student.projectLink && (
                  <a href={student.projectLink} target="_blank" rel="noreferrer" style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 700 }}>{t('viewProject')}</a>
                )}
              </div>
            </div>
          )}

          <div style={{ background: student.ptmDone ? 'rgba(3,111,0,0.08)' : 'rgba(253,212,0,0.12)', borderRadius: '12px', padding: '14px', border: `1px solid ${student.ptmDone ? 'rgba(3,111,0,0.2)' : 'rgba(253,212,0,0.34)'}`, marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: student.ptmDone ? '#036F00' : '#715E00', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {student.ptmDone ? t('ptmCompletedLong') : t('ptmPendingLong')}
                </div>
                {student.ptmSchedule && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>{t('dateLabel')}: {formatDate(student.ptmSchedule)}</div>}
              </div>
              <span className="material-symbols-outlined" style={{ color: student.ptmDone ? '#036F00' : '#715E00' }}>{student.ptmDone ? 'event_available' : 'event'}</span>
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                {t('progress')} ({student.progressNotes?.length || 0})
              </div>
              <button onClick={() => onAddNote(student)} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.78rem' }}>
                {t('manageNotes')}
              </button>
            </div>
            {student.progressNotes?.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '250px', overflowY: 'auto' }}>
                {[...student.progressNotes].reverse().map(progressNote => (
                  <div key={progressNote.id} style={{
                    background: 'var(--bg-secondary)', borderRadius: '10px', padding: '12px',
                    border: '1px solid var(--border)', position: 'relative',
                  }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--accent)', fontWeight: 700, marginBottom: '5px' }}>
                      {formatDate(progressNote.date)}
                    </div>
                    <div style={{ fontSize: '0.83rem', color: 'var(--text-primary)', lineHeight: 1.6 }}>{progressNote.note}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                {t('noProgressNotes')}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StudentsPage = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filterLevel, setFilterLevel] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterTeacher, setFilterTeacher] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editStudent, setEditStudent] = useState(null);
  const [detailStudent, setDetailStudent] = useState(null);
  const [noteStudent, setNoteStudent] = useState(null);

  // Memuat siswa sesuai role: API bila aktif, mock bila mode demo.
  const loadStudents = useCallback(async () => {
    try {
      setError('');
      if (isApiEnabled()) {
        const [studentData, teacherData] = await Promise.all([
          studentsAPI.getAll(),
          user.role === 'admin' ? teachersAPI.getAll() : Promise.resolve([]),
        ]);
        setStudents(studentData);
        setTeachers(teacherData);
        return;
      }

      const all = user.role === 'admin' ? db.getStudents() : db.getStudentsByTeacher(user.id);
      setStudents(all);
      setTeachers(db.getTeachers());
    } catch (err) {
      setError(err.message || t('studentsLoadError'));
    }
  }, [user]);

  useEffect(() => { loadStudents(); }, [loadStudents]);

  // Filter tabel berdasarkan search, level, kategori, dan teacher.
  const filtered = students.filter(student => {
    const query = search.toLowerCase();
    const matchSearch = !search || student.name.toLowerCase().includes(query) || student.lmsUsername.includes(query) || (student.nickname || '').toLowerCase().includes(query);
    const matchLevel = !filterLevel || student.level === filterLevel;
    const matchCat = !filterCat || student.category === filterCat;
    const matchTeacher = !filterTeacher || student.teacherId === filterTeacher;
    return matchSearch && matchLevel && matchCat && matchTeacher;
  });

  const studentPayload = ({ id, _id, __v, createdAt, updatedAt, progressNotes, ...data }) => data;

  // Menyimpan hasil form tambah/edit siswa ke API atau mock database.
  const handleSaveStudent = async (form) => {
    try {
      setError('');
      if (isApiEnabled()) {
        if (form.id) await studentsAPI.update(form.id, studentPayload(form));
        else await studentsAPI.create(studentPayload(form));
      } else if (form.id) db.updateStudent(form.id, form);
      else db.addStudent(form);
      await loadStudents();
    } catch (err) {
      setError(err.message || t('studentSaveError'));
    }
  };

  // Menghapus siswa setelah user menekan konfirmasi browser.
  const handleDelete = async (id) => {
    if (window.confirm(t('deleteConfirm'))) {
      try {
        setError('');
        if (isApiEnabled()) await studentsAPI.delete(id);
        else db.deleteStudent(id);
        await loadStudents();
      } catch (err) {
        setError(err.message || t('studentDeleteError'));
      }
    }
  };

  // Menambahkan progress note lalu refresh detail modal bila sedang terbuka.
  const handleAddNote = async (studentId, note, date) => {
    try {
      setError('');
      const updated = isApiEnabled()
        ? await studentsAPI.addNote(studentId, note, date)
        : (db.addProgressNote(studentId, note, user.id, date), db.getStudent(studentId));
      await loadStudents();
      if (detailStudent?.id === studentId) setDetailStudent(updated);
    } catch (err) {
      setError(err.message || t('noteAddError'));
    }
  };

  // Mengubah catatan progres yang sudah ada.
  const handleUpdateNote = async (studentId, noteId, note, date) => {
    try {
      setError('');
      const latest = isApiEnabled()
        ? await studentsAPI.updateNote(studentId, noteId, note, date)
        : (db.updateProgressNote(studentId, noteId, { note, date }), db.getStudent(studentId));
      await loadStudents();
    if (detailStudent?.id === studentId) setDetailStudent(latest);
    if (noteStudent?.id === studentId) setNoteStudent(latest);
    } catch (err) {
      setError(err.message || t('noteUpdateError'));
    }
  };

  // Menghapus catatan progres yang salah/duplikat.
  const handleDeleteNote = async (studentId, noteId) => {
    try {
      setError('');
      const latest = isApiEnabled()
        ? await studentsAPI.deleteNote(studentId, noteId)
        : (db.deleteProgressNote(studentId, noteId), db.getStudent(studentId));
      await loadStudents();
      if (detailStudent?.id === studentId) setDetailStudent(latest);
      if (noteStudent?.id === studentId) setNoteStudent(latest);
    } catch (err) {
      setError(err.message || t('noteDeleteError'));
    }
  };

  const uniqueLevels = [...new Set(students.map(student => student.level))];
  const inputStyle = {
    padding: '9px 14px', borderRadius: '12px', border: '1px solid var(--border)',
    background: 'var(--input-bg)', color: 'var(--text-primary)',
    fontFamily: "'Be Vietnam Pro', sans-serif", fontSize: '0.85rem', outline: 'none',
  };
  const tableHeaders = [
    t('exportColNo'), t('studentName'), t('lmsUsername'), t('category'), t('level'), t('language'),
    t('teacher'), t('schedule'), t('laptop'), t('ptmShort'), t('progressShort'), t('actions'),
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.55rem', fontWeight: 900, color: 'var(--text-primary)', margin: 0 }}>
            {t('students')}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '2px 0 0' }}>
            {t('studentsFound', { count: filtered.length })}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button onClick={() => exportStudentsToPDF(filtered)} className="btn btn-outline" style={{ fontSize: '0.8rem' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>picture_as_pdf</span>
            {t('downloadPDF')}
          </button>
          <button onClick={() => exportStudentsToExcel(filtered)} className="btn btn-outline" style={{ fontSize: '0.8rem' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>table_view</span>
            {t('downloadExcel')}
          </button>
          {user.role === 'admin' && (
            <button onClick={() => setShowAddModal(true)} className="btn btn-primary">
              <span className="material-symbols-outlined" style={{ fontSize: '17px' }}>add</span>
              {t('addStudent')}
            </button>
          )}
        </div>
      </div>

      {error && (
        <div style={{ background: 'rgba(255,93,93,0.1)', border: '1px solid rgba(255,93,93,0.3)', borderRadius: '10px', padding: '10px 14px', color: '#FF5D5D', fontSize: '0.84rem', fontWeight: 700, marginBottom: '16px' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
        <input
          style={{ ...inputStyle, flex: '1', minWidth: '200px' }}
          placeholder={t('searchStudentsPlaceholder')}
          value={search}
          onChange={event => setSearch(event.target.value)}
        />
        <select style={inputStyle} value={filterCat} onChange={event => setFilterCat(event.target.value)}>
          <option value="">{t('allCategories')}</option>
          <option value="KIDS">{t('kids')}</option>
          <option value="JUNIOR">{t('junior')}</option>
          <option value="TEENS">{t('teens')}</option>
        </select>
        <select style={inputStyle} value={filterLevel} onChange={event => setFilterLevel(event.target.value)}>
          <option value="">{t('allLevels')}</option>
          {uniqueLevels.map(levelValue => {
            const level = LEVELS.find(item => item.value === levelValue);
            return <option key={levelValue} value={levelValue}>{t(`levels.${levelValue}`, { defaultValue: level?.label || levelValue })}</option>;
          })}
        </select>
        {user.role === 'admin' && (
          <select style={inputStyle} value={filterTeacher} onChange={event => setFilterTeacher(event.target.value)}>
            <option value="">{t('allTeachers')}</option>
            {teachers.map(teacher => <option key={teacher.id} value={teacher.id}>{teacher.name}</option>)}
          </select>
        )}
      </div>

      <div className="card students-table-card">
        <div className="students-table-scroll">
          <table className="students-table">
            <thead>
              <tr style={{ background: 'var(--bg-secondary)' }}>
                {tableHeaders.map(header => (
                  <th key={header} style={{ padding: '12px 14px', color: 'var(--text-secondary)', fontWeight: 800, fontSize: '0.75rem', textAlign: 'left', whiteSpace: 'nowrap' }}>{header}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={12} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  {t('noStudents')}
                </td></tr>
              ) : filtered.map((student, index) => (
                <tr key={student.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.15s' }}
                  onMouseEnter={event => event.currentTarget.style.background = 'var(--badge-bg)'}
                  onMouseLeave={event => event.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '10px 14px', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700 }}>{index + 1}</td>
                  <td style={{ padding: '10px 14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{
                        width: '32px', height: '32px', borderRadius: '8px', flexShrink: 0,
                        background: student.status === 'active' ? 'linear-gradient(135deg, #036F00, #3EE72D)' : 'linear-gradient(135deg, #797C6C, #B0B4A2)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'white', fontWeight: 800, fontSize: '0.85rem',
                      }}>{(student.nickname || student.name).charAt(0)}</div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                          {student.nickname || student.name}
                        </div>
                        {student.nickname && <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{student.name}</div>}
                      </div>
                    </div>
                  </td>
                  <td className="student-lms-cell">
                    <code className="student-lms-username" title={student.lmsUsername}>
                      {student.lmsUsername}
                    </code>
                  </td>
                  <td className="student-category-cell"><CatBadge category={student.category} /></td>
                  <td style={{ padding: '10px 14px' }}><LevelBadge levelValue={student.level} /></td>
                  <td style={{ padding: '10px 14px', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                    {student.language === 'ID' ? 'ID' : 'EN'}
                  </td>
                  <td style={{ padding: '10px 14px', fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                    {student.teacherName || '-'}
                  </td>
                  <td style={{ padding: '10px 14px', fontSize: '0.78rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {student.lessonDay1 ? t(`days.${student.lessonDay1}`, { defaultValue: student.lessonDay1 }) : '-'}
                    {student.lessonTime1 && <div style={{ color: 'var(--accent)', fontWeight: 700 }}>{student.lessonTime1}</div>}
                  </td>
                  <td style={{ padding: '10px 14px', textAlign: 'center' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '18px', color: student.rentLaptop ? '#036F00' : 'var(--text-muted)' }}>{student.rentLaptop ? 'check_circle' : 'cancel'}</span>
                  </td>
                  <td style={{ padding: '10px 14px', textAlign: 'center' }}>
                    <span style={{
                      display: 'inline-block', width: '22px', height: '22px', borderRadius: '6px',
                      background: student.ptmDone ? '#036F00' : 'var(--border)',
                      color: student.ptmDone ? 'white' : 'transparent',
                      fontSize: '0.7rem', lineHeight: '22px', textAlign: 'center', fontWeight: 800,
                    }}>{student.ptmDone ? '\u2713' : ''}</span>
                  </td>
                  <td style={{ padding: '10px 14px' }}>
                    <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                      <div style={{
                        height: '6px', width: `${Math.min((student.progressNotes?.length || 0) * 12, 60)}px`,
                        maxWidth: '60px', background: 'linear-gradient(90deg, #036F00, #3EE72D)',
                        borderRadius: '99px', minWidth: '10px',
                      }} />
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        {student.progressNotes?.length || 0}
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: '10px 14px' }}>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button onClick={() => setDetailStudent(student)}
                        title={t('viewDetails')}
                        style={{ width: '32px', height: '32px', borderRadius: '9px', border: 'none', cursor: 'pointer', background: 'rgba(39,126,147,0.12)', color: '#277E93', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '17px' }}>visibility</span>
                      </button>
                      <button onClick={() => setNoteStudent(student)}
                        title={t('manageNotes')}
                        style={{ width: '32px', height: '32px', borderRadius: '9px', border: 'none', cursor: 'pointer', background: 'rgba(75,100,91,0.12)', color: '#4B645B', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '17px' }}>edit_note</span>
                      </button>
                      {user.role === 'admin' && (
                        <>
                          <button onClick={() => setEditStudent(student)}
                            title={t('edit')}
                            style={{ width: '32px', height: '32px', borderRadius: '9px', border: 'none', cursor: 'pointer', background: 'rgba(253,212,0,0.18)', color: '#715E00', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span className="material-symbols-outlined" style={{ fontSize: '17px' }}>edit</span>
                          </button>
                          <button onClick={() => handleDelete(student.id)}
                            title={t('delete')}
                            style={{ width: '32px', height: '32px', borderRadius: '9px', border: 'none', cursor: 'pointer', background: 'rgba(170,55,28,0.12)', color: '#AA371C', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span className="material-symbols-outlined" style={{ fontSize: '17px' }}>delete</span>
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {(showAddModal || editStudent) && (
        <StudentModal
          student={editStudent}
          currentUser={user}
          teachers={teachers}
          onClose={() => { setShowAddModal(false); setEditStudent(null); }}
          onSave={handleSaveStudent}
        />
      )}
      {detailStudent && (
        <StudentDetailModal
          student={db.getStudent(detailStudent.id) || detailStudent}
          currentUser={user}
          onClose={() => setDetailStudent(null)}
          onAddNote={student => setNoteStudent(student)}
          onEdit={student => setEditStudent(student)}
        />
      )}
      {noteStudent && (
        <ProgressNoteModal
          student={db.getStudent(noteStudent.id) || noteStudent}
          onClose={() => setNoteStudent(null)}
          onAdd={(id, note, date) => {
            handleAddNote(id, note, date);
            setNoteStudent(null);
          }}
          onUpdate={handleUpdateNote}
          onDelete={handleDeleteNote}
        />
      )}
    </div>
  );
};

export default StudentsPage;
