import mongoose from 'mongoose';

export default async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connecteed');
  } catch (err) {
    console.log(`MongoDB connection error: ${err}`);
    process.exit(1);
  }
}
