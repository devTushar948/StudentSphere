import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Quiz from '../model/Quiz.js';

dotenv.config();

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/studentsphere');

  const before = await Quiz.countDocuments();
  const result = await Quiz.deleteMany({});
  const after = await Quiz.countDocuments();

  console.log(JSON.stringify({ before, deleted: result.deletedCount, after }, null, 2));

  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
