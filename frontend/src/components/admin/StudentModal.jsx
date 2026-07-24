import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CATEGORIES, DAYS, LEVELS, MOCK_USERS, PROJECT_TYPES } from '../../utils/mockData';

// Modal form siswa dipakai untuk tambah data baru dan edit data lama.
const StudentModal = ({ student, onClose, onSave, currentUser, teachers = MOCK_USERS.teachers }) => {
  const { t } = useTranslation();
  const isEdit = !!student?.id;

  const [form, setForm] = useState({
    name: '', nickname: '', lmsUsername: '', rentLaptop: false,
    category: 'KIDS', level: 'CODING_XPLORER', language: 'ID',
    teacherId: currentUser?.role === 'teacher' ? currentUser.id : '',
    teacherName: currentUser?.role === 'teacher' ? currentUser.name : '',
    lessonDay1: 'Saturday', lessonTime1: '', lessonDay2: '', lessonTime2: '',
    frequency: 'ONCE', scratchAccount: '', scratchPassword: '',
    coSpaceNo: '', googleAccount: '',
    projectType: '', projectTitle: '', projectLink: '',
    ptmDone: false, ptmSchedule: '', status: 'active',
  });
  const studentIsActive = form.status === 'active';

  const toInputDate = (value) => {
    if (!value) return '';
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? value : parsed.toISOString().split('T')[0];
  };

  // Saat mode edit, isi form digabung dengan data siswa yang dipilih.
  useEffect(() => {
    if (student) setForm(current => ({ ...current, ...student, ptmSchedule: toInputDate(student.ptmSchedule) }));
  }, [student]);

  // Helper agar update field form lebih singkat.
  const set = (key, value) => setForm(current => ({ ...current, [key]: value }));

  // Validasi field wajib sebelum data dikirim ke parent.
  const handleSave = async () => {
    if (!form.name || !form.lmsUsername) return alert(t('requiredNameAndLms'));
    await onSave(form);
    onClose();
  };

  const categoryLabel = (value) => ({ KIDS: t('kids'), JUNIOR: t('junior'), TEENS: t('teens') }[value] || value);
  const inputStyle = {
    width: '100%', padding: '9px 12px', borderRadius: '9px', fontSize: '0.85rem',
    border: '2px solid var(--border)', background: 'var(--input-bg)', color: 'var(--text-primary)',
    fontFamily: "'Nunito', sans-serif", outline: 'none',
  };
  const labelStyle = { fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '4px', display: 'block' };

  // Komponen kecil untuk membagi form menjadi beberapa bagian.
  const Section = ({ title, children }) => (
    <div style={{ marginBottom: '20px' }}>
      <div style={{
        fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent2)', textTransform: 'uppercase',
        letterSpacing: '1px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px',
      }}>
        <div style={{ height: '2px', flex: 1, background: 'linear-gradient(90deg, var(--accent2), transparent)' }} />
        {title}
        <div style={{ height: '2px', flex: 1, background: 'linear-gradient(270deg, var(--accent2), transparent)' }} />
      </div>
      {children}
    </div>
  );

  // Grid sederhana untuk mengatur layout input dua kolom.
  const Grid = ({ children, cols = 2 }) => (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: '12px' }}>
      {children}
    </div>
  );

  return (
    <div className="modal-overlay" onClick={event => event.target === event.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: '680px' }}>
        <div className="modal-header">
          <div>
            <h2 style={{ fontWeight: 900, fontSize: '1.1rem', color: 'var(--text-primary)', margin: 0 }}>
              {isEdit ? '\u270F\uFE0F' : '\u2795'} {isEdit ? t('editStudent') : t('addStudent')}
            </h2>
            {isEdit && (
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '5px', marginTop: '7px',
                padding: '5px 9px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 900,
                background: studentIsActive ? 'rgba(3,111,0,0.12)' : 'rgba(121,124,108,0.15)',
                color: studentIsActive ? '#036F00' : 'var(--text-muted)',
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: '15px' }}>{studentIsActive ? 'check_circle' : 'pause_circle'}</span>
                {t('status')}: {studentIsActive ? t('active') : t('inactive')}
              </span>
            )}
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.3rem', cursor: 'pointer', color: 'var(--text-muted)' }}>&times;</button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <Section title={t('basicInfo')}>
            <Grid>
              <div>
                <label style={labelStyle}>{t('fullName')} *</label>
                <input style={inputStyle} value={form.name} onChange={event => set('name', event.target.value)} placeholder={t('fullNamePlaceholder')} />
              </div>
              <div>
                <label style={labelStyle}>{t('nickname')}</label>
                <input style={inputStyle} value={form.nickname} onChange={event => set('nickname', event.target.value)} placeholder={t('nicknamePlaceholder')} />
              </div>
              <div>
                <label style={labelStyle}>{t('lmsUsername')} *</label>
                <input style={inputStyle} value={form.lmsUsername} onChange={event => set('lmsUsername', event.target.value)} placeholder="2024XXXXXXX" />
              </div>
              <div style={{
                padding: '10px', borderRadius: '12px',
                border: `1px solid ${studentIsActive ? 'rgba(3,111,0,0.24)' : 'rgba(121,124,108,0.3)'}`,
                background: studentIsActive ? 'rgba(3,111,0,0.05)' : 'rgba(121,124,108,0.08)',
              }}>
                <label style={labelStyle}>{t('status')}</label>
                <select
                  style={{ ...inputStyle, background: 'var(--bg-card)', fontWeight: 800 }}
                  value={form.status}
                  onChange={event => set('status', event.target.value)}
                >
                  <option value="active">{t('active')}</option>
                  <option value="inactive">{t('inactive')}</option>
                </select>
                <div style={{ marginTop: '7px', color: 'var(--text-muted)', fontSize: '0.68rem', lineHeight: 1.45 }}>
                  <strong style={{ color: studentIsActive ? '#036F00' : 'var(--text-secondary)' }}>
                    {studentIsActive ? t('studentStatusActiveSummary') : t('studentStatusInactiveSummary')}
                  </strong>{' '}
                  {t('studentStatusDashboardHint')}
                </div>
              </div>
            </Grid>
          </Section>

          <Section title={t('classLevel')}>
            <Grid>
              <div>
                <label style={labelStyle}>{t('category')}</label>
                <select style={inputStyle} value={form.category} onChange={event => set('category', event.target.value)}>
                  {CATEGORIES.map(category => <option key={category.value} value={category.value}>{categoryLabel(category.value)}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>{t('classLanguage')}</label>
                <select style={inputStyle} value={form.language} onChange={event => set('language', event.target.value)}>
                  <option value="ID">{'\u{1F1EE}\u{1F1E9}'} {t('indonesianLanguage')}</option>
                  <option value="EN">{'\u{1F1FA}\u{1F1F8}'} {t('englishLanguage')}</option>
                </select>
              </div>
              <div style={{ gridColumn: '1/-1' }}>
                <label style={labelStyle}>{t('level')}</label>
                <select style={inputStyle} value={form.level} onChange={event => set('level', event.target.value)}>
                  {['Junior Coder', 'Code Adventure', 'Python Developer', 'Software Engineer', 'AI Engineer'].map(track => (
                    <optgroup key={track} label={`-- ${track} --`}>
                      {LEVELS.filter(level => level.track === track).map(level => (
                        <option key={level.value} value={level.value}>{t(`levels.${level.value}`, { defaultValue: level.label })}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
              {currentUser?.role === 'admin' && (
                <div style={{ gridColumn: '1/-1' }}>
                  <label style={labelStyle}>{t('teacher')}</label>
                  <select style={inputStyle} value={form.teacherId} onChange={event => {
                    const teacher = teachers.find(item => item.id === event.target.value);
                    set('teacherId', event.target.value);
                    set('teacherName', teacher?.name || '');
                  }}>
                    <option value="">{t('selectTeacher')}</option>
                    {teachers.map(teacher => <option key={teacher.id} value={teacher.id}>{teacher.name}</option>)}
                  </select>
                </div>
              )}
            </Grid>
          </Section>

          <Section title={t('classSchedule')}>
            <Grid>
              <div>
                <label style={labelStyle}>{t('firstMeetingDay')}</label>
                <select style={inputStyle} value={form.lessonDay1} onChange={event => set('lessonDay1', event.target.value)}>
                  <option value="">{t('selectDay')}</option>
                  {DAYS.map(day => <option key={day} value={day}>{t(`days.${day}`, { defaultValue: day })}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>{t('firstMeetingTime')}</label>
                <input style={inputStyle} value={form.lessonTime1} onChange={event => set('lessonTime1', event.target.value)} placeholder="13:30-15:00" />
              </div>
              <div>
                <label style={labelStyle}>{t('secondMeetingDay')}</label>
                <select style={inputStyle} value={form.lessonDay2} onChange={event => set('lessonDay2', event.target.value)}>
                  <option value="">{t('none')}</option>
                  {DAYS.map(day => <option key={day} value={day}>{t(`days.${day}`, { defaultValue: day })}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>{t('secondMeetingTime')}</label>
                <input style={inputStyle} value={form.lessonTime2} onChange={event => set('lessonTime2', event.target.value)} placeholder="10:00-11:30" />
              </div>
              <div>
                <label style={labelStyle}>{t('frequency')}</label>
                <select style={inputStyle} value={form.frequency} onChange={event => set('frequency', event.target.value)}>
                  <option value="ONCE">{t('once')}</option>
                  <option value="TWICE">{t('twice')}</option>
                </select>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={labelStyle}>{t('laptopRental')}</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {[{ val: true, label: `${'\u2705'} ${t('yes')}` }, { val: false, label: `${'\u274C'} ${t('no')}` }].map(option => (
                    <button key={String(option.val)} onClick={() => set('rentLaptop', option.val)}
                      style={{
                        flex: 1, padding: '9px', borderRadius: '9px', border: '2px solid',
                        borderColor: form.rentLaptop === option.val ? '#10AF13' : 'var(--border)',
                        background: form.rentLaptop === option.val ? 'rgba(16,175,19,0.1)' : 'transparent',
                        color: form.rentLaptop === option.val ? '#10AF13' : 'var(--text-muted)',
                        cursor: 'pointer', fontWeight: 700, fontSize: '0.82rem', fontFamily: "'Nunito', sans-serif",
                      }}>{option.label}</button>
                  ))}
                </div>
              </div>
            </Grid>
          </Section>

          <Section title={t('accountProject')}>
            <Grid>
              <div>
                <label style={labelStyle}>{t('scratchAccount')}</label>
                <input style={inputStyle} value={form.scratchAccount} onChange={event => set('scratchAccount', event.target.value)} placeholder="username" />
              </div>
              <div>
                <label style={labelStyle}>{t('scratchPassword')}</label>
                <input style={inputStyle} value={form.scratchPassword || ''} onChange={event => set('scratchPassword', event.target.value)} placeholder="password" />
              </div>
              <div>
                <label style={labelStyle}>{t('coSpace')}</label>
                <input style={inputStyle} value={form.coSpaceNo} onChange={event => set('coSpaceNo', event.target.value)} placeholder={t('accountNumberPlaceholder')} />
              </div>
              <div>
                <label style={labelStyle}>{t('googleAccount')}</label>
                <input style={inputStyle} value={form.googleAccount} onChange={event => set('googleAccount', event.target.value)} placeholder="email@gmail.com" />
              </div>
              <div>
                <label style={labelStyle}>{t('projectFinalType')}</label>
                <select style={inputStyle} value={form.projectType} onChange={event => set('projectType', event.target.value)}>
                  <option value="">{t('selectType')}</option>
                  {PROJECT_TYPES.map(projectType => <option key={projectType} value={projectType}>{projectType}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>{t('projectTitle')}</label>
                <input style={inputStyle} value={form.projectTitle} onChange={event => set('projectTitle', event.target.value)} placeholder={t('projectNamePlaceholder')} />
              </div>
              <div style={{ gridColumn: '1/-1' }}>
                <label style={labelStyle}>{t('projectLink')}</label>
                <input style={inputStyle} value={form.projectLink} onChange={event => set('projectLink', event.target.value)} placeholder="https://scratch.mit.edu/projects/..." />
              </div>
            </Grid>
          </Section>

          <Section title={t('ptmMeetingTitle')}>
            <Grid>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={labelStyle}>{t('ptmStatus')}</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {[{ val: true, label: `${'\u2705'} ${t('ptmDoneShort')}` }, { val: false, label: `${'\u23F3'} ${t('ptmPendingShort')}` }].map(option => (
                    <button key={String(option.val)} onClick={() => set('ptmDone', option.val)}
                      style={{
                        flex: 1, padding: '9px', borderRadius: '9px', border: '2px solid',
                        borderColor: form.ptmDone === option.val ? '#10AF13' : 'var(--border)',
                        background: form.ptmDone === option.val ? 'rgba(16,175,19,0.1)' : 'transparent',
                        color: form.ptmDone === option.val ? '#10AF13' : 'var(--text-muted)',
                        cursor: 'pointer', fontWeight: 700, fontSize: '0.82rem', fontFamily: "'Nunito', sans-serif",
                      }}>{option.label}</button>
                  ))}
                </div>
              </div>
              <div>
                <label style={labelStyle}>{t('ptmDate')}</label>
                <input type="date" style={inputStyle} value={form.ptmSchedule} onChange={event => set('ptmSchedule', event.target.value)} />
              </div>
            </Grid>
          </Section>
        </div>

        <div className="modal-footer">
          <button onClick={onClose} className="btn btn-outline">{t('cancel')}</button>
          <button onClick={handleSave} className="btn btn-primary">{'\u{1F4BE}'} {t('save')}</button>
        </div>
      </div>
    </div>
  );
};

export default StudentModal;
