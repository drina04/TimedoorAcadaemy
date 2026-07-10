import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

// Modal untuk menambah, mengedit, dan menghapus catatan progres siswa.
const ProgressNoteModal = ({ student, onClose, onAdd, onUpdate, onDelete }) => {
  const { t, i18n } = useTranslation();
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [editingId, setEditingId] = useState(null);
  const [editNote, setEditNote] = useState('');
  const [editDate, setEditDate] = useState(new Date().toISOString().split('T')[0]);

  const locale = (i18n.language || '').startsWith('en') ? 'en-US' : 'id-ID';
  const getNoteId = (progressNote) => progressNote.id || progressNote._id;
  const toInputDate = (value) => {
    if (!value) return new Date().toISOString().split('T')[0];
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return value;
    return parsed.toISOString().split('T')[0];
  };
  const formatDate = (value) => new Date(value).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });

  // Menyimpan catatan baru jika isi catatan tidak kosong.
  const handleAdd = () => {
    if (!note.trim()) return;
    onAdd(student.id, note.trim(), date);
    setNote('');
    onClose();
  };

  // Mengisi form edit dari catatan yang dipilih.
  const startEdit = (progressNote) => {
    setEditingId(getNoteId(progressNote));
    setEditNote(progressNote.note || '');
    setEditDate(toInputDate(progressNote.date));
  };

  // Menyimpan perubahan catatan tanpa menutup modal agar riwayat langsung terlihat.
  const handleUpdate = () => {
    if (!editingId || !editNote.trim()) return;
    onUpdate?.(student.id, editingId, editNote.trim(), editDate);
    setEditingId(null);
    setEditNote('');
  };

  // Menghapus catatan setelah konfirmasi supaya typo/entry salah bisa dibersihkan.
  const handleDelete = (noteId) => {
    if (!window.confirm(t('deleteNoteConfirm'))) return;
    onDelete?.(student.id, noteId);
    if (editingId === noteId) {
      setEditingId(null);
      setEditNote('');
    }
  };

  return (
    <div className="modal-overlay" onClick={event => event.target === event.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: '500px' }}>
        <div className="modal-header">
          <h2 style={{ fontWeight: 900, fontSize: '1rem', color: 'var(--text-primary)' }}>
            {'\u{1F4DD}'} {t('manageProgressNotes')}
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '1.3rem', cursor: 'pointer', color: 'var(--text-muted)' }}>&times;</button>
        </div>
        <div className="modal-body">
          <div style={{
            background: 'var(--badge-bg)', borderRadius: '12px', padding: '12px 16px',
            marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px',
          }}>
            <div style={{
              width: '40px', height: '40px', borderRadius: '10px',
              background: 'linear-gradient(135deg, #10AF13, #06A6F1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 800, fontSize: '1rem',
            }}>
              {(student?.nickname || student?.name || '?').charAt(0)}
            </div>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                {student?.nickname || student?.name}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {student?.lmsUsername}
              </div>
            </div>
          </div>

          {student?.progressNotes?.length > 0 && (
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {t('notesHistory')} ({student.progressNotes.length})
              </div>
              <div style={{ maxHeight: '260px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {[...student.progressNotes].reverse().map(progressNote => {
                  const noteId = getNoteId(progressNote);
                  const isEditing = editingId === noteId;

                  return (
                    <div key={noteId} style={{
                      background: 'var(--bg-secondary)', borderRadius: '10px', padding: '10px 12px',
                      border: '1px solid var(--border)',
                    }}>
                      {isEditing ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          <input type="date" className="form-input" value={editDate} onChange={event => setEditDate(event.target.value)} style={{ width: '100%' }} />
                          <textarea
                            className="form-input"
                            value={editNote}
                            onChange={event => setEditNote(event.target.value)}
                            rows={3}
                            style={{ width: '100%', resize: 'vertical', fontFamily: "'Nunito', sans-serif" }}
                          />
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                            <button onClick={() => setEditingId(null)} className="btn btn-outline" style={{ padding: '5px 10px', fontSize: '0.75rem' }}>{t('cancel')}</button>
                            <button onClick={handleUpdate} className="btn btn-primary" disabled={!editNote.trim()} style={{ padding: '5px 10px', fontSize: '0.75rem' }}>{t('save')}</button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', alignItems: 'flex-start' }}>
                            <div style={{ fontSize: '0.72rem', color: 'var(--accent2)', fontWeight: 700, marginBottom: '4px' }}>
                              {'\u{1F4C5}'} {formatDate(progressNote.date)}
                            </div>
                            <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                              <button onClick={() => startEdit(progressNote)} title={t('editNoteTitle')} style={{ padding: '4px 7px', borderRadius: '7px', border: 'none', cursor: 'pointer', background: 'rgba(255,221,44,0.15)', color: '#b89100', fontSize: '0.72rem', fontWeight: 800 }}>{'\u270F\uFE0F'}</button>
                              <button onClick={() => handleDelete(noteId)} title={t('deleteNoteTitle')} style={{ padding: '4px 7px', borderRadius: '7px', border: 'none', cursor: 'pointer', background: 'rgba(255,93,93,0.12)', color: '#FF5D5D', fontSize: '0.72rem', fontWeight: 800 }}>{'\u{1F5D1}\uFE0F'}</button>
                            </div>
                          </div>
                          <div style={{ fontSize: '0.83rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>{progressNote.note}</div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                {t('dateLabel')}
              </label>
              <input type="date" className="form-input" value={date} onChange={event => setDate(event.target.value)} style={{ width: '100%' }} />
            </div>
            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>
                {t('newProgressNote')}
              </label>
              <textarea
                className="form-input"
                value={note}
                onChange={event => setNote(event.target.value)}
                placeholder={t('progressNotePlaceholder')}
                rows={4}
                style={{ width: '100%', resize: 'vertical', fontFamily: "'Nunito', sans-serif" }}
              />
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button onClick={onClose} className="btn btn-outline">{t('cancel')}</button>
          <button onClick={handleAdd} className="btn btn-primary" disabled={!note.trim()}>
            {'\u{1F4BE}'} {t('saveNote')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProgressNoteModal;
