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

const app = express();

// Trust Vercel proxy for secure cookies and HTTPS detection
app.set('trust proxy', 1);

// Security
app.use(helmet());

// CORS configuration
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests without Origin (Postman, server-to-server)
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body and cookie middleware
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health check
// Keep this before MongoDB middleware so deployment routing
// can be tested independently of database connectivity.
app.get('/api/health', async (req, res) => {
    try {
        await connectDB();

        return res.status(200).json({
            success: true,
            message: 'Ketu Cafe API is running',
            database: mongoose.connection.readyState === 1
                ? 'connected'
                : 'disconnected',
            environment: process.env.NODE_ENV
        });

    } catch (error) {
        return res.status(503).json({
            success: false,
            message: 'Database connection failed',
            database: 'disconnected'
        });
    }
});

// Connect MongoDB before handling application API requests
app.use('/api', async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error('MongoDB connection error:', error.message);

        return res.status(503).json({
            success: false,
            message: 'Database connection failed',
            error: process.env.NODE_ENV === 'production'
                ? 'Unable to connect to database'
                : error.message
        });
    }
});

// API routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/menu', require('./routes/menuRoutes'));
app.use('/api/bills', require('./routes/billRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));

// 404 handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

// Local development only
if (require.main === module) {
    const PORT = process.env.PORT || 5000;

    connectDB()
        .then(() => {
            app.listen(PORT, () => {
                console.log(`KETU CAFE API running on port ${PORT}`);
            });
        })
        .catch(error => {
            console.error('Failed to start server:', error);
            process.exit(1);
        });
}

// Export Express app for Vercel
module.exports = app;
