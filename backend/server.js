require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/db');
const { seedDatabase } = require('./config/seed');

const authRoutes = require('./routes/authRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const userRoutes = require('./routes/userRoutes');
const enquiryRoutes = require('./routes/enquiryRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 5001;

// ---------------------------------------------------------------------------
// CORS: only allow your real frontend (plus local dev servers).
// Add more origins here, or set FRONTEND_URL in Render's Environment tab.
// ---------------------------------------------------------------------------
const allowedOrigins = [
  'https://ithelpdesksystem.devs.surf',
  'http://localhost:5173',
  'http://localhost:3000',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (Postman, curl, server-to-server)
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error('Not allowed by CORS'));
    },
  })
);
app.use(express.json());

// ---------------------------------------------------------------------------
// Basic routes
// ---------------------------------------------------------------------------
app.get('/', (_req, res) => {
  res.json({ message: 'IT Helpdesk API is running', health: '/api/health' });
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'UP',
    stack: 'MERN (MongoDB, Express, React, Node.js)',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// ---------------------------------------------------------------------------
// API routes
// ---------------------------------------------------------------------------
app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/users', userRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/admin', adminRoutes);

// ---------------------------------------------------------------------------
// 404 handler (unknown routes)
// ---------------------------------------------------------------------------
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// ---------------------------------------------------------------------------
// Error handler (must have 4 arguments). Never leaks internal details.
// ---------------------------------------------------------------------------
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({ message: 'Origin not allowed' });
  }
  console.error('Unhandled error:', err.message);
  res.status(err.status || 500).json({ message: 'Something went wrong on the server' });
});

// ---------------------------------------------------------------------------
// Startup
// ---------------------------------------------------------------------------
let server;

async function startServer() {
  await connectDB();
  await seedDatabase();
  // 0.0.0.0 is required so Render can reach the app
  server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`MERN Helpdesk API running on port ${PORT}`);
  });
}

startServer().catch(() => {
  // Driver errors can contain credentials or connection details.
  console.error('Startup failed. Check database configuration and availability.');
  process.exit(1);
});

// Graceful shutdown: Render sends SIGTERM on every redeploy/restart
function shutdown(signal) {
  console.log(`${signal} received, shutting down...`);
  if (server) {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 10000).unref();
  } else {
    process.exit(0);
  }
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
