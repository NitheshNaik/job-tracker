import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import jobRoutes  from './routes/jobRoutes.js';
import authRoutes from './routes/authRoutes.js';

dotenv.config();

const app  = express();
const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
  console.error('❌ JWT_SECRET is not set. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

// Render (and most hosts) sit behind one proxy. Without this, rate limiting
// would see every visitor as the same IP address.
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);

// ─── Connect to MongoDB ───────────────────────────────────────────────────────
connectDB();

// ─── Middleware ───────────────────────────────────────────────────────────────
const LOCAL_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const frontendOrigin = (process.env.FRONTEND_URL || '').trim().replace(/\/+$/, '');

app.use(
  cors({
    // Requests without an Origin header (curl, health checks) are not subject to CORS
    origin: (origin, callback) =>
      callback(null, !origin || LOCAL_ORIGIN.test(origin) || origin === frontendOrigin),
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    credentials: true,
  })
);
app.use(express.json());

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);   // register, login, /me
app.use('/api/jobs', jobRoutes);    // all job CRUD (protected)

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/', (_req, res) => {
  res.json({ message: 'Job Tracker API is running 🚀' });
});

// ─── Fallbacks — always answer with JSON ──────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Not found.' });
});

app.use((err, _req, res, _next) => {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error('[server]', err);
  const error =
    err.type === 'entity.parse.failed' ? 'Request body is not valid JSON.'
    : err.type === 'entity.too.large'  ? 'Request is too large.'
    : status < 500                     ? 'Bad request.'
    : 'Something went wrong on the server.';
  res.status(status).json({ success: false, error });
});

// ─── Start server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
