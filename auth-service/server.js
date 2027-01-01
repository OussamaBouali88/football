import express from 'express';
import connectDB from './db.js';
import usersRoutes from './routes/users.js';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: '../.env' });

connectDB();

const app = express();
app.use(express.json());

app.use('/users', usersRoutes);

app.use((err, _req, res, _next) => {
  if (err instanceof mongoose.Error.CastError) return res.status(400).json({ success: false, message: 'Invalid ID' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ success: false, message: 'Invalid JSON' });

  console.log(err);

  res.status(500).json({ success: false, message: 'Something went wrong' });
});

app.listen(process.env.AUTH_PORT, () => {
  console.log(`Auth Service running on port: ${process.env.AUTH_PORT}`);
});
