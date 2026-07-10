// Mock data store: dipakai saat aplikasi berjalan lokal tanpa backend.
// Struktur datanya dibuat mirip response API supaya UI bisa dipakai untuk demo.

// Akun demo untuk login lokal.
export const MOCK_USERS = {
  admin: [
    { id: 'admin1', email: 'admin_sukomanunggal', password: 'ADM-20251020-017', name: 'Admin Sukomanunggal', role: 'admin' }
  ],
  teachers: [
    { id: 'teacher1', email: 'TCR20251022314', password: 'TCR20251022314', name: 'Ellis C', role: 'teacher' },
    { id: 'teacher2', email: 'TCR20251022318', password: 'TCR20251022318', name: 'Eileen Cynthia Mark', role: 'teacher' },
    { id: 'teacher3', email: 'TCR20251022317', password: 'TCR20251022317', name: 'Elifele Fredrik', role: 'teacher' },
    { id: 'teacher4', email: 'TCR20251022313', password: 'TCR20251022313', name: 'Windu Gigih Putra Dwijaya', role: 'teacher' },
    { id: 'teacher5', email: 'TCR20260126041', password: 'TCR20260126041', name: 'Sandrina Bramudya', role: 'teacher' },
    { id: 'teacher6', email: 'TCR20251022315', password: 'TCR20251022315', name: 'Steven Radityo Haryono', role: 'teacher' },
    { id: 'teacher7', email: 'TCR20251022325', password: 'TCR20251022325', name: 'Brivio Darren', role: 'teacher' },
    { id: 'teacher8', email: 'TCR20251022326', password: 'TCR20251022326', name: 'Marc Oliver Silas', role: 'teacher' },
    { id: 'teacher9', email: 'TCR20251101001', password: 'TCR20251101001', name: 'Adriano Emmanuel', role: 'teacher' },
    { id: 'teacher10', email: 'TCR20251128073', password: 'TCR20251128073', name: 'Trevor Jesse', role: 'teacher' },
    { id: 'teacher11', email: 'TCR20251203003', password: 'TCR20251203003', name: 'Mansur Firmansah', role: 'teacher' },
    { id: 'teacher12', email: 'TCR20260504002', password: 'TCR20260504002', name: 'Vincent Marcelo Pranoto', role: 'teacher' },
    { id: 'teacher13', email: 'TCR20260504003', password: 'TCR20260504003', name: 'Franco Jackson Chandra', role: 'teacher' },
    { id: 'teacher14', email: 'TCR20260608018', password: 'TCR20260608018', name: 'Rayhan Ramadhani Hendra Atmadja', role: 'teacher' },
  ]
};

// Daftar level kurikulum untuk dropdown, badge, dan statistik dashboard.
export const LEVELS = [
  // Junior Coder
  { value: '3D_ANIMATOR', label: '3D Animator', track: 'Junior Coder', color: 'purple' },
  { value: 'WEBSITE_DESIGNER', label: 'Website Designer', track: 'Junior Coder', color: 'blue' },
  { value: 'VIRTUAL_WORLD_MAKER', label: 'Virtual World Maker + STEM', track: 'Junior Coder', color: 'green' },
  { value: 'LITTLE_PROGRAMMER', label: 'Little Programmer', track: 'Junior Coder', color: 'yellow' },
  // Code Adventure
  { value: 'CODING_XPLORER', label: 'Coding Xplorer', track: 'Code Adventure', color: 'blue' },
  { value: 'GAME_DEV_CONSTRUCT', label: 'Game Dev with Construct', track: 'Code Adventure', color: 'green' },
  { value: 'CODE_DESIGNER_ROBLOX', label: 'Code & Designer with Roblox', track: 'Code Adventure', color: 'purple' },
  { value: 'INTERACTIVE_ROBLOX', label: 'Interactive Mechanics on Roblox', track: 'Code Adventure', color: 'pink' },
  { value: 'FULL_STACK_ROBLOX', label: 'Full Stack Programming for Roblox', track: 'Code Adventure', color: 'yellow' },
  { value: 'ADVANCED_LUA_ROBLOX', label: 'Advanced Lua Coding with Roblox', track: 'Code Adventure', color: 'blue' },
  // Python Developer
  { value: 'PYTHON_CODER', label: 'Python Coder', track: 'Python Developer', color: 'green' },
  { value: 'PYTHON_GAME_DEV', label: 'Python Game Dev', track: 'Python Developer', color: 'blue' },
  { value: 'PYTHON_FOR_AI', label: 'Python for AI', track: 'Python Developer', color: 'purple' },
  // Software Engineer
  { value: 'JAVASCRIPT_DEV', label: 'JavaScript Developer', track: 'Software Engineer', color: 'yellow' },
  { value: 'WEBSITE_DEV', label: 'Website Developer', track: 'Software Engineer', color: 'blue' },
  { value: 'ANDROID_DEV', label: 'Android Apps Developer', track: 'Software Engineer', color: 'green' },
  // AI Engineer
  { value: 'PYTHON_DATA_SCIENCE', label: 'Python for Data Science', track: 'AI Engineer', color: 'purple' },
  { value: 'AI_MACHINE_LEARNING', label: 'AI Machine Learning', track: 'AI Engineer', color: 'pink' },
  { value: 'AI_COMPUTER_VISION', label: 'AI Computer Vision', track: 'AI Engineer', color: 'blue' },
];

