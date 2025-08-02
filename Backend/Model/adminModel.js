require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

async function createAdmin() {
  await mongoose.connect(process.env.MONGO_URI);

  const existing = await User.findOne({ email: process.env.ADMIN_EMAIL });
  if (existing) {
    console.log('✅ Admin already exists.');
    return;
  }

  const admin = new User({
    name: 'Super Admin',
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
    role: 'admin',
    status: 'approved'
  });

  await admin.save();
  console.log('✅ Admin created successfully!');
  mongoose.disconnect();
}

createAdmin().catch(err => console.error(err));
