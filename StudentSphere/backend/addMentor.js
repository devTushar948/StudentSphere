import mongoose from 'mongoose';
import Mentor from './model/Mentor.js';
import dotenv from 'dotenv';

dotenv.config();

const createMentor = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/studentsphere');
    
    console.log('Connected to MongoDB...');
    
    // Check if mentor already exists
    const existingMentor = await Mentor.findOne({ email: 'mentor@example.com' });
    if (existingMentor) {
      console.log('❌ Mentor already exists with this email!');
      await mongoose.disconnect();
      return;
    }

    // Create test mentor
    const mentor = new Mentor({
      name: 'John Smith',
      email: 'mentor@example.com',
      password: 'MentorPass123!',
      phone_no: '+919876543210',
      primary_expertise: 'Web Development',
      years_of_experience: 8,
      current_organization: 'Tech Company Inc.',
      bio: 'Experienced web developer with expertise in React, Node.js, and full-stack development. Passionate about mentoring young developers.',
      rating: 4.8,
      reviews: 42,
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=60',
      hourly_rate: 50,
      availability: {
        monday: ['09:00-17:00'],
        tuesday: ['09:00-17:00'],
        wednesday: ['09:00-17:00'],
        thursday: ['09:00-17:00'],
        friday: ['09:00-17:00'],
        saturday: ['10:00-14:00'],
        sunday: []
      },
      tags: ['React', 'Node.js', 'JavaScript', 'Web Development'],
      status: 'Active'
    });

    await mentor.save();

    console.log('✓ Mentor created successfully!');
    console.log('================================');
    console.log('Name: John Smith');
    console.log('Email: mentor@example.com');
    console.log('Password: MentorPass123!');
    console.log('Expertise: Web Development');
    console.log('Hourly Rate: ₹50');
    console.log('================================');
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Error creating mentor:', error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
};

createMentor();
