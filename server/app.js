import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bookingsRouter from './routes/bookings.js';
import notificationsRouter from './routes/notifications.js';
import seedRouter from './routes/seed.js';

const app = express();

const allowedOrigins = (process.env.CLIENT_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const corsOptions =
  allowedOrigins.length > 0 ? { origin: allowedOrigins } : undefined;

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json());

function healthHandler(_req, res) {
  const isDbConnected = mongoose.connection.readyState === 1;
  res.status(isDbConnected ? 200 : 503).json({
    status: isDbConnected ? 'ok' : 'degraded',
    db: isDbConnected ? 'connected' : 'disconnected',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
}

app.get('/health', healthHandler);
app.get('/api/health', healthHandler);

app.use('/api/bookings', bookingsRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/seed', seedRouter);

app.use((req, res) => {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }
  if (err?.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: messages.join('; '), details: messages });
  }
  if (err?.name === 'CastError') {
    return res.status(400).json({ error: `Invalid value for ${err.path}.` });
  }

  console.error(err);
  res.status(err?.statusCode || 500).json({
    error: err?.message || 'Internal server error.',
  });
});

export default app;
