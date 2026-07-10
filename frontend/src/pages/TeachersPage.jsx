import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { isApiEnabled, studentsAPI, teachersAPI } from '../utils/api';
import { db } from '../utils/mockData';
import { DeleteConfirmModal, MigrationModal, TeacherModal } from '../components/admin/TeacherModals';

const COLORS = ['#10AF13', '#06A6F1', '#743F90', '#FFDD2C', '#FF5D5D', '#43C4FF', '#AAF88F'];
const inputStyle = {
  padding: '9px 14px', borderRadius: '10px', border: '2px solid var(--border)',
  background: 'var(--input-bg)', color: 'var(--text-primary)',
  fontFamily: 'Nunito, sans-serif', fontSize: '0.85rem', outline: 'none',
};
const actionButton = (type) => ({
  padding: type === 'primary' ? '10px 20px' : '10px 18px',
  borderRadius: '12px', border: 'none', cursor: 'pointer', color: 'white',
  fontWeight: 800, fontSize: '0.9rem', fontFamily: 'Nunito, sans-serif',
  transition: 'all 0.2s',
  background: type === 'primary'
    ? 'linear-gradient(135deg,#10AF13,#0d8a10)'
    : 'linear-gradient(135deg,#06A6F1,#0589d4)',
  boxShadow: type === 'primary'
    ? '0 4px 15px rgba(16,175,19,0.35)'
    : '0 4px 15px rgba(6,166,241,0.35)',
});

const stats = (students) => ({
  total: students.length,
  active: students.filter(student => student.status === 'active').length,
  ptm: students.filter(student => student.ptmDone).length,
  notes: students.reduce((total, student) => total + (student.progressNotes?.length || 0), 0),
});

const SummaryCards = ({ teachers, students }) => {
  const { t } = useTranslation();
  const allStudents = students;
  const items = [
    { label: t('totalTeacher'), value: teachers.length, icon: '\u{1F469}\u200D\u{1F3EB}', color: '#06A6F1' },
    { label: t('totalStudent'), value: allStudents.length, icon: '\u{1F468}\u200D\u{1F4BB}', color: '#10AF13' },
    { label: t('activeStudents'), value: allStudents.filter(student => student.status === 'active').length, icon: '\u2705', color: '#743F90' },
    { label: t('ptmCompleted'), value: allStudents.filter(student => student.ptmDone).length, icon: '\u{1F3C6}', color: '#FFDD2C' },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px', marginBottom: '24px' }}>
      {items.map(item => (
        <div key={item.label} style={{ background: 'var(--bg-card)', borderRadius: '14px', padding: '16px', border: '1px solid var(--border)', boxShadow: 'var(--shadow)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '-12px', right: '-12px', width: '55px', height: '55px', borderRadius: '50%', background: item.color, opacity: 0.1 }} />
          <div style={{ fontSize: '1.3rem' }}>{item.icon}</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 900, color: item.color, lineHeight: 1.1 }}>{item.value}</div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, marginTop: '2px' }}>{item.label}</div>
        </div>
      ))}
    </div>
  );
};

