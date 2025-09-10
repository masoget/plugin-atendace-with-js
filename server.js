const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const sequelize = require('./config/database');
const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students');
const attendanceRoutes = require('./routes/attendance');
const reportRoutes = require('./routes/reports');
const settingRoutes = require('./routes/settings');
const telegramService = require('./services/telegramService');

// Load environment variables
dotenv.config();

// Create Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/settings', settingRoutes);

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'Sistem Absensi QR Code API' });
});

// Sync database and start server
const PORT = process.env.PORT || 3000;

sequelize.sync({ alter: true })
  .then(async () => {
    // Initialize Telegram service
    await telegramService.initialize();
    
    app.listen(PORT, () => {
      console.log(`Server berjalan di port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('Gagal menyambung ke database:', err);
  });