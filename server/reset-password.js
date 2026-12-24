// Usage (from the server folder):  node reset-password.js admin@campus.com NewPassword#2026
import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';

const [email, password] = process.argv.slice(2);
if (!email || !password || password.length < 8) {
  console.log('Usage: node reset-password.js <email> <new password, at least 8 characters>');
  process.exit(1);
}
if (!process.env.MONGO_URI) {
  console.log('MONGO_URI is missing in server/.env');
  process.exit(1);
}

await mongoose.connect(process.env.MONGO_URI);
const user = await User.findOne({ email: email.toLowerCase() });
if (!user) {
  console.log(`No user found with the email ${email}`);
  await mongoose.disconnect();
  process.exit(1);
}
user.password = password; // hashed automatically when saved
await user.save();
console.log(`Password updated for ${user.email} (${user.role}). You can log in now.`);
await mongoose.disconnect();
