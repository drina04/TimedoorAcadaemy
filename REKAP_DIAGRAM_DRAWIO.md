# Rekap Diagram Draw.io - Timedoor Academy LMS

Dokumen ini merangkum elemen yang perlu dimasukkan saat membuat:

- Use Case Diagram
- Activity Diagram
- ERD
- Arsitektur Sistem
- Matriks RBAC

Dasar rekap: struktur aplikasi React frontend, Express backend, PostgreSQL schema, route API, dan UI page/modal di project ini.

## 1. Ringkasan Sistem

Nama sistem yang bisa dipakai di boundary diagram: **Timedoor Academy LMS / Portal Timedoor Academy Sukomanunggal**.

Fungsi utama sistem:

- Menampilkan landing page publik Timedoor Academy.
- Login admin dan teacher.
- Menampilkan dashboard statistik siswa, PTM, laptop rental, level/track, dan guru.
- Mengelola data siswa.
- Mengelola data teacher.
- Mengelola progress note siswa.
- Mengelola status/jadwal PTM.
- Migrasi siswa dari satu teacher ke teacher lain.
- Export data siswa ke PDF dan Excel.
- Menyimpan data ke PostgreSQL melalui REST API.

Role utama:

- **Visitor / Pengunjung**: pengguna publik sebelum login.
- **Admin**: pengelola LMS dengan akses penuh.
- **Teacher**: guru yang hanya melihat/mengelola siswa yang dia ajar.

## 2. Use Case Diagram

### Boundary

Buat satu kotak besar bernama:

**Timedoor Academy LMS**

### Aktor

Masukkan aktor berikut:

- **Visitor / Pengunjung**
- **Admin**
- **Teacher**
- Opsional external actor: **WhatsApp** untuk daftar trial dari landing page.
- Opsional external actor: **Google Maps** untuk lokasi branch dari landing page.

Jangan jadikan PostgreSQL sebagai aktor di Use Case Diagram. Database lebih cocok masuk ke Arsitektur Sistem atau ERD.

### Use Case Untuk Visitor

Masukkan use case:

- Melihat landing page.
- Melihat informasi program/curriculum.
- Melihat pricing.
- Melihat FAQ.
- Melihat lokasi branch.
- Melihat achievement/testimonial.
- Mengubah bahasa.
- Mengubah tema light/dark.
- Daftar trial via WhatsApp.
- Login ke portal.

Relasi yang disarankan:

- Visitor -> Melihat landing page.
- Melihat landing page `include` Melihat program/curriculum, pricing, FAQ, lokasi, achievement.
- Daftar trial via WhatsApp terhubung ke aktor eksternal WhatsApp.

### Use Case Untuk Admin

Masukkan use case:

- Login.
- Logout.
- Melihat dashboard.
- Melihat statistik semua siswa.
- Melihat statistik teacher.
- Melihat daftar siswa.
- Mencari dan filter siswa.
- Melihat detail siswa.
- Menambah siswa.
- Mengedit siswa.
- Menghapus siswa.
- Mengatur teacher siswa.
- Mengatur jadwal belajar siswa.
- Mengatur akun dan project siswa.
- Mengatur status/jadwal PTM.
- Mengelola progress note siswa.
- Export data siswa PDF.
- Export data siswa Excel.
- Melihat daftar teacher.
- Mencari teacher.
- Menambah teacher.
- Mengedit teacher.
- Menghapus/menonaktifkan teacher.
- Migrasi siswa antar teacher.

Relasi `include` yang rapi untuk gambar:

- Mengelola siswa `include` Menambah siswa, Mengedit siswa, Menghapus siswa, Melihat detail siswa, Mencari dan filter siswa.
- Mengelola siswa `include` Mengatur jadwal, Mengatur akun/project, Mengatur PTM.
- Mengelola progress note `include` Tambah note, Edit note, Hapus note.
- Mengelola teacher `include` Tambah teacher, Edit teacher, Nonaktifkan teacher, Migrasi siswa.
- Export data siswa `include` Export PDF dan Export Excel.
- Login `include` Validasi kredensial.

### Use Case Untuk Teacher

Masukkan use case:

