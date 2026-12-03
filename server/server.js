// require('dotenv').config();
// process.env.TZ = process.env.APP_TZ || 'Asia/Kolkata';

// const express = require('express');
// const cors = require('cors');
// const helmet = require('helmet');
// const cookieParser = require('cookie-parser');
// const mongoose = require('mongoose');

// const connectDB = require('./config/db');
// const seedMenu = require('./scripts/seedMenu');
// const { notFound, errorHandler } = require('./middleware/errorMiddleware');

// if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
//   console.error('JWT_SECRET is missing or too short. Set a long random value in server/.env');
//   process.exit(1);
// }

// const app = express();

// app.use(helmet());
// app.use(
//   cors({
//     origin: (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((s) => s.trim()),
//     credentials: true,
//   })
// );
// app.use(express.json({ limit: '100kb' }));
// app.use(cookieParser());

// app.get('/api/health', (req, res) => res.json({ status: 'ok', db: mongoose.connection.readyState === 1 }));
// app.use('/api/auth', require('./routes/authRoutes'));
// app.use('/api/menu', require('./routes/menuRoutes'));
// app.use('/api/bills', require('./routes/billRoutes'));
// app.use('/api/dashboard', require('./routes/dashboardRoutes'));

// app.use(notFound);
// app.use(errorHandler);

// const PORT = process.env.PORT || 5000;

// connectDB()
//   .then(seedMenu)
//   .then(() => app.listen(PORT, () => console.log(`KETU CAFE API running on port ${PORT}`)))
//   .catch((err) => {
//     console.error('Failed to start server:', err.message);
//     process.exit(1);
//   });




















































require('dotenv').config();

process.env.TZ = process.env.APP_TZ || 'Asia/Kolkata';

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');

const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  throw new Error('JWT_SECRET is missing or too short. Configure it in Vercel Environment Variables.');
}

const app = express();

// Security
app.use(helmet());

// CORS
app.use(
  cors({
    origin: (process.env.CLIENT_URL || 'http://localhost:5173')
      .split(',')
      .map((s) => s.trim()),
    credentials: true,
  })
);

// Middleware
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

// MongoDB connection middleware
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    db: mongoose.connection.readyState === 1,
  });
});

// API routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/menu', require('./routes/menuRoutes'));
app.use('/api/bills', require('./routes/billRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));

// Error handling
app.use(notFound);
app.use(errorHandler);

// Local development server
if (require.main === module) {
  const PORT = process.env.PORT || 5000;

  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`KETU CAFE API running on port ${PORT}`);
      });
    })
    .catch((error) => {
      console.error('Failed to start server:', error.message);
      process.exit(1);
    });
}

// Export Express app for Vercel
module.exports = app;