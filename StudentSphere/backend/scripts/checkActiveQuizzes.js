import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Quiz from '../model/Quiz.js';

dotenv.config();

const MONGO = process.env.MONGO_URI || 'mongodb://localhost:27017/studentsphere';

async function run() {
  try {
    await mongoose.connect(MONGO);
    console.log('Connected to Mongo for debug script');

    const statusFilter = {
      $or: [
        { status_or_badge: { $regex: '^Active$', $options: 'i' } },
        { status: { $regex: '^Active$', $options: 'i' } },
        { status_or_badge: { $regex: '^Published$', $options: 'i' } },
        { status: { $regex: '^Published$', $options: 'i' } },
      ],
    };

    const count = await Quiz.countDocuments(statusFilter);
    console.log('DEBUG script - matchedCount:', count);

    const samples = await Quiz.find(statusFilter).sort({ createdAt: -1 }).limit(10).select('quiz_title status status_or_badge createdAt');
    console.log('DEBUG script - samples:');
    samples.forEach(s => console.log(JSON.stringify({ title: s.quiz_title, status: s.status, status_or_badge: s.status_or_badge, createdAt: s.createdAt }))); 

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Debug script error', err);
    process.exit(2);
  }
}

run();