- Login.
- Logout.
- Melihat dashboard.
- Melihat statistik siswa yang diajar.
- Melihat daftar siswa yang diajar.
- Mencari dan filter siswa yang diajar.
- Melihat detail siswa yang diajar.
- Mengelola progress note siswa yang diajar.
- Export data siswa yang diajar ke PDF.
- Export data siswa yang diajar ke Excel.
- Mengubah bahasa.
- Mengubah tema.

Relasi penting:

- Teacher hanya boleh akses siswa dengan `teacher_id` miliknya.
- Teacher tidak boleh tambah/edit/hapus data master siswa.
- Teacher tidak boleh akses halaman teacher management.
- Teacher tidak boleh migrasi siswa.
- Teacher tidak boleh update PTM.

## 3. Activity Diagram

Disarankan membuat beberapa Activity Diagram kecil supaya tidak terlalu padat.

### Activity 1: Login User

Swimlane:

- User
- Frontend React
- Backend API
- Database

Alur:

1. Start.
2. User membuka halaman login.
3. User memilih role cepat atau mengisi username dan password.
4. Frontend validasi field wajib.
5. Jika field kosong, tampilkan error.
6. Frontend mengirim request `POST /api/auth/login`.
7. Backend mencari user aktif berdasarkan username/email.
8. Database mengembalikan data user.
9. Backend membandingkan password dengan hash bcrypt.
10. Jika salah, kirim error login gagal.
11. Jika benar, backend membuat JWT.
12. Frontend menyimpan token dan user di `sessionStorage`.
13. Frontend redirect ke dashboard.
14. End.

Tambahan decision:

- Jika API belum dikonfigurasi, frontend bisa memakai `mockData` untuk demo lokal.
- Jika halaman protected dibuka tanpa user, redirect ke `/login`.
- Jika teacher membuka route admin-only `/teachers`, redirect ke `/dashboard`.

### Activity 2: Admin Mengelola Siswa

Swimlane:

- Admin
- Frontend React
- Backend API
- Database

Alur utama tambah/edit:

1. Admin login.
2. Admin membuka menu Students.
3. Frontend memuat semua siswa dan daftar teacher.
4. Admin mencari/filter siswa jika perlu.
5. Admin klik Add Student atau Edit.
6. Frontend membuka form siswa.
7. Admin mengisi data dasar, kategori, level, teacher, jadwal, akun, project, PTM, status.
8. Frontend validasi minimal `name` dan `lmsUsername`.
9. Jika valid, frontend mengirim `POST /api/students` atau `PUT /api/students/:id`.
10. Backend cek token dan role admin.
11. Database insert/update tabel `students`.
12. Frontend refresh daftar siswa.
13. End.

Alur hapus:

1. Admin klik Delete.
2. Sistem menampilkan konfirmasi.
3. Jika batal, kembali ke daftar.
4. Jika setuju, frontend kirim `DELETE /api/students/:id`.
5. Backend cek admin.
6. Database menghapus siswa.
7. Karena relasi cascade, progress note siswa ikut terhapus.
8. Frontend refresh daftar.

### Activity 3: Teacher/Admin Mengelola Progress Note

Swimlane:

- Teacher/Admin
- Frontend React
- Backend API
- Database

Alur:

1. User login.
2. User membuka Students.
3. Frontend memuat data siswa.
4. Jika role teacher, backend hanya mengirim siswa milik teacher tersebut.
5. User membuka detail siswa atau modal progress note.
6. User menambah/mengedit/menghapus note.
7. Frontend mengirim:
   - `POST /api/students/:id/notes`
   - `PUT /api/students/:id/notes/:noteId`
   - `DELETE /api/students/:id/notes/:noteId`
8. Backend verifikasi token.
9. Backend cek akses siswa:
   - Admin boleh semua siswa.
   - Teacher hanya boleh siswa yang `teacher_id` sama dengan user login.
10. Jika tidak punya akses, backend kirim `403 Access denied`.
11. Jika boleh, database insert/update/delete `progress_notes`.
12. Frontend menampilkan data siswa terbaru.
13. End.

### Activity 4: Admin Migrasi Siswa Antar Teacher

Swimlane:

- Admin
- Frontend React
- Backend API
- Database

Alur:

