import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

import connectDB from './config/database.js';

// Import ALL routes exactly as server.js does
import registerRoutes from './routes/registerRoutes.js';
import authRoutes from './routes/authRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import mentorRoutes from './routes/mentorRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import quizRoutes from './routes/quizRoutes.js';
import questionRoutes from './routes/questionRoutes.js';
import quizAttemptRoutes from './routes/quizAttemptRoutes.js';
import leaderboardRoutes from './routes/leaderboardRoutes.js';
import quizCategoryRoutes from './routes/quizCategoryRoutes.js';
import ideaRoutes from './routes/ideaRoutes.js';
import ideaCategoryRoutes from './routes/ideaCategoryRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Log every incoming request
app.use((req, res, next) => {
  console.log('INCOMING:', req.method, req.originalUrl);
  next();
});

// Mount routes EXACTLY like server.js
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/mentors', mentorRoutes);
app.use('/api/admins', adminRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/quiz-attempts', quizAttemptRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/quiz-categories', quizCategoryRoutes);
app.use('/api/ideas', ideaRoutes);
app.use('/api/idea-categories', ideaCategoryRoutes);
app.use('/api/register', registerRoutes);

app.get('/api/health', (req, res) => {
  res.status(200).json({ message: 'Server is running' });
});

app.use((req, res) => {
  console.log('404 HIT for:', req.method, req.originalUrl);
  res.status(404).json({ message: 'Route not found' });
});

app.use(errorHandler);

connectDB().then(() => {
  app.listen(9997, () => {
    console.log('Debug server on 9997');
    
    // Test forgot-password
    fetch('http://localhost:9997/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@test.com' })
    }).then(r => {
      console.log('forgot-password status:', r.status);
      return r.json();
    }).then(j => {
      console.log('forgot-password response:', JSON.stringify(j));
      process.exit(0);
    }).catch(e => {
      console.error('FETCH ERROR:', e);
      process.exit(1);
    });
  });
});
