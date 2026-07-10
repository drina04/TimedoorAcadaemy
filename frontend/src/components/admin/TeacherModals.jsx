import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MOCK_USERS } from '../../utils/mockData';

const modalOverlay = {
  position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 1000,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  padding: '16px', fontFamily: 'Nunito, sans-serif',
};
const inputStyle = {
  width: '100%', padding: '10px 13px', borderRadius: '10px',
  border: '2px solid var(--border)', background: 'var(--input-bg)',
  color: 'var(--text-primary)', fontFamily: 'Nunito, sans-serif',
  fontSize: '0.88rem', outline: 'none', boxSizing: 'border-box',
};
const labelStyle = {
  fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)',
  display: 'block', marginBottom: '5px',
};
const bounceStyle = '@keyframes bounceIn{0%{transform:scale(0.7);opacity:0}70%{transform:scale(1.03)}100%{transform:scale(1);opacity:1}}';

const closeButton = (onClose) => (
  <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.3rem', cursor: 'pointer', color: 'var(--text-muted)' }}>
    &times;
  </button>
);

// Prosedur UI: membagi siswa dari satu teacher ke beberapa teacher pengganti.
export const MigrationModal = ({ teachers, students = [], onClose, onMigrate }) => {
  const { t } = useTranslation();
  const [fromTeacherId, setFromTeacherId] = useState('');
  const [assignments, setAssignments] = useState({});
  const [bulkTeacherId, setBulkTeacherId] = useState('');
  const [error, setError] = useState('');

  const fromTeacher = teachers.find(item => item.id === fromTeacherId);
  const studentsForTeacher = fromTeacherId ? students.filter(student => student.teacherId === fromTeacherId) : [];
  const availableTeachers = teachers.filter(item => item.id !== fromTeacherId);
  const migrationPlan = studentsForTeacher
    .map(student => ({ studentId: student.id, toTeacherId: assignments[student.id] }))
    .filter(item => item.toTeacherId);
  const summary = migrationPlan.reduce((acc, item) => {
    acc[item.toTeacherId] = (acc[item.toTeacherId] || 0) + 1;
    return acc;
  }, {});

  const teacherName = (teacherId) => teachers.find(item => item.id === teacherId)?.name || '-';
  const levelLabel = (value) => t(`levels.${value}`, { defaultValue: value || '-' });
  const dayLabel = (value) => value ? t(`days.${value}`, { defaultValue: value }) : '-';

  const setSource = (teacherId) => {
    setFromTeacherId(teacherId);
    setAssignments({});
    setBulkTeacherId('');
    setError('');
  };

  const setStudentTarget = (studentId, teacherId) => {
    setAssignments(current => {
      const next = { ...current };
      if (teacherId) next[studentId] = teacherId;
      else delete next[studentId];
      return next;
    });
    setError('');
  };

  const setBulkTarget = (teacherId) => {
    setBulkTeacherId(teacherId);
    setError('');
    setAssignments(teacherId ? Object.fromEntries(studentsForTeacher.map(student => [student.id, teacherId])) : {});
  };

  const handleMigrate = async () => {
    if (!fromTeacherId) return setError(t('migrationErrorSource'));
    if (studentsForTeacher.length === 0) return setError(t('migrationErrorNoStudents'));
    if (migrationPlan.length === 0) return setError(t('migrationErrorPlan'));

    const summaryText = Object.entries(summary)
      .map(([teacherId, count]) => t('toTeacher', { count, teacher: teacherName(teacherId) }))
      .join(', ');
    if (!window.confirm(t('migrationConfirm', { count: migrationPlan.length, teacher: fromTeacher.name, summary: summaryText }))) return;

    const result = await onMigrate(fromTeacherId, migrationPlan);
    window.alert(t('migrationSuccess', { count: result.migrated }));
    onClose();
  };

  return (
    <div style={modalOverlay} onClick={event => event.target === event.currentTarget && onClose()}>
      <div style={{ background: 'var(--bg-card)', borderRadius: '20px', width: '100%', maxWidth: '820px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.3)', animation: 'bounceIn 0.3s ease' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontWeight: 900, fontSize: '1.1rem', color: 'var(--text-primary)', margin: 0 }}>{'\u{1F501}'} {t('migrateStudents')}</h2>
          {closeButton(onClose)}
        </div>

        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {error && <div style={{ background: 'rgba(255,93,93,0.1)', border: '1px solid rgba(255,93,93,0.3)', borderRadius: '10px', padding: '10px 14px', color: '#FF5D5D', fontSize: '0.83rem', fontWeight: 600 }}>{'\u26A0\uFE0F'} {error}</div>}

          <div>
            <label style={labelStyle}>{t('sourceTeacher')}</label>
            <select style={inputStyle} value={fromTeacherId} onChange={event => setSource(event.target.value)}>
              <option value="">{t('selectSourceTeacher')}</option>
              {teachers.map(item => (
                <option key={item.id} value={item.id}>
                  {item.name} ({t('studentsCount', { count: students.filter(student => student.teacherId === item.id).length })})
                </option>
              ))}
            </select>
          </div>

          {fromTeacherId && studentsForTeacher.length > 0 && (
            <>
              <div>
                <label style={labelStyle}>{t('quickAssignAll')}</label>
                <select style={inputStyle} value={bulkTeacherId} onChange={event => setBulkTarget(event.target.value)}>
                  <option value="">{t('clearSelection')}</option>
                  {availableTeachers.map(item => <option key={item.id} value={item.id}>{t('allToTeacher', { teacher: item.name })}</option>)}
                </select>
              </div>

              <div style={{ border: '1px solid var(--border)', borderRadius: '14px', overflow: 'hidden' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1.2fr', gap: '8px', padding: '10px 12px', background: 'linear-gradient(135deg, #1C2F70, #49227A)', color: 'white', fontSize: '0.78rem', fontWeight: 800 }}>
                  <span>{t('studentLabel')}</span><span>{t('materialSchedule')}</span><span>{t('targetTeacher')}</span>
                </div>
                <div style={{ maxHeight: '320px', overflowY: 'auto' }}>
                  {studentsForTeacher.map(student => (
                    <div key={student.id} style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1.2fr', gap: '8px', alignItems: 'center', padding: '10px 12px', borderTop: '1px solid var(--border)', background: assignments[student.id] ? 'rgba(6,166,241,0.06)' : 'var(--bg-card)' }}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{student.nickname || student.name}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{student.name}</div>
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{levelLabel(student.level)}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{dayLabel(student.lessonDay1)} {student.lessonTime1 || ''}</div>
                      </div>
                      <select style={{ ...inputStyle, padding: '8px 10px', fontSize: '0.8rem' }} value={assignments[student.id] || ''} onChange={event => setStudentTarget(student.id, event.target.value)}>
                        <option value="">{t('notMoved')}</option>
                        {availableTeachers.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          <div style={{ background: 'var(--bg-secondary)', borderRadius: '12px', padding: '12px 14px', border: '1px solid var(--border)', color: 'var(--text-secondary)', fontSize: '0.86rem', lineHeight: 1.5 }}>
            {fromTeacherId ? (
              <div>
                <div>{t('migrationSummary', { selected: migrationPlan.length, total: studentsForTeacher.length, teacher: fromTeacher?.name })}</div>
                {Object.keys(summary).length > 0 && (
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' }}>
                    {Object.entries(summary).map(([teacherId, count]) => (
                      <span key={teacherId} style={{ background: 'rgba(6,166,241,0.12)', color: '#06A6F1', padding: '4px 9px', borderRadius: '99px', fontSize: '0.75rem', fontWeight: 800 }}>
                        {t('toTeacher', { count, teacher: teacherName(teacherId) })}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ) : <span>{t('migrationSummaryEmpty')}</span>}
          </div>
        </div>

        <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{ padding: '9px 18px', borderRadius: '10px', border: '2px solid var(--border)', background: 'transparent', color: 'var(--text-primary)', cursor: 'pointer', fontWeight: 700, fontSize: '0.87rem', fontFamily: 'Nunito, sans-serif' }}>{t('cancel')}</button>
          <button onClick={handleMigrate} style={{ padding: '9px 20px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg,#06A6F1,#0589d4)', color: 'white', cursor: 'pointer', fontWeight: 800, fontSize: '0.87rem', fontFamily: 'Nunito, sans-serif', boxShadow: '0 4px 15px rgba(6,166,241,0.35)' }}>{'\u{1F501}'} {t('migrateStudents')}</button>
        </div>
      </div>
      <style>{bounceStyle}</style>
    </div>
  );
};

// Prosedur UI: membuat atau mengedit data teacher.
export const TeacherModal = ({ teacher, teachers = MOCK_USERS.teachers, onClose, onSave }) => {
  const { t } = useTranslation();
  const isEdit = !!teacher?.id;
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', subjects: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const set = (key, value) => setForm(current => ({ ...current, [key]: value }));

  useEffect(() => {
    if (teacher) setForm({ name: teacher.name || '', email: teacher.email || '', password: '', phone: teacher.phone || '', subjects: teacher.subjects || '' });
  }, [teacher]);

  const handleSave = async () => {
    if (!form.name.trim()) return setError(t('validationNameRequired'));
    if (!form.email.trim()) return setError(t('validationEmailRequired'));
    if (!isEdit && !form.password.trim()) return setError(t('validationPasswordRequired'));
    const existing = teachers.find(item => item.email === form.email && item.id !== teacher?.id);
    if (existing) return setError(t('validationEmailUsed'));

    const payload = { name: form.name.trim(), email: form.email.trim(), phone: form.phone, subjects: form.subjects };
    if (form.password.trim()) payload.password = form.password.trim();
    await onSave(teacher?.id, payload);
    onClose();
  };

  return (
    <div style={modalOverlay} onClick={event => event.target === event.currentTarget && onClose()}>
      <div style={{ background: 'var(--bg-card)', borderRadius: '20px', width: '100%', maxWidth: '480px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)', animation: 'bounceIn 0.3s ease' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontWeight: 900, fontSize: '1.1rem', color: 'var(--text-primary)', margin: 0 }}>{isEdit ? '\u270F\uFE0F' : '\u2795'} {isEdit ? t('teacherEditTitle') : t('teacherAddTitle')}</h2>
          {closeButton(onClose)}
        </div>
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {error && <div style={{ background: 'rgba(255,93,93,0.1)', border: '1px solid rgba(255,93,93,0.3)', borderRadius: '10px', padding: '10px 14px', color: '#FF5D5D', fontSize: '0.83rem', fontWeight: 600 }}>{'\u26A0\uFE0F'} {error}</div>}
          <div><label style={labelStyle}>{t('fullName')} *</label><input style={inputStyle} value={form.name} onChange={event => set('name', event.target.value)} placeholder={t('teacherNamePlaceholder')} /></div>
          <div><label style={labelStyle}>{t('email')} *</label><input style={inputStyle} type="text" value={form.email} onChange={event => set('email', event.target.value)} placeholder="TCR20251022314" /></div>
          <div style={{ position: 'relative' }}>
            <label style={labelStyle}>{isEdit ? t('newPasswordOptional') : t('passwordRequired')}</label>
            <input style={{ ...inputStyle, paddingRight: '44px' }} type={showPass ? 'text' : 'password'} value={form.password} onChange={event => set('password', event.target.value)} placeholder={isEdit ? t('emptyPasswordPlaceholder') : t('minPasswordPlaceholder')} />
            <button type="button" onClick={() => setShowPass(current => !current)} style={{ position: 'absolute', right: '12px', bottom: '10px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem' }}>{showPass ? '\u{1F648}' : '\u{1F441}\uFE0F'}</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div><label style={labelStyle}>{t('phone')}</label><input style={inputStyle} value={form.phone} onChange={event => set('phone', event.target.value)} placeholder={t('phonePlaceholder')} /></div>
            <div><label style={labelStyle}>{t('specialization')}</label><input style={inputStyle} value={form.subjects} onChange={event => set('subjects', event.target.value)} placeholder={t('specializationPlaceholder')} /></div>
          </div>
        </div>
        <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{ padding: '9px 18px', borderRadius: '10px', border: '2px solid var(--border)', background: 'transparent', color: 'var(--text-primary)', cursor: 'pointer', fontWeight: 700, fontSize: '0.87rem', fontFamily: 'Nunito, sans-serif' }}>{t('cancel')}</button>
          <button onClick={handleSave} style={{ padding: '9px 20px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg,#10AF13,#0d8a10)', color: 'white', cursor: 'pointer', fontWeight: 800, fontSize: '0.87rem', fontFamily: 'Nunito, sans-serif', boxShadow: '0 4px 15px rgba(16,175,19,0.35)' }}>
            {isEdit ? '\u{1F4BE}' : '\u2795'} {isEdit ? t('save') : t('add')}
          </button>
        </div>
      </div>
      <style>{bounceStyle}</style>
    </div>
  );
};

// Prosedur UI: meminta konfirmasi sebelum teacher dihapus.
export const DeleteConfirmModal = ({ teacher, students = [], onClose, onConfirm }) => {
  const { t } = useTranslation();
  const studentCount = students.filter(student => student.teacherId === teacher.id).length;
  return (
    <div style={{ ...modalOverlay, zIndex: 1001 }} onClick={event => event.target === event.currentTarget && onClose()}>
      <div style={{ background: 'var(--bg-card)', borderRadius: '20px', width: '100%', maxWidth: '380px', padding: '28px', boxShadow: '0 20px 60px rgba(0,0,0,0.3)', textAlign: 'center', animation: 'bounceIn 0.3s ease' }}>
        <div style={{ fontSize: '3rem', marginBottom: '12px' }}>{'\u{1F5D1}\uFE0F'}</div>
        <h3 style={{ fontWeight: 900, color: 'var(--text-primary)', fontSize: '1.1rem', marginBottom: '8px' }}>{t('deleteTeacherTitle')}</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>{t('deleteTeacherMessage')} <strong style={{ color: 'var(--text-primary)' }}>{teacher.name}</strong></p>
        {studentCount > 0 && (
          <div style={{ background: 'rgba(255,221,44,0.12)', border: '1px solid rgba(255,221,44,0.4)', borderRadius: '10px', padding: '10px', fontSize: '0.82rem', color: '#b89100', fontWeight: 600 }}>
            {'\u26A0\uFE0F'} {t('deleteTeacherWarning', { count: studentCount })}
          </div>
        )}
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '20px' }}>
          <button onClick={onClose} style={{ padding: '10px 22px', borderRadius: '10px', border: '2px solid var(--border)', background: 'transparent', color: 'var(--text-primary)', cursor: 'pointer', fontWeight: 700, fontFamily: 'Nunito, sans-serif' }}>{t('cancel')}</button>
          <button onClick={onConfirm} style={{ padding: '10px 22px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg,#FF5D5D,#e03e3e)', color: 'white', cursor: 'pointer', fontWeight: 800, fontFamily: 'Nunito, sans-serif', boxShadow: '0 4px 15px rgba(255,93,93,0.35)' }}>{t('yesDelete')}</button>
        </div>
      </div>
      <style>{bounceStyle}</style>
    </div>
  );
};