1. Admin membuka halaman Teachers.
2. Frontend memuat teacher dan siswa.
3. Admin klik Migrate Students.
4. Admin memilih source teacher.
5. Sistem menampilkan siswa yang diajar source teacher.
6. Admin memilih target teacher untuk masing-masing siswa atau bulk assign.
7. Sistem menampilkan ringkasan migrasi.
8. Admin konfirmasi.
9. Frontend mengirim `PATCH /api/teachers/:id/migrate`.
10. Backend cek token dan role admin.
11. Backend validasi target teacher aktif.
12. Database update `students.teacher_id` dan `students.teacher_name`.
13. Frontend refresh daftar teacher dan siswa.
14. End.

### Activity 5: Export Data Siswa

Alur:

1. User membuka Students.
2. User melakukan search/filter.
3. User klik Download PDF atau Download Excel.
4. Frontend mengambil data yang sedang ter-filter.
5. Frontend membuat file:
   - PDF memakai `jsPDF` dan `jspdf-autotable`.
   - Excel memakai `xlsx`.
6. Browser mengunduh file.
7. End.

Catatan: export dilakukan di frontend, bukan di backend.

## 4. ERD

### Entitas Wajib

Masukkan 3 tabel utama:

1. `users`
2. `students`
3. `progress_notes`

### Tabel `users`

Kolom:

- `id` UUID PK
- `name` TEXT NOT NULL
- `email` TEXT UNIQUE NOT NULL
- `password` TEXT NOT NULL
- `role` TEXT NOT NULL, enum: `admin`, `teacher`
- `phone` TEXT nullable
- `subjects` TEXT nullable
- `is_active` BOOLEAN default TRUE
- `created_at` TIMESTAMPTZ
- `updated_at` TIMESTAMPTZ

Catatan:

- Password disimpan dalam bentuk hash bcrypt.
- Teacher yang dihapus secara UI sebenarnya di-soft delete dengan `is_active = false`.

### Tabel `students`

Kolom:

- `id` UUID PK
- `no` INTEGER nullable
- `name` TEXT NOT NULL
- `nickname` TEXT nullable
- `lms_username` TEXT UNIQUE NOT NULL
- `rent_laptop` BOOLEAN default FALSE
- `category` TEXT NOT NULL, enum: `KIDS`, `JUNIOR`, `TEENS`
- `level` TEXT NOT NULL
- `language` TEXT NOT NULL, enum: `ID`, `EN`
- `teacher_id` UUID FK nullable -> `users.id`
- `teacher_name` TEXT nullable
- `lesson_day1` TEXT nullable
- `lesson_time1` TEXT nullable
- `lesson_day2` TEXT nullable
- `lesson_time2` TEXT nullable
- `frequency` TEXT NOT NULL, enum: `ONCE`, `TWICE`
- `scratch_account` TEXT nullable
- `scratch_password` TEXT nullable
- `co_space_no` TEXT nullable
- `google_account` TEXT nullable
- `project_type` TEXT nullable
- `project_title` TEXT nullable
- `project_link` TEXT nullable
- `ptm_done` BOOLEAN default FALSE
- `ptm_schedule` TIMESTAMPTZ nullable
- `status` TEXT NOT NULL, enum: `active`, `inactive`
- `created_at` TIMESTAMPTZ
- `updated_at` TIMESTAMPTZ

Catatan:

- `teacher_name` adalah data denormalized/cadangan untuk tampilan.
- `teacher_id` memakai `ON DELETE SET NULL`.
- Index: `idx_students_teacher_id`.

### Tabel `progress_notes`

Kolom:

- `id` UUID PK
- `student_id` UUID FK NOT NULL -> `students.id`
- `date` TIMESTAMPTZ NOT NULL
- `note` TEXT NOT NULL
- `teacher_id` UUID FK nullable -> `users.id`
- `created_at` TIMESTAMPTZ
- `updated_at` TIMESTAMPTZ

Catatan:

- Jika siswa dihapus, progress note ikut terhapus karena `ON DELETE CASCADE`.
- `teacher_id` memakai `ON DELETE SET NULL`.
- Index: `idx_progress_notes_student_id`.

### Relasi ERD

Relasi yang harus digambar:

- `users.id` 1 -- N `students.teacher_id`
  - Makna: satu teacher dapat memiliki banyak siswa.
  - Secara bisnis, hanya user role `teacher` yang menjadi teacher siswa.

