import mongoose from 'mongoose';

export default async function connectDB() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is missing in server/.env');
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing in server/.env');
  if (process.env.NODE_ENV === 'production'
    && (process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET === 'change_this_to_a_long_random_string')) {
    throw new Error('JWT_SECRET is too weak for production. Use a random string of at least 32 characters.');
  }
  await mongoose.connect(process.env.MONGO_URI);
  console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
}
