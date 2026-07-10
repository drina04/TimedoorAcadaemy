import React from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../hooks/useTheme';
import { useAuth } from '../../hooks/useAuth';
import { changeToNextLanguage, getLanguageToggleLabel } from '../../utils/language';

const Topbar = ({ onMenuToggle }) => {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const roleLabel = user?.role === 'admin' ? t('adminRole') : t('teacherRole');

  return (
    <header className="topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
        <button
          onClick={onMenuToggle}
          className="menu-toggle"
          aria-label={t('openMenu')}
          style={{
            width: '38px',
            height: '38px',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '999px',
            border: '1px solid var(--border)',
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            cursor: 'pointer',
            display: 'none',
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>menu</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '12px',
            background: 'var(--badge-bg)',
            color: 'var(--accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>school</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 700, lineHeight: 1.2 }}>
              {t('branchLabel')}
            </div>
            <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: '1rem', fontWeight: 900, color: 'var(--text-primary)', lineHeight: 1.25, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.role === 'admin' ? t('welcomeAdmin') : t('welcomeTeacher')}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <button
          onClick={() => changeToNextLanguage(i18n)}
          className="btn btn-outline"
          style={{ padding: '8px 13px', minHeight: '36px', fontSize: '0.78rem' }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '17px' }}>language</span>
          {getLanguageToggleLabel(i18n.language)}
        </button>

        <button
          onClick={toggleTheme}
          className="btn btn-outline"
          aria-label={t('themeToggle')}
          style={{ width: '38px', minHeight: '36px', padding: 0 }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
            {theme === 'dark' ? 'light_mode' : 'dark_mode'}
          </span>
        </button>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '9px',
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: '999px',
          padding: '5px 12px 5px 6px',
          boxShadow: '0 8px 18px rgba(48, 52, 39, 0.05)',
        }}>
          <div style={{
            width: '30px',
            height: '30px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #036F00, #3EE72D)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 900,
            fontSize: '0.86rem',
          }}>
            {user?.name?.charAt(0) || '?'}
          </div>
          <div style={{ fontSize: '0.78rem', lineHeight: 1.2 }}>
            <div style={{ fontWeight: 800, color: 'var(--text-primary)', maxWidth: '130px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem', textTransform: 'capitalize' }}>{roleLabel}</div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
