// API utility: semua request backend dikumpulkan di sini agar komponen tidak perlu menulis fetch berulang.
const runtimeConfig = typeof window !== 'undefined' ? window.__TIMEDOOR_CONFIG__ : {};
const BASE_URL = runtimeConfig?.API_URL || process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Token disimpan saat login backend berhasil.
const getToken = () => sessionStorage.getItem('timedoor_token');

export const isApiConfigured = () => Boolean(runtimeConfig?.API_URL || process.env.REACT_APP_API_URL);
export const isApiEnabled = () => isApiConfigured() && Boolean(getToken());

// Header standar untuk JSON dan Authorization bila token tersedia.
const headers = () => ({
  'Content-Type': 'application/json',
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
});

// Response handler seragam: error HTTP dilempar sebagai Error agar mudah ditangkap UI.
const handleResponse = async (res) => {
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(data.message || 'Terjadi kesalahan');
  return data;
};

const request = (path, options = {}) =>
  fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: { ...headers(), ...(options.headers || {}) },
    ...(options.body ? { body: JSON.stringify(options.body) } : {}),
  }).then(handleResponse);

const normalizeId = (item) => item?.id || item?._id || '';
const normalizeTeacherRef = (teacherId, teacherName) => {
  if (teacherId && typeof teacherId === 'object') {
    return {
      teacherId: normalizeId(teacherId),
      teacherName: teacherName || teacherId.name || '',
    };
  }
  return { teacherId: teacherId || '', teacherName: teacherName || '' };
};

export const normalizeUser = (user = {}) => ({
  ...user,
  id: normalizeId(user),
});

export const normalizeTeacher = (teacher = {}) => normalizeUser(teacher);

export const normalizeStudent = (student = {}) => {
  const teacher = normalizeTeacherRef(student.teacherId, student.teacherName);
  return {
    ...student,
    ...teacher,
    id: normalizeId(student),
    progressNotes: (student.progressNotes || []).map(note => ({
      ...note,
      id: normalizeId(note),
    })),
  };
};

// Endpoint autentikasi.
export const authAPI = {
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: { email, password } })
      .then(data => ({ ...data, user: normalizeUser(data.user) })),
  me: () => request('/auth/me').then(data => ({ ...data, user: normalizeUser(data.user) })),
};

// Endpoint manajemen siswa.
export const studentsAPI = {
  getAll: () => request('/students').then(data => data.map(normalizeStudent)),
  getOne: (id) => request(`/students/${id}`).then(normalizeStudent),
  create: (data) => request('/students', { method: 'POST', body: data }).then(normalizeStudent),
  update: (id, data) => request(`/students/${id}`, { method: 'PUT', body: data }).then(normalizeStudent),
  delete: (id) => request(`/students/${id}`, { method: 'DELETE' }),
  addNote: (id, note, date) => request(`/students/${id}/notes`, { method: 'POST', body: { note, date } }).then(normalizeStudent),
  updateNote: (studentId, noteId, note, date) => request(`/students/${studentId}/notes/${noteId}`, { method: 'PUT', body: { note, date } }).then(normalizeStudent),
  deleteNote: (studentId, noteId) => request(`/students/${studentId}/notes/${noteId}`, { method: 'DELETE' }).then(normalizeStudent),
  togglePTM: (id, ptmDone, ptmSchedule) => request(`/students/${id}/ptm`, { method: 'PATCH', body: { ptmDone, ptmSchedule } }).then(normalizeStudent),
};

// Endpoint manajemen guru.
export const teachersAPI = {
  getAll: () => request('/teachers').then(data => data.map(normalizeTeacher)),
  getOne: (id) => request(`/teachers/${id}`).then(data => ({
    ...normalizeTeacher(data),
    students: (data.students || []).map(normalizeStudent),
  })),
  create: (data) => request('/teachers', { method: 'POST', body: data }).then(normalizeTeacher),
  update: (id, data) => request(`/teachers/${id}`, { method: 'PUT', body: data }).then(normalizeTeacher),
  delete: (id) => request(`/teachers/${id}`, { method: 'DELETE' }),
  migrateStudents: (fromTeacherId, migrationPlan) =>
    request(`/teachers/${fromTeacherId}/migrate`, { method: 'PATCH', body: { assignments: migrationPlan } }),
};
