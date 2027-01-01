import mongoose from 'mongoose';

export default async function connectDB() {
  try {
    await mongoose.connect(process.env.AUTH_MONGO_URI);
    console.log('MongoDB connected');
  } catch (err) {
    console.log(`MongoDB connection error: ${err}`);
    process.exit(1);
  }
}
