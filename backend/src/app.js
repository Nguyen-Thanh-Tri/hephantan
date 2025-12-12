const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const patientRoutes = require('./routes/patientRoutes');
const medicalRecordRoutes = require('./routes/medicalRecordRoutes');
const reportRoutes = require('./routes/reportRoutes');
const { authMiddleware } = require('./middleware/auth');
const { initializeDB } = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize database
initializeDB().then(() => {
  console.log('Database ready');
}).catch(err => {
  console.error('Database initialization failed:', err);
});

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/patients', authMiddleware, patientRoutes);
app.use('/api/medical-records', authMiddleware, medicalRecordRoutes);
app.use('/api/reports', authMiddleware, reportRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Hospital Management System Backend is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

module.exports = app;
