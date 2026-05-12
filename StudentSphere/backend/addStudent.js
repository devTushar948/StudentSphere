import mongoose from 'mongoose';
import User from './model/User.js';
import dotenv from 'dotenv';

dotenv.config();

const createStudent = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/studentsphere');
    
    console.log('Connected to MongoDB...');
    
    // Check if student already exists
    const existingStudent = await User.findOne({ email: 'student@test.com' });
    if (existingStudent) {
      console.log('❌ Student already exists with this email!');
      await mongoose.disconnect();
      return;
    }

    // Create test student
    const student = new User({
      name: 'Test Student',
      email: 'student@test.com',
      password: 'Student@123',
      phone_no: '+919876543211',
      role: 'student',
      status: 'Active'
    });

    await student.save();

    console.log('✓ Student created successfully!');
    console.log('================================');
    console.log('Name: Test Student');
    console.log('Email: student@test.com');
    console.log('Password: Student@123');
    console.log('Role: student');
    console.log('================================');
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Error creating student:', error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
};

createStudent();