const TeacherCard = ({ teacher, color, students, onEdit, onDelete }) => {
  const { t } = useTranslation();
  const myStudents = students.filter(student => student.teacherId === teacher.id);
  const teacherStats = stats(myStudents);
  const statItems = [
    { label: t('studentLabel'), value: teacherStats.total, icon: '\u{1F468}\u200D\u{1F4BB}' },
    { label: t('active'), value: teacherStats.active, icon: '\u2705' },
    { label: t('ptmShort'), value: teacherStats.ptm, icon: '\u{1F3C6}' },
    { label: t('notes'), value: teacherStats.notes, icon: '\u{1F4DD}' },
  ];

  return (
    <div style={{ background: 'var(--bg-card)', borderRadius: '16px', padding: '20px', border: '1px solid var(--border)', boxShadow: 'var(--shadow)', transition: 'all 0.25s', overflow: 'hidden', position: 'relative' }}
      onMouseEnter={event => { event.currentTarget.style.transform = 'translateY(-4px)'; event.currentTarget.style.boxShadow = 'var(--shadow-hover)'; }}
      onMouseLeave={event => { event.currentTarget.style.transform = 'translateY(0)'; event.currentTarget.style.boxShadow = 'var(--shadow)'; }}>
      <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '80px', height: '80px', borderRadius: '50%', background: color, opacity: 0.1 }} />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '14px' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '14px', flexShrink: 0, background: `linear-gradient(135deg, ${color}, ${color}88)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 900, fontSize: '1.3rem', boxShadow: `0 4px 12px ${color}40` }}>
            {teacher.name.charAt(teacher.name.indexOf(' ') + 1) || teacher.name.charAt(0)}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{teacher.name}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{teacher.email}</div>
            {teacher.subjects && <span style={{ fontSize: '0.68rem', background: `${color}15`, color, padding: '1px 7px', borderRadius: '99px', fontWeight: 700 }}>{teacher.subjects}</span>}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flexShrink: 0 }}>
            <button onClick={() => onEdit(teacher)} style={{ padding: '5px 9px', borderRadius: '7px', border: 'none', background: 'rgba(255,221,44,0.15)', color: '#b89100', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700, fontFamily: 'Nunito, sans-serif' }}>{'\u270F\uFE0F'} {t('edit')}</button>
            <button onClick={() => onDelete(teacher)} style={{ padding: '5px 9px', borderRadius: '7px', border: 'none', background: 'rgba(255,93,93,0.12)', color: '#FF5D5D', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700, fontFamily: 'Nunito, sans-serif' }}>{'\u{1F5D1}\uFE0F'} {t('delete')}</button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '6px', marginBottom: '10px' }}>
          {statItems.map(item => (
            <div key={item.label} style={{ background: 'var(--bg-secondary)', borderRadius: '8px', padding: '7px 4px', border: '1px solid var(--border)', textAlign: 'center' }}>
              <div style={{ fontSize: '0.85rem' }}>{item.icon}</div>
              <div style={{ fontSize: '1rem', fontWeight: 900, color, lineHeight: 1 }}>{item.value}</div>
              <div style={{ fontSize: '0.58rem', color: 'var(--text-muted)', fontWeight: 600 }}>{item.label}</div>
            </div>
          ))}
        </div>

        {myStudents.length > 0 && (
          <div style={{ background: 'var(--bg-secondary)', borderRadius: '10px', padding: '8px 10px', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '5px' }}>{t('studentLabel')}:</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
              {myStudents.slice(0, 5).map(student => (
                <span key={student.id} style={{ fontSize: '0.68rem', background: `${color}12`, color, padding: '2px 8px', borderRadius: '99px', fontWeight: 700 }}>
                  {student.nickname || student.name?.split(' ')[0]}
                </span>
              ))}
              {myStudents.length > 5 && <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>+{t('studentsCount', { count: myStudents.length - 5 })}</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const TeachersPage = () => {
  const { t } = useTranslation();
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [showMigrate, setShowMigrate] = useState(false);
  const [editTeacher, setEditTeacher] = useState(null);
  const [deleteTeacher, setDeleteTeacher] = useState(null);

  const load = async () => {
    try {
      setError('');
      if (isApiEnabled()) {
        const [teacherData, studentData] = await Promise.all([teachersAPI.getAll(), studentsAPI.getAll()]);
        setTeachers(teacherData);
        setStudents(studentData);
        return;
      }

      setTeachers(db.getTeachers());
      setStudents(db.getStudents());
    } catch (err) {
      setError(err.message || t('teachersLoadError'));
    }
  };

  useEffect(() => { load(); }, []);

  const filtered = teachers.filter(teacher => {
    const query = search.toLowerCase();
    return !search
      || teacher.name.toLowerCase().includes(query)
      || teacher.email.toLowerCase().includes(query)
      || (teacher.subjects || '').toLowerCase().includes(query);
  });

  const handleSave = async (id, data) => {
    try {
      setError('');
      if (isApiEnabled()) {
        id ? await teachersAPI.update(id, data) : await teachersAPI.create(data);
      } else {
        id ? db.updateTeacher(id, data) : db.addTeacher(data);
      }
      await load();
    } catch (err) {
      setError(err.message || t('teacherSaveError'));
    }
  };

  const handleDelete = async () => {
    try {
      setError('');
      if (isApiEnabled()) await teachersAPI.delete(deleteTeacher.id);
      else db.deleteTeacher(deleteTeacher.id);
      setDeleteTeacher(null);
      await load();
    } catch (err) {
      setError(err.message || t('teacherDeleteError'));
    }
  };

  const handleMigrate = async (fromTeacherId, migrationPlan) => {
    const result = isApiEnabled()
      ? await teachersAPI.migrateStudents(fromTeacherId, migrationPlan)
      : db.migrateStudents(fromTeacherId, migrationPlan);
    await load();
    return result;
  };

  return (
    <div style={{ fontFamily: 'Nunito, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--text-primary)', margin: 0 }}>{'\u{1F469}\u200D\u{1F3EB}'} {t('teacherList')}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '2px 0 0' }}>{t('registeredTeachersCount', { count: filtered.length })}</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button onClick={() => setShowMigrate(true)} style={actionButton('secondary')}
            onMouseEnter={event => event.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={event => event.currentTarget.style.transform = 'translateY(0)'}>
            {'\u{1F501}'} {t('migrateStudents')}
          </button>
          <button onClick={() => setShowAdd(true)} style={actionButton('primary')}
            onMouseEnter={event => event.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={event => event.currentTarget.style.transform = 'translateY(0)'}>
            {'\u2795'} {t('addTeacher')}
          </button>
        </div>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <input style={{ ...inputStyle, width: '100%', maxWidth: '360px' }} placeholder={`${'\u{1F50D}'} ${t('searchTeacherPlaceholder')}`} value={search} onChange={event => setSearch(event.target.value)} />
      </div>

      {error && (
        <div style={{ background: 'rgba(255,93,93,0.1)', border: '1px solid rgba(255,93,93,0.3)', borderRadius: '10px', padding: '10px 14px', color: '#FF5D5D', fontSize: '0.84rem', fontWeight: 700, marginBottom: '16px' }}>
          {error}
        </div>
      )}

      <SummaryCards teachers={teachers} students={students} />

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '3rem' }}>{'\u{1F50D}'}</div>
          <div style={{ fontWeight: 700, marginTop: '8px' }}>{t('noTeachersFound')}</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {filtered.map((teacher, index) => (
            <TeacherCard
              key={teacher.id}
              teacher={teacher}
              students={students}
              color={COLORS[index % COLORS.length]}
              onEdit={setEditTeacher}
              onDelete={setDeleteTeacher}
            />
          ))}
        </div>
      )}

      {showMigrate && <MigrationModal teachers={teachers} students={students} onClose={() => setShowMigrate(false)} onMigrate={handleMigrate} />}
      {(showAdd || editTeacher) && <TeacherModal teacher={editTeacher} teachers={teachers} onClose={() => { setShowAdd(false); setEditTeacher(null); }} onSave={handleSave} />}
      {deleteTeacher && <DeleteConfirmModal teacher={deleteTeacher} students={students} onClose={() => setDeleteTeacher(null)} onConfirm={handleDelete} />}
    </div>
  );
};

export default TeachersPage;