- `students.id` 1 -- N `progress_notes.student_id`
  - Makna: satu siswa dapat memiliki banyak progress note.

- `users.id` 1 -- N `progress_notes.teacher_id`
  - Makna: satu teacher/admin dapat membuat banyak progress note.

### Enum/Reference Yang Tidak Perlu Jadi Tabel

Di aplikasi saat ini, ini berupa konstanta/check constraint, bukan tabel:

- Role: `admin`, `teacher`
- Category: `KIDS`, `JUNIOR`, `TEENS`
- Language: `ID`, `EN`
- Frequency: `ONCE`, `TWICE`
- Status: `active`, `inactive`
- Level/track kurikulum: Junior Coder, Code Adventure, Python Developer, Software Engineer, AI Engineer, dan variasi levelnya.
- Project type: Scratch, App Inventor, Construct3, Roblox Studio, Python, JavaScript, HTML/CSS, Unity, CoSpaces, Other.

Jika ingin ERD konseptual yang lebih ideal, level/category/project type bisa dibuat tabel referensi. Namun untuk ERD berdasarkan implementasi saat ini, cukup tampilkan sebagai enum/catatan.

## 5. Arsitektur Sistem

### Komponen Utama

Masukkan komponen berikut:

- **Browser / Client**
- **React SPA Frontend**
- **Frontend Static Server**
- **Express REST API Backend**
- **Auth Middleware JWT**
- **PostgreSQL Database**
- **PDF/Excel Generator di Frontend**
- Opsional: **Mock Data Mode**
- Opsional: **Railway Hosting**
- Opsional external: **WhatsApp** dan **Google Maps** dari landing page

### Alur Arsitektur

Gambar alur seperti ini:

1. User membuka website lewat Browser.
2. Browser memuat React SPA dari frontend service.
3. React Router mengatur halaman:
   - `/`
   - `/login`
   - `/dashboard`
   - `/students`
   - `/teachers`
4. Frontend membaca `API_URL` dari `/config.js` atau env.
5. Login mengirim request ke backend:
   - `POST /api/auth/login`
6. Backend validasi user di PostgreSQL.
7. Backend mengembalikan JWT dan data user.
8. Frontend menyimpan token di `sessionStorage`.
9. Request berikutnya mengirim header `Authorization: Bearer <token>`.
10. Backend menjalankan middleware:
   - `helmet`
   - `cors`
   - `morgan`
   - `express.json`
   - `auth`
   - `adminOnly` untuk endpoint admin.
11. Backend query PostgreSQL.
12. Response JSON dikirim ke frontend.
13. Frontend menampilkan data atau membuat export PDF/Excel.

### Endpoint API Yang Bisa Ditulis Di Diagram

Auth:

- `POST /api/auth/login`
- `GET /api/auth/me`

Students:

- `GET /api/students`
- `GET /api/students/:id`
- `POST /api/students` admin only
- `PUT /api/students/:id` admin only
- `DELETE /api/students/:id` admin only
- `POST /api/students/:id/notes`
- `PUT /api/students/:id/notes/:noteId`
- `DELETE /api/students/:id/notes/:noteId`
- `PATCH /api/students/:id/ptm` admin only

Teachers:

- `GET /api/teachers` admin only
- `GET /api/teachers/:id` admin only
- `POST /api/teachers` admin only
- `PUT /api/teachers/:id` admin only
- `PATCH /api/teachers/:id/migrate` admin only
- `DELETE /api/teachers/:id` admin only

Health:

- `GET /api/health`

### Deployment / Infrastruktur

Jika menggambar deployment:

- Railway Frontend Service
  - Root: `/frontend`
  - Build: `npm run build`
  - Start: `npm start`
  - Env: `API_URL`, `REACT_APP_USE_MOCKS=false`

- Railway Backend Service
  - Root: `/backend`
  - Start: `npm start`
  - Env: `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL`, `PGSSLMODE`

- Railway PostgreSQL Service
  - Menyimpan tabel `users`, `students`, `progress_notes`.

## 6. Matriks RBAC

Legenda:

- `Yes` = boleh
- `Own` = hanya data miliknya/siswa yang diajar
- `No` = tidak boleh
- `Public` = bisa tanpa login

