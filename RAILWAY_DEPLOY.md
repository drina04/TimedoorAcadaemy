# Railway Deploy Checklist

Project ini monorepo terpisah:

- `frontend`: React app
- `backend`: Node.js/Express API
- `database`: helper script lokal untuk seed/update PostgreSQL

Deployment Railway yang sudah dibuat:

- Project: `timedoor-academy-lms`
- Backend: `https://backend-production-6c36.up.railway.app`
- Backend health: `https://backend-production-6c36.up.railway.app/api/health`
- Frontend: `https://frontend-production-067c.up.railway.app`
- PostgreSQL service: `Postgres`

Status project saat ini:

- Backend sudah memakai PostgreSQL lewat `DATABASE_URL`.
- Backend punya health check di `/api/health`.
- Backend punya `backend/railway.json` untuk start command, pre-deploy seed, health check, dan restart policy.
- Frontend punya `frontend/railway.json` untuk build, start command, health check, dan restart policy.
- Frontend membaca `API_URL` dari runtime `/config.js`, jadi URL backend bisa diganti dari Railway Variables tanpa rebuild manual.

Variables Railway yang dipakai:

Backend service `backend`:

- `DATABASE_URL`: `${{Postgres.DATABASE_URL}}`
- `PGSSLMODE`: `require`
- `JWT_SECRET`: string random panjang dari deploy pertama
- `CLIENT_URL`: `https://frontend-production-067c.up.railway.app`

Frontend service `frontend`:

- `API_URL`: `https://backend-production-6c36.up.railway.app/api`
- `REACT_APP_USE_MOCKS`: `false`
- `CI`: `false`

Railway setup manual kalau perlu ulang dari awal:

1. Login Railway memakai akun pemilik project.
2. Buat project baru di Railway.
3. Tambahkan PostgreSQL dari `+ New -> Database -> PostgreSQL`.
4. Tambahkan backend service dari repo ini.
   - Root directory: `/backend`
   - Config file: `/backend/railway.json`
   - Start command: `npm start`
   - Pre-deploy command: `npm run seed:users`
   - Variables:
     - `DATABASE_URL`: reference dari PostgreSQL service, misalnya `${{Postgres.DATABASE_URL}}`
     - `PGSSLMODE`: `require`
     - `JWT_SECRET`: string random panjang
     - `CLIENT_URL`: domain frontend Railway
5. Generate domain untuk backend.
6. Tambahkan frontend service dari repo yang sama.
   - Root directory: `/frontend`
   - Config file: `/frontend/railway.json`
   - Build command: `npm run build`
   - Start command: `npm start`
   - Variables:
     - `API_URL`: `https://backend-domain.railway.app/api`
     - `REACT_APP_USE_MOCKS`: `false`
     - `CI`: `false`
7. Generate domain untuk frontend.
8. Kembali ke backend service, set `CLIENT_URL` menjadi domain frontend.
9. Redeploy backend.
10. Login admin:
    - Username: `admin_sukomanunggal`
    - Password: `ADM-20251020-017`

Catatan:

- Railway CLI sudah terpasang di mesin ini dan login sebagai akun Sandrina Bramudya.
- Deploy lokal dilakukan dengan `railway up backend --path-as-root --service backend` dan `railway up frontend --path-as-root --service frontend`.
- Frontend memakai `frontend/server.js` untuk serve folder `build` di port yang diberikan Railway.
- Frontend membaca `API_URL` dari runtime config `/config.js`, jadi API URL bisa diganti dari variable Railway.

Urutan validasi setelah deploy:

1. Buka `https://backend-production-6c36.up.railway.app/api/health`.
2. Pastikan response JSON berisi `status: "ok"`.
3. Buka `https://frontend-production-067c.up.railway.app`.
4. Login admin:
   - Username: `admin_sukomanunggal`
   - Password: `ADM-20251020-017`
5. Kalau login gagal karena CORS, isi ulang `CLIENT_URL` di backend dengan domain frontend, lalu redeploy backend.