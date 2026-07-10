# Railway Deploy Checklist

Project ini monorepo terpisah:

- `frontend`: React app
- `backend`: Node.js/Express API
- `database`: helper script lokal untuk seed/update PostgreSQL

Status project saat ini:

- Backend sudah memakai PostgreSQL lewat `DATABASE_URL`.
- Backend punya health check di `/api/health`.
- Backend punya `backend/railway.json` untuk start command, pre-deploy seed, health check, dan restart policy.
- Frontend punya `frontend/railway.json` untuk build, start command, health check, dan restart policy.
- Frontend membaca `API_URL` dari runtime `/config.js`, jadi URL backend bisa diganti dari Railway Variables tanpa rebuild manual.

Railway setup yang direkomendasikan:

1. Login Railway memakai akun pemilik project.
2. Buat project baru di Railway.
3. Tambahkan PostgreSQL dari `+ New -> Database -> PostgreSQL`.
4. Tambahkan backend service dari repo ini.
   - Root directory: `/backend`
   - Config file: `/backend/railway.json`
   - Start command: `npm start`
   - Pre-deploy command: `npm run seed:users`
   - Variables:
     - `DATABASE_URL`: reference dari PostgreSQL service, misalnya `${{ Postgres.DATABASE_URL }}`
     - `PGSSLMODE`: `require`
     - `JWT_SECRET`: string random panjang
     - `CLIENT_URL`: isi setelah frontend punya domain Railway
5. Generate domain untuk backend.
   - Health check URL: `https://backend-domain.railway.app/api/health`
6. Tambahkan frontend service dari repo yang sama.
   - Root directory: `/frontend`
   - Config file: `/frontend/railway.json`
   - Build command: `npm run build`
   - Start command: `npm start`
   - Variables:
     - `API_URL`: `https://backend-domain.railway.app/api`
     - `REACT_APP_USE_MOCKS`: `false`
7. Generate domain untuk frontend.
8. Kembali ke backend service, set `CLIENT_URL` menjadi domain frontend.
9. Redeploy backend.
10. Login admin:
    - Username: `admin_sukomanunggal`
    - Password: `ADM-20251020-017`

Catatan:

- Railway CLI belum tersedia di environment ini, jadi deploy paling praktis dilakukan lewat dashboard Railway + GitHub.
- Folder `.git` di salinan lokal ini kosong. Sebelum Railway bisa deploy dari GitHub, buat/push repository GitHub dari source project ini.
- Frontend memakai `frontend/server.js` untuk serve folder `build` di port yang diberikan Railway.
- Frontend membaca `API_URL` dari runtime config `/config.js`, jadi API URL bisa diganti dari variable Railway.

Urutan validasi setelah deploy:

1. Buka `https://backend-domain.railway.app/api/health`.
2. Pastikan response JSON berisi `status: "ok"`.
3. Buka frontend domain Railway.
4. Login admin:
   - Username: `admin_sukomanunggal`
   - Password: `ADM-20251020-017`
5. Kalau login gagal karena CORS, isi ulang `CLIENT_URL` di backend dengan domain frontend, lalu redeploy backend.