// Kategori umur siswa.
export const CATEGORIES = [
  { value: 'KIDS', label: 'Kids', ageRange: '5-9 yr', color: 'green' },
  { value: 'JUNIOR', label: 'Junior', ageRange: '7-10 yr', color: 'blue' },
  { value: 'TEENS', label: 'Teens', ageRange: '11-18 yr', color: 'purple' },
];

// Opsi umum yang dipakai di form siswa.
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const PROJECT_TYPES = ['Scratch', 'App Inventor', 'Construct3', 'Roblox Studio', 'Python', 'JavaScript', 'HTML/CSS', 'Unity', 'CoSpaces', 'Other'];

// Data siswa disimpan di memory, jadi akan reset saat halaman di-refresh.
let students = [
  {
    id: 's1', no: 17,
    name: 'Syailendra Yudha Pratama',
    nickname: 'Lendra',
    lmsUsername: '20240230101',
    rentLaptop: false,
    category: 'TEENS',
    level: '3D_ANIMATOR',
    language: 'ID',
    teacherId: 'teacher2',
    teacherName: 'Eileen Cynthia Mark',
    lessonDay1: 'Saturday', lessonTime1: '13:30-15:00',
    lessonDay2: '', lessonTime2: '',
    frequency: 'ONCE',
    scratchAccount: '',
    coSpaceNo: '',
    googleAccount: '',
    projectType: 'Roblox Studio',
    projectTitle: '',
    projectLink: '',
    ptmDone: false,
    ptmSchedule: '',
    status: 'active',
    progressNotes: [
      { id: 'p1', date: '2024-03-02', note: 'Bisa mengikuti namun masih kesulitan dalam membaca', teacherId: 'teacher2' },
      { id: 'p2', date: '2024-03-09', note: 'Agak kesusahan untuk mengetiknya, perlu improve untuk ketiknya', teacherId: 'teacher2' },
      { id: 'p3', date: '2024-03-16', note: 'Sudah cukup mempelajari algorithm dan bisa dilakukan sendiri', teacherId: 'teacher2' },
    ]
  },
  {
    id: 's2', no: 26,
    name: 'Faeyza Naeemullah Afif',
    nickname: 'Faeyza',
    lmsUsername: '20240400901',
    rentLaptop: false,
    category: 'KIDS',
    level: 'CODING_XPLORER',
    language: 'ID',
    teacherId: 'teacher1',
    teacherName: 'Ellis C',
    lessonDay1: 'Saturday', lessonTime1: '09:00-10:30',
    lessonDay2: '', lessonTime2: '',
    frequency: 'ONCE',
    scratchAccount: '',
    coSpaceNo: '',
    googleAccount: '',
    projectType: 'Scratch',
    projectTitle: '',
    projectLink: '',
    ptmDone: false,
    ptmSchedule: '',
    status: 'active',
    progressNotes: [
      { id: 'p4', date: '2024-05-11', note: 'Bisa mengikuti dengan baik', teacherId: 'teacher1' },
      { id: 'p5', date: '2024-05-18', note: 'Bisa mengikuti dengan baik', teacherId: 'teacher1' },
      { id: 'p6', date: '2024-06-08', note: 'Bisa mengikuti lesson', teacherId: 'teacher1' },
    ]
  },
  {
    id: 's3', no: 27,
    name: 'Valentino Kennard',
    nickname: 'Valen',
    lmsUsername: '20240406601',
    rentLaptop: false,
    category: 'TEENS',
    level: 'CODING_XPLORER',
    language: 'EN',
    teacherId: 'teacher3',
    teacherName: 'Elifele Fredrik',
    lessonDay1: 'Saturday', lessonTime1: '10:30-12:00',
    lessonDay2: '', lessonTime2: '',
    frequency: 'ONCE',
    scratchAccount: '',
    coSpaceNo: '',
    googleAccount: '',
    projectType: 'Scratch',
    projectTitle: '',
    projectLink: '',
    ptmDone: false,
    ptmSchedule: '',
    status: 'active',
    progressNotes: [
      { id: 'p7', date: '2024-04-20', note: 'Sudah selesai lesson 1', teacherId: 'teacher3' },
      { id: 'p8', date: '2024-04-27', note: 'Dapat mengerjakan modul dengan baik dan mandiri', teacherId: 'teacher3' },
    ]
  },
  {
    id: 's4', no: 28,
    name: 'Achmad Habibi Rafif Hibatullah',
    nickname: 'Habibi',
    lmsUsername: '20240401901',
    rentLaptop: false,
    category: 'KIDS',
    level: 'CODING_XPLORER',
    language: 'ID',
    teacherId: 'teacher1',
    teacherName: 'Ellis C',
    lessonDay1: 'Saturday', lessonTime1: '13:30-15:00',
    lessonDay2: '', lessonTime2: '',
    frequency: 'ONCE',
    scratchAccount: '',
    coSpaceNo: '',
    googleAccount: '',
    projectType: 'App Inventor',
    projectTitle: 'Sky Shooter',
    projectLink: 'https://scratch.mit.edu/projects/example1',
    ptmDone: false,
    ptmSchedule: '',
    status: 'active',
    progressNotes: [
      { id: 'p9', date: '2024-04-20', note: 'Lesson 1. Aktif bertanya jika mengalami kendala. Dapat menyelesaikan puzzle di lesson tanpa bantuan. Dapat fokus belajar dengan baik. Cuma sedikit stuck saat menemukan puzzle yang susah', teacherId: 'teacher1' },
      { id: 'p10', date: '2024-05-04', note: 'Untuk Looping sudah baik namun masih perlu lebih banyak latihan agar lebih terbiasa dalam looping. Note scrach kurang ubur ubur atas bawah', teacherId: 'teacher1' },
    ]
  },
  {
    id: 's5', no: 29,
    name: 'Achmad Dzaki Fakhruddin Rizqullah',
    nickname: 'Dzaki',
    lmsUsername: '20240401902',
    rentLaptop: false,
    category: 'KIDS',
    level: 'CODING_XPLORER',
    language: 'ID',
    teacherId: 'teacher1',
    teacherName: 'Ellis C',
    lessonDay1: 'Saturday', lessonTime1: '13:30-15:00',
    lessonDay2: '', lessonTime2: '',
    frequency: 'ONCE',
    scratchAccount: '',
    coSpaceNo: '',
    googleAccount: '',
    projectType: 'Scratch',
    projectTitle: 'Space Adventure',
    projectLink: '',
    ptmDone: false,
    ptmSchedule: '',
    status: 'active',
    progressNotes: [
      { id: 'p11', date: '2024-04-20', note: 'Lesson 1. Aktif bertanya jika mengalami kendala. Dapat menyelesaikan puzzle di lesson tanpa bantuan. Dapat fokus belajar dengan baik', teacherId: 'teacher1' },
      { id: 'p12', date: '2024-05-04', note: 'Lesson 2 sudah menguasai materi dengan baik. Punya inisiatif ketika mengalami kesulitan. Menyelesaikan lesson dengan kemampuan sendiri tanpa bantuan. Note scrach kurang ubur ubur atas bawah', teacherId: 'teacher1' },
    ]
  },
  {
    id: 's6', no: 5,
    name: 'Kevin Immanuel Iwantoro',
    nickname: 'Kevin',
    lmsUsername: '20240217501',
    rentLaptop: false,
    category: 'TEENS',
    level: 'CODING_XPLORER',
    language: 'ID',
    teacherId: 'teacher5',
    teacherName: 'Sandrina Bramudya',
    lessonDay1: '', lessonTime1: '',
    lessonDay2: '', lessonTime2: '',
    frequency: 'ONCE',
    scratchAccount: '',
    coSpaceNo: '',
    googleAccount: '',
    projectType: '',
    projectTitle: '',
    projectLink: '',
    ptmDone: false,
    ptmSchedule: '',
    status: 'inactive',
    progressNotes: []
  },
  {
    id: 's7', no: 6,
    name: 'Raycliff Prince Lievinson',
    nickname: 'Raycliff',
    lmsUsername: '20240225401',
    rentLaptop: false,
    category: 'TEENS',
    level: 'CODING_XPLORER',
    language: 'ID',
    teacherId: 'teacher4',
    teacherName: 'Windu Gigih Putra Dwijaya',
    lessonDay1: '', lessonTime1: '',
    lessonDay2: '', lessonTime2: '',
    frequency: 'ONCE',
    scratchAccount: 'biwa401',
    scratchPassword: 'biwapass',
    coSpaceNo: '',
    googleAccount: '',
    projectType: 'Scratch',
    projectTitle: '',
    projectLink: '',
    ptmDone: true,
    ptmSchedule: '',
    status: 'inactive',
    progressNotes: []
  },
  {
    id: 's8', no: 9,
    name: 'Kenny Tanzil',
    nickname: 'Kenny',
    lmsUsername: '20240227001',
    rentLaptop: false,
    category: 'TEENS',
    level: 'PYTHON_CODER',
    language: 'EN',
    teacherId: 'teacher1',
    teacherName: 'Ellis C',
    lessonDay1: '', lessonTime1: '',
    lessonDay2: '', lessonTime2: '',
    frequency: 'ONCE',
    scratchAccount: 'kinkan001',
    scratchPassword: 'kinkanpass',
    coSpaceNo: '',
    googleAccount: '',
    projectType: 'Python',
    projectTitle: 'Rock Paper Scissors AI',
    projectLink: '',
    ptmDone: true,
    ptmSchedule: '2024-09-28',
    status: 'inactive',
    progressNotes: []
  },
  {
    id: 's35', no: 35,
    name: 'Muhammad Quthbie Tsaqib Brawijaya Dilan',
    nickname: 'Dilan',
    lmsUsername: '20240437101',
    rentLaptop: false,
    category: 'KIDS',
    level: 'CODING_XPLORER',
    language: 'ID',
    teacherId: 'teacher1',
    teacherName: 'Ellis C',
    lessonDay1: 'Saturday', lessonTime1: '13:30-15:00',
    lessonDay2: '', lessonTime2: '',
    frequency: 'ONCE',
    scratchAccount: '',
    coSpaceNo: '',
    googleAccount: '',
    projectType: 'Scratch',
    projectTitle: '',
    projectLink: '',
    ptmDone: false,
    ptmSchedule: '',
    status: 'active',
    progressNotes: [
      { id: 'p20', date: '2024-05-22', note: 'Bisa mengikuti lesson dengan baik', teacherId: 'teacher1' },
      { id: 'p21', date: '2024-06-05', note: 'Bisa mengikuti dengan baik. 40% terakhir dikerjakan sendiri di rumah', teacherId: 'teacher1' },
    ]
  }
];