| Fitur / Hak Akses | Visitor | Admin | Teacher |
|---|---:|---:|---:|
| Melihat landing page | Public | Yes | Yes |
| Melihat program/curriculum/pricing/FAQ | Public | Yes | Yes |
| Daftar trial via WhatsApp | Public | Yes | Yes |
| Login | Public | Yes | Yes |
| Logout | No | Yes | Yes |
| Mengubah bahasa/tema | Public | Yes | Yes |
| Melihat dashboard | No | Yes | Yes |
| Melihat statistik semua siswa | No | Yes | No |
| Melihat statistik siswa sendiri | No | Yes | Own |
| Melihat jumlah/statistik teacher | No | Yes | No |
| Melihat daftar semua siswa | No | Yes | No |
| Melihat daftar siswa yang diajar | No | Yes | Own |
| Melihat detail siswa | No | Yes | Own |
| Search/filter siswa | No | Yes | Own |
| Filter siswa berdasarkan teacher | No | Yes | No |
| Menambah siswa | No | Yes | No |
| Mengedit data master siswa | No | Yes | No |
| Menghapus siswa | No | Yes | No |
| Mengatur teacher siswa | No | Yes | No |
| Mengatur jadwal siswa | No | Yes | No |
| Mengatur akun/project siswa | No | Yes | No |
| Mengatur status/jadwal PTM | No | Yes | No |
| Melihat progress note | No | Yes | Own |
| Menambah progress note | No | Yes | Own |
| Mengedit progress note | No | Yes | Own |
| Menghapus progress note | No | Yes | Own |
| Export PDF data siswa | No | Yes | Own |
| Export Excel data siswa | No | Yes | Own |
| Melihat daftar teacher | No | Yes | No |
| Melihat detail/statistik teacher | No | Yes | No |
| Mencari teacher | No | Yes | No |
| Menambah teacher | No | Yes | No |
| Mengedit teacher | No | Yes | No |
| Menonaktifkan teacher | No | Yes | No |
| Migrasi siswa antar teacher | No | Yes | No |
| Akses API health check | Public/opsional | Yes | Yes |

Catatan RBAC penting:

- Backend memakai JWT untuk autentikasi.
- Middleware `adminOnly` melindungi endpoint khusus admin.
- Teacher tetap bisa memanggil endpoint progress note, tetapi backend mengecek apakah siswa tersebut memang miliknya.
- Halaman `/teachers` dilindungi admin-only di frontend.
- Teacher yang dihapus tidak dihapus permanen dari tabel `users`; sistem menandai `is_active = false`.

## 7. Checklist Bentuk Visual Di Draw.io

### Use Case Diagram

- Aktor: Visitor, Admin, Teacher, WhatsApp/Google Maps opsional.
- Boundary: Timedoor Academy LMS.
- Use case dikelompokkan: Public, Authentication, Dashboard, Student Management, Teacher Management, Report Export.
- Gunakan `include` untuk aksi turunan seperti validasi login, tambah/edit/hapus, export PDF/Excel.

### Activity Diagram

- Pakai swimlane supaya jelas tanggung jawab User, Frontend, Backend, Database.
- Minimal buat 3 diagram:
  - Login.
  - Admin mengelola siswa.
  - Teacher mengelola progress note.
- Tambahan bagus:
  - Migrasi siswa antar teacher.
  - Export data siswa.

### ERD

- Tabel wajib: `users`, `students`, `progress_notes`.
- Tampilkan PK, FK, unique, enum/check constraint.
- Relasi:
  - `users` 1:N `students`
  - `students` 1:N `progress_notes`
  - `users` 1:N `progress_notes`

### Arsitektur Sistem

- Layer: Browser -> React Frontend -> Express API -> PostgreSQL.
- Tambahkan auth JWT di antara frontend dan backend.
- Tambahkan frontend export PDF/Excel.
- Tambahkan Railway services jika ingin diagram deployment.

### RBAC Matrix

- Kolom role: Visitor, Admin, Teacher.
- Baris fitur dari halaman Landing, Login, Dashboard, Students, Teachers, Export.
- Tandai akses teacher sebagai `Own` untuk data siswa/progress note.

