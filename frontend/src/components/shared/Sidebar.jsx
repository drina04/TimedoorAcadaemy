import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../hooks/useAuth';

const navIconStyle = {
  fontSize: '20px',
  width: '22px',
  textAlign: 'center',
};

const Sidebar = ({ isOpen, onClose }) => {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const adminLinks = [
    { path: '/dashboard', icon: 'dashboard', label: t('dashboard') },
    { path: '/students', icon: 'groups', label: t('students') },
    { path: '/teachers', icon: 'school', label: t('teachers') },
  ];

  const teacherLinks = [
    { path: '/dashboard', icon: 'dashboard', label: t('dashboard') },
    { path: '/students', icon: 'groups', label: t('students') },
  ];

  const links = user?.role === 'admin' ? adminLinks : teacherLinks;

  const handleNav = (path) => {
    navigate(path);
    onClose?.();
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {isOpen && <div onClick={onClose} className="sidebar-overlay" style={{ position: 'fixed', inset: 0, background: 'var(--overlay)', zIndex: 99, display: 'none' }} />}
      <aside
        className={`sidebar ${isOpen ? 'open' : ''}`}
        style={{
          borderRight: '1px solid var(--border)',
          boxShadow: '12px 0 34px rgba(48, 52, 39, 0.06)',
          padding: '18px 14px',
          gap: '14px',
        }}
      >
        <div style={{ padding: '6px 8px 18px', borderBottom: '1px solid var(--border)' }}>
          <img src="/images/logo.png" alt="Timedoor Academy" style={{ height: '42px', width: 'auto', objectFit: 'contain' }} />
          <div style={{ marginTop: '14px', padding: '12px', background: 'var(--bg-secondary)', borderRadius: '18px', border: '1px solid var(--border)' }}>
            <div style={{ color: 'var(--accent)', fontSize: '0.72rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              {user?.role === 'admin' ? t('adminPanel') : t('teacherPanel')}
            </div>
            <div style={{ color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: 800, marginTop: '5px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name}
            </div>
          </div>
        </div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <div style={{ fontSize: '0.68rem', fontWeight: 900, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.12em', padding: '0 10px 8px' }}>
            {t('navigation')}
          </div>
          {links.map(link => {
            const active = location.pathname === link.path;
            return (
              <button
                key={link.path}
                onClick={() => handleNav(link.path)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '11px 12px',
                  borderRadius: '16px',
                  border: active ? '1px solid rgba(3,111,0,0.2)' : '1px solid transparent',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontWeight: 800,
                  fontSize: '0.9rem',
                  background: active ? 'var(--badge-bg)' : 'transparent',
                  color: active ? 'var(--accent)' : 'var(--text-muted)',
                  transition: 'all 0.2s ease',
                }}
              >
                <span className="material-symbols-outlined" style={navIconStyle}>{link.icon}</span>
                <span>{link.label}</span>
              </button>
            );
          })}
        </nav>

        <div style={{ paddingTop: '14px', borderTop: '1px solid var(--border)' }}>
          <div style={{ marginBottom: '10px', padding: '12px', borderRadius: '16px', background: 'var(--bg-secondary)', color: 'var(--text-muted)', fontSize: '0.78rem', lineHeight: 1.5 }}>
            {t('branchLms')}
          </div>
          <button
            onClick={handleLogout}
            className="btn btn-outline"
            style={{ width: '100%', justifyContent: 'center', color: 'var(--pink)' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>logout</span>
            {t('logout')}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;