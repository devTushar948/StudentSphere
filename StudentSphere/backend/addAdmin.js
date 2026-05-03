import mongoose from 'mongoose';
import User from './model/User.js';
import dotenv from 'dotenv';

dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb+srv://btechdays:S2M24l30Bixd1l3B@cluster0.z2gsi5b.mongodb.net/StudentSphere?retryWrites=true&w=majority&appName=Cluster0');
    
    console.log('Connected to MongoDB...');
    
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'anjali@gmail.com' });
    if (existingAdmin) {
      console.log('❌ Admin already exists with this email!');
      await mongoose.disconnect();
      return;
    }

    // Create admin user with pre-hashed password
    const adminUser = new User({
      name: 'Anjali Admin',
      email: 'anjali@gmail.com',
      password: 'TempPassword123!', // Temporary, will be hashed by schema
      phone_no: '+919999999999',
      role: 'admin',
      status: 'Active'
    });

    await adminUser.save();

    console.log('✓ Admin user created successfully!');
    console.log('================================');
    console.log('Email: anjali@gmail.com');
    console.log('Password: Admin@12345');
    console.log('Role: admin');
    console.log('================================');
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin:', error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
};

createAdmin();