let nextId = 100;

// API mini berbasis memory agar komponen frontend bisa CRUD tanpa server.
export const db = {
  // Siswa
  getStudents: () => [...students],
  getStudentsByTeacher: (teacherId) => students.filter(s => s.teacherId === teacherId),
  getStudent: (id) => students.find(s => s.id === id),
  addStudent: (data) => {
    const newStudent = { ...data, id: `s${nextId++}`, progressNotes: [] };
    students.push(newStudent);
    return newStudent;
  },
  updateStudent: (id, data) => {
    const idx = students.findIndex(s => s.id === id);
    if (idx !== -1) {
      students[idx] = { ...students[idx], ...data };
      return students[idx];
    }
    return null;
  },
  deleteStudent: (id) => {
    students = students.filter(s => s.id !== id);
  },
  addProgressNote: (studentId, note, teacherId, date) => {
    const student = students.find(s => s.id === studentId);
    if (student) {
      const newNote = {
        id: `p${Date.now()}`,
        date: date || new Date().toISOString().split('T')[0],
        note,
        teacherId
      };
      student.progressNotes.push(newNote);
      return newNote;
    }
    return null;
  },
  updateProgressNote: (studentId, noteId, data) => {
    const student = students.find(s => s.id === studentId);
    const note = student?.progressNotes?.find(p => p.id === noteId);
    if (!note) return null;
    note.note = data.note ?? note.note;
    note.date = data.date ?? note.date;
    return note;
  },
  deleteProgressNote: (studentId, noteId) => {
    const student = students.find(s => s.id === studentId);
    if (!student?.progressNotes) return false;
    const before = student.progressNotes.length;
    student.progressNotes = student.progressNotes.filter(p => p.id !== noteId);
    return student.progressNotes.length !== before;
  },

  // Guru
  getTeachers: () => [...MOCK_USERS.teachers],
  getTeacher: (id) => MOCK_USERS.teachers.find(t => t.id === id),
  addTeacher: (data) => {
    const newTeacher = { ...data, id: `teacher${Date.now()}`, role: 'teacher', password: data.password || data.email };
    MOCK_USERS.teachers.push(newTeacher);
    return newTeacher;
  },
  updateTeacher: (id, data) => {
    const idx = MOCK_USERS.teachers.findIndex(t => t.id === id);
    if (idx !== -1) { MOCK_USERS.teachers[idx] = { ...MOCK_USERS.teachers[idx], ...data }; return MOCK_USERS.teachers[idx]; }
    return null;
  },
  deleteTeacher: (id) => {
    const idx = MOCK_USERS.teachers.findIndex(t => t.id === id);
    if (idx !== -1) MOCK_USERS.teachers.splice(idx, 1);
  },
  migrateStudents: (fromTeacherId, migrationPlan) => {
    if (!fromTeacherId || !Array.isArray(migrationPlan) || migrationPlan.length === 0) {
      return { migrated: 0, summary: {} };
    }

    const teacherMap = Object.fromEntries(MOCK_USERS.teachers.map(teacher => [teacher.id, teacher]));
    const planMap = new Map(
      migrationPlan
        .filter(item => item.studentId && item.toTeacherId && item.toTeacherId !== fromTeacherId && teacherMap[item.toTeacherId])
        .map(item => [item.studentId, item.toTeacherId])
    );
    const summary = {};
    let migrated = 0;

    students = students.map(student => {
      const toTeacherId = planMap.get(student.id);
      if (student.teacherId !== fromTeacherId || !toTeacherId) return student;

      const targetTeacher = teacherMap[toTeacherId];
      migrated += 1;
      summary[toTeacherId] = (summary[toTeacherId] || 0) + 1;

      return {
        ...student,
        teacherId: toTeacherId,
        teacherName: targetTeacher.name,
      };
    });

    return { migrated, summary };
  },

  // Ringkasan angka untuk dashboard.
  getStats: () => ({
    total: students.length,
    active: students.filter(s => s.status === 'active').length,
    ptmDone: students.filter(s => s.ptmDone).length,
    teachers: MOCK_USERS.teachers.length,
  })
};
