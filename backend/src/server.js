const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { initDb } = require('./db');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware global untuk security header, CORS, log request, dan parsing JSON body.
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : true,
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json());

// Semua endpoint utama dipisahkan per domain fitur.
app.use('/api/auth', require('./routes/auth'));
app.use('/api/students', require('./routes/students'));
app.use('/api/teachers', require('./routes/teachers'));

// Endpoint ringan untuk mengecek apakah backend sedang hidup.
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// Menyiapkan koneksi dan tabel PostgreSQL sebelum API menerima request.
const start = async () => {
  try {
    await initDb();
    console.log('PostgreSQL connected and schema ready');
    app.listen(PORT, () => {
      console.log(`Timedoor Academy API running on port ${PORT}`);
    });
  } catch (err) {
    console.error('PostgreSQL error:', err.message);
    process.exit(1);
  }
};

if (require.main === module) start();

module.exports = { app, start };
