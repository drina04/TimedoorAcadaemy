import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../hooks/useAuth';
import { isApiEnabled, studentsAPI, teachersAPI } from '../utils/api';
import { db, LEVELS } from '../utils/mockData';

const palette = {
  green: '#036F00',
  mint: '#4B645B',
  yellow: '#715E00',
  blue: '#277E93',
  red: '#AA371C',
};

const StatCard = ({ icon, label, value, color }) => (
  <div className="card" style={{ padding: '20px', position: 'relative', overflow: 'hidden' }}>
    <div style={{ position: 'absolute', top: '-38px', right: '-28px', width: '96px', height: '96px', borderRadius: '50%', background: color, opacity: 0.09 }} />
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', position: 'relative' }}>
      <div>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 800, marginBottom: '8px' }}>{label}</div>
        <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: '2rem', fontWeight: 900, color: 'var(--text-primary)', lineHeight: 1 }}>{value}</div>
      </div>
      <div style={{ width: '44px', height: '44px', borderRadius: '14px', background: `${color}16`, color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>{icon}</span>
      </div>
    </div>
  </div>
);

const Panel = ({ title, subtitle, icon, children }) => (
  <section className="card" style={{ padding: '22px' }}>
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '18px' }}>
      <div style={{ width: '36px', height: '36px', borderRadius: '12px', background: 'var(--badge-bg)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>{icon}</span>
      </div>
      <div>
        <h3 style={{ fontSize: '1rem', fontWeight: 900, color: 'var(--text-primary)', margin: 0 }}>{title}</h3>
        {subtitle && <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', margin: '4px 0 0', lineHeight: 1.5 }}>{subtitle}</p>}
      </div>
    </div>
    {children}
  </section>
);

const Dashboard = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [error, setError] = useState('');
  const [trackingMode, setTrackingMode] = useState('track');

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        setError('');
        if (isApiEnabled()) {
          const [studentData, teacherData] = await Promise.all([
            studentsAPI.getAll(),
            user?.role === 'admin' ? teachersAPI.getAll() : Promise.resolve([]),
          ]);
          if (!mounted) return;
          setStudents(studentData);
          setTeachers(teacherData);
          return;
        }

        setStudents(user?.role === 'teacher' ? db.getStudentsByTeacher(user.id) : db.getStudents());
        setTeachers(db.getTeachers());
      } catch (err) {
        if (mounted) setError(err.message || t('dashboardLoadError'));
      }
    };

    load();
    return () => { mounted = false; };
  }, [user]);

  const active = students.filter(student => student.status === 'active').length;
  const ptmDone = students.filter(student => student.ptmDone).length;
  const laptopRent = students.filter(student => student.rentLaptop).length;
  const otherTrack = t('otherTrack');
  const levelLabel = (value) => {
    const level = LEVELS.find(item => item.value === value);
    return t(`levels.${value}`, { defaultValue: level?.label || value || t('noLevelYet') });
  };

  const trackColors = {
    'Junior Coder': palette.blue,
    'Code Adventure': palette.green,
    'Python Developer': palette.mint,
    'Software Engineer': palette.yellow,
    'AI Engineer': palette.red,
    [otherTrack]: '#797C6C',
  };

  const inferTrack = value => {
    const level = LEVELS.find(item => item.value === value);
    if (level?.track) return level.track;

    const normalized = String(value || '').toUpperCase();
    if (/AI|DATA SCIENCE|MACHINE LEARNING|COMPUTER VISION/.test(normalized)) return 'AI Engineer';
    if (/WEB DEV|ANDROID|\bJS\b|JAVASCRIPT/.test(normalized)) return 'Software Engineer';
    if (/PYTHON/.test(normalized)) return 'Python Developer';
    if (/CODING XPLORER|GAME DEV|ROBLOX|APP DEV/.test(normalized)) return 'Code Adventure';
    if (/3D|VIRTUAL WORLD|WEB DESIGNER|LITTLE PROGRAMMER/.test(normalized)) return 'Junior Coder';
    return otherTrack;
  };

  const materialGroups = {};
  students.forEach(student => {
    const label = levelLabel(student.level);
    if (!materialGroups[label]) {
      const track = inferTrack(student.level);
      materialGroups[label] = { count: 0, track, color: trackColors[track] || palette.green };
    }
    materialGroups[label].count += 1;
  });

  const materialStats = Object.entries(materialGroups)
    .map(([label, data]) => ({ label, ...data }))
    .sort((a, b) => b.count - a.count);
  const maxMaterialCount = Math.max(1, ...materialStats.map(item => item.count));
  const ptmPercent = students.length > 0 ? Math.round((ptmDone / students.length) * 100) : 0;

  const distributionColors = [palette.blue, palette.green, palette.mint, palette.yellow, palette.red, '#7C5A91', '#B05E75'];
  const buildDistribution = (getLabel, colorMap = {}) => {
    const groups = {};
    students.forEach(student => {
      const label = getLabel(student) || t('notSpecified');
      groups[label] = (groups[label] || 0) + 1;
    });
    return Object.entries(groups)
      .map(([label, count], index) => ({
        label,
        count,
        share: students.length ? count / students.length : 0,
        color: colorMap[label] || trackColors[label] || distributionColors[index % distributionColors.length],
      }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  };

  const reportActivityLabel = student => {
    const dates = (student.progressNotes || [])
      .map(note => new Date(note.date).getTime())
      .filter(Number.isFinite);
    if (!dates.length) return t('trackingNoReport');
    const ageDays = Math.max(0, Math.floor((Date.now() - Math.max(...dates)) / 86400000));
    if (ageDays <= 30) return t('trackingRecentReport');
    if (ageDays <= 60) return t('trackingFollowUpReport');
    return t('trackingOverdueReport');
  };

  const trackingModes = [
    {
      key: 'track',
      label: t('trackByProgram'),
      icon: 'route',
      items: buildDistribution(student => inferTrack(student.level)),
    },
    {
      key: 'category',
      label: t('trackByCategory'),
      icon: 'category',
      items: buildDistribution(
        student => student.category || t('notSpecified'),
        { KIDS: palette.green, JUNIOR: palette.blue, TEENS: palette.red }
      ),
    },
    {
      key: 'status',
      label: t('trackByStatus'),
      icon: 'task_alt',
      items: buildDistribution(
        student => {
          if (student.status === 'active') return t('active');
          if (student.status === 'inactive') return t('inactive');
          return t('notSpecified');
        },
        { [t('active')]: palette.green, [t('inactive')]: palette.red }
      ),
    },
    {
      key: 'language',
      label: t('trackByLanguage'),
      icon: 'translate',
      items: buildDistribution(
        student => {
          if (student.language === 'EN') return t('englishLanguage');
          if (student.language === 'ID') return t('indonesianLanguage');
          return t('notSpecified');
        },
        { [t('indonesianLanguage')]: palette.blue, [t('englishLanguage')]: palette.yellow }
      ),
    },
    ...(user?.role === 'admin' ? [{
      key: 'teacher',
      label: t('trackByTeacher'),
      icon: 'school',
      items: buildDistribution(student => student.teacherName),
    }] : []),
    {
      key: 'report',
      label: t('trackByReport'),
      icon: 'history',
      items: buildDistribution(reportActivityLabel, {
        [t('trackingRecentReport')]: palette.green,
        [t('trackingFollowUpReport')]: palette.yellow,
        [t('trackingOverdueReport')]: palette.red,
        [t('trackingNoReport')]: '#797C6C',
      }),
    },
  ];
  const activeTracking = trackingModes.find(mode => mode.key === trackingMode) || trackingModes[0];

  return (
    <div>
      <div style={{ marginBottom: '24px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
        <div>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '999px', background: 'var(--badge-bg)', color: 'var(--accent)', fontSize: '0.72rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>workspace_premium</span>
            {t('lmsOverview')}
          </span>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--text-primary)', margin: 0 }}>
            {t('hello')}, {user?.name}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '7px 0 0', lineHeight: 1.6 }}>
            {t('welcomeDashboardText')} {t('branchName')}
          </p>
        </div>
        <img src="/images/logo.png" alt="Timedoor Academy" style={{ height: '38px', objectFit: 'contain' }} />
      </div>

      {error && (
        <div style={{ background: 'rgba(170,55,28,0.1)', border: '1px solid rgba(170,55,28,0.24)', borderRadius: '14px', padding: '11px 14px', color: 'var(--pink)', fontSize: '0.84rem', fontWeight: 700, marginBottom: '16px' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '16px', marginBottom: '22px' }}>
        <StatCard icon="groups" label={t('totalStudents')} value={students.length} color={palette.blue} />
        <StatCard icon="check_circle" label={t('activeStudents')} value={active} color={palette.green} />
        <StatCard icon="event_available" label={t('ptmCompleted')} value={ptmDone} color={palette.mint} />
        <StatCard icon="laptop_mac" label={t('laptopRentals')} value={laptopRent} color={palette.yellow} />
        {user?.role === 'admin' && <StatCard icon="school" label={t('teacherCount')} value={teachers.length} color={palette.red} />}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px', marginBottom: '22px' }}>
        <Panel title={t('trackDistribution')} subtitle={t('trackingOverviewDesc')} icon="bar_chart">
          <div role="tablist" aria-label={t('trackDistribution')} style={{ display: 'flex', flexWrap: 'wrap', gap: '7px', marginBottom: '18px' }}>
            {trackingModes.map(mode => {
              const selected = activeTracking.key === mode.key;
              return (
                <button
                  key={mode.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setTrackingMode(mode.key)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '7px 10px',
                    borderRadius: '999px',
                    border: selected ? '1px solid var(--accent)' : '1px solid var(--border)',
                    background: selected ? 'var(--badge-bg)' : 'var(--bg-secondary)',
                    color: selected ? 'var(--accent)' : 'var(--text-muted)',
                    fontSize: '0.72rem',
                    fontWeight: 900,
                    cursor: 'pointer',
                  }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '15px' }}>{mode.icon}</span>
                  {mode.label}
                </button>
              );
            })}
          </div>

          {activeTracking.items.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.86rem', padding: '16px 0' }}>{t('noMaterialData')}</div>
          ) : (
            <div style={{ maxHeight: '238px', overflowY: 'auto', paddingRight: '5px' }}>
              {activeTracking.items.map(item => (
                <div key={item.label} style={{ marginBottom: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 800, marginBottom: '6px', gap: '12px' }}>
                    <span title={item.label} style={{ color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.label}</span>
                    <span style={{ color: item.color, whiteSpace: 'nowrap' }}>
                      {t('trackingCountWithPercent', { count: item.count, percent: Math.round(item.share * 100) })}
                    </span>
                  </div>
                  <div style={{ background: 'var(--bg-secondary)', borderRadius: '999px', height: '9px', overflow: 'hidden' }}>
                    <div style={{ width: (item.share * 100) + '%', height: '100%', minWidth: item.count ? '6px' : 0, background: item.color, borderRadius: '999px', transition: 'width 0.8s ease' }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel title={t('ptmProgress')} icon="donut_small">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '14px', minHeight: '190px' }}>
            <div style={{ position: 'relative', width: '128px', height: '128px' }}>
              <svg viewBox="0 0 36 36" style={{ width: '128px', height: '128px', transform: 'rotate(-90deg)' }}>
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="var(--bg-secondary)" strokeWidth="3" />
                <circle cx="18" cy="18" r="15.9" fill="none" stroke={palette.green} strokeWidth="3" strokeDasharray={`${ptmPercent} 100`} strokeLinecap="round" />
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                <span style={{ fontSize: '1.55rem', fontWeight: 900, color: palette.green }}>{ptmPercent}%</span>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 700 }}>{t('completed')}</span>
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '0.92rem' }}>{t('ptmDoneOfStudents', { done: ptmDone, total: students.length })}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '3px' }}>{t('ptmAlreadyDone')}</div>
            </div>
          </div>
        </Panel>
      </div>

      <Panel title={t('materialInterestChart')} subtitle={t('materialInterestDesc')} icon="menu_book">
        {materialStats[0] && (
          <span style={{ display: 'inline-flex', fontSize: '0.75rem', background: `${materialStats[0].color}14`, color: materialStats[0].color, padding: '6px 11px', borderRadius: '999px', fontWeight: 900, marginBottom: '16px' }}>
            {t('topMaterial', { name: materialStats[0].label })}
          </span>
        )}

        {materialStats.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t('noMaterialData')}</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {materialStats.slice(0, 8).map((item, index) => (
              <div key={item.label} style={{ display: 'grid', gridTemplateColumns: 'minmax(180px, 260px) 1fr auto', gap: '12px', alignItems: 'center' }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.84rem', fontWeight: 900, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {index + 1}. {item.label}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>{item.track}</div>
                </div>
                <div style={{ height: '12px', borderRadius: '999px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                  <div style={{ width: `${(item.count / maxMaterialCount) * 100}%`, height: '100%', background: item.color, borderRadius: '999px', transition: 'width 0.8s ease' }} />
                </div>
                <div style={{ fontSize: '0.8rem', fontWeight: 900, color: item.color, whiteSpace: 'nowrap' }}>
                  {t('studentsCount', { count: item.count })}
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <div style={{ height: '22px' }} />

      <Panel title={t('studentList')} icon="format_list_bulleted">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
          {students.slice(0, 6).map(student => {
            const level = LEVELS.find(item => item.value === student.level);
            const initials = (student.nickname || student.name || '?').charAt(0);
            return (
              <div key={student.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '11px', borderRadius: '16px', background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '13px', background: 'linear-gradient(135deg,#036F00,#3EE72D)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 900, fontSize: '1rem', flexShrink: 0 }}>
                  {initials}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 900, fontSize: '0.88rem', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{student.name}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>{student.teacherName || '-'} - {levelLabel(student.level)}</div>
                </div>
                <span className={student.status === 'active' ? 'badge badge-green' : 'badge badge-pink'} style={{ flexShrink: 0 }}>
                  {student.status === 'active' ? t('active') : t('inactive')}
                </span>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
};

export default Dashboard;
