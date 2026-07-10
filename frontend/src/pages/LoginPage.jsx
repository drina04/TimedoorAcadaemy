import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { changeToNextLanguage, getLanguageToggleLabel } from '../utils/language';

const controlButton = {
  width: '40px',
  height: '40px',
  borderRadius: '999px',
  border: '1px solid var(--border)',
  background: 'rgba(255,255,255,0.72)',
  color: 'var(--text-primary)',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  boxShadow: '0 8px 18px rgba(48, 52, 39, 0.06)',
};

const LoginPage = () => {
  const { t, i18n } = useTranslation();
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('admin');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);

  const handleLogin = async (event) => {
    event?.preventDefault();
    if (!email || !password) return setError(t('loginErrorRequired'));

    setLoading(true);
    setError('');
    const result = await login(email, password);
    setLoading(false);

    if (result.success) navigate('/dashboard');
    else setError(result.error || t('loginErrorFailed'));
  };

  const quickFill = (nextRole) => {
    setRole(nextRole);
    if (nextRole === 'admin') {
      setEmail('admin_sukomanunggal');
      setPassword('ADM-20251020-017');
      return;
    }

    setEmail('TCR20251022314');
    setPassword('TCR20251022314');
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-primary)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden',
      padding: '32px 18px',
    }}>
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', top: '-140px', right: '-120px', width: '360px', height: '360px', borderRadius: '50%', background: 'rgba(62,231,45,0.18)', filter: 'blur(70px)' }} />
        <div style={{ position: 'absolute', bottom: '-160px', left: '-120px', width: '360px', height: '360px', borderRadius: '50%', background: 'rgba(253,212,0,0.14)', filter: 'blur(78px)' }} />
      </div>

      <div style={{ position: 'fixed', top: '18px', right: '18px', display: 'flex', gap: '8px', zIndex: 10 }}>
        <button onClick={() => changeToNextLanguage(i18n)} style={controlButton} aria-label={t('changeLanguage')}>
          <span style={{ fontSize: '0.78rem', fontWeight: 900 }}>{getLanguageToggleLabel(i18n.language)}</span>
        </button>
        <button onClick={toggleTheme} style={controlButton} aria-label={t('themeToggle')}>
          <span className="material-symbols-outlined" style={{ fontSize: '19px' }}>{theme === 'dark' ? 'light_mode' : 'dark_mode'}</span>
        </button>
      </div>

      <div className="card" style={{
        width: '100%',
        maxWidth: '960px',
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) minmax(340px, 430px)',
        overflow: 'hidden',
        position: 'relative',
        zIndex: 1,
      }}>
        <div style={{ minHeight: '560px', position: 'relative', display: 'flex', alignItems: 'flex-end', padding: '42px', background: '#0D0F08' }}>
          <img src="/images/edutech.jpg" alt="Timedoor Academy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.82 }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(13,15,8,0.12), rgba(13,15,8,0.78))' }} />
          <div style={{ position: 'relative', color: 'white', maxWidth: '430px' }}>
            <img src="/images/logo.png" alt="Timedoor Academy" style={{ height: '44px', width: 'auto', objectFit: 'contain', marginBottom: '22px', filter: 'brightness(0) invert(1)' }} />
            <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: '2.35rem', lineHeight: 1.08, fontWeight: 900, marginBottom: '14px' }}>
              {t('loginHeroTitle')}
            </div>
            <p style={{ color: 'rgba(255,255,255,0.78)', lineHeight: 1.7, fontSize: '0.95rem' }}>
              {t('loginHeroDesc')}
            </p>
          </div>
        </div>

        <form onSubmit={handleLogin} style={{ padding: '42px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '20px', background: 'var(--bg-card)' }}>
          <div>
            <Link to="/" style={{ color: 'var(--accent)', fontWeight: 800, fontSize: '0.8rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '18px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '17px' }}>arrow_back</span>
              {t('backToLanding')}
            </Link>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--text-primary)', margin: 0 }}>{t('loginFormTitle')}</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '8px' }}>{t('loginFormSubtitle')}</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', background: 'var(--bg-secondary)', borderRadius: '999px', padding: '5px', border: '1px solid var(--border)' }}>
            {['admin', 'teacher'].map(item => (
              <button
                key={item}
                type="button"
                onClick={() => quickFill(item)}
                style={{
                  padding: '10px 12px',
                  borderRadius: '999px',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: 900,
                  fontSize: '0.84rem',
                  background: role === item ? 'var(--bg-card)' : 'transparent',
                  color: role === item ? 'var(--accent)' : 'var(--text-muted)',
                  boxShadow: role === item ? '0 8px 18px rgba(48,52,39,0.08)' : 'none',
                }}
              >
                {item === 'admin' ? t('adminRole') : t('teacherRole')}
              </button>
            ))}
          </div>

          {error && (
            <div style={{ background: 'rgba(170,55,28,0.1)', border: '1px solid rgba(170,55,28,0.24)', borderRadius: '14px', padding: '11px 14px', color: 'var(--pink)', fontSize: '0.84rem', fontWeight: 700 }}>
              {error}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">{t('email')}</label>
            <input className="form-input" type="text" value={email} onChange={event => setEmail(event.target.value)} placeholder="TCR20251022314" />
          </div>

          <div className="form-group" style={{ position: 'relative' }}>
            <label className="form-label">{t('password')}</label>
            <input className="form-input" type={showPass ? 'text' : 'password'} value={password} onChange={event => setPassword(event.target.value)} placeholder={t('password')} style={{ paddingRight: '46px' }} />
            <button type="button" onClick={() => setShowPass(current => !current)} aria-label={t('togglePasswordVisibility')} style={{ position: 'absolute', right: '10px', bottom: '8px', width: '32px', height: '32px', borderRadius: '50%', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '19px' }}>{showPass ? 'visibility_off' : 'visibility'}</span>
            </button>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '13px 18px', marginTop: '4px' }}>
            {loading ? t('loggingIn') : t('loginBtn')}
          </button>
        </form>
      </div>

      <style>{`
        @media (max-width: 820px) {
          form[style*="padding: 42px"] { padding: 30px 22px !important; }
          div[style*="grid-template-columns: minmax(0, 1fr) minmax(340px, 430px)"] { grid-template-columns: 1fr !important; max-width: 460px !important; }
          div[style*="min-height: 560px"] { display: none !important; }
        }
      `}</style>
    </div>
  );
};

export default LoginPage;
