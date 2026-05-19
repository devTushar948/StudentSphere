import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Quiz from '../model/Quiz.js';
import Question from '../model/Question.js';
import QuizCategory from '../model/QuizCategory.js';

dotenv.config();

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/studentsphere');
  const counts = {
    quizzes: await Quiz.countDocuments(),
    questions: await Question.countDocuments(),
    categories: await QuizCategory.countDocuments(),
  };
  console.log(JSON.stringify(counts, null, 2));
  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
