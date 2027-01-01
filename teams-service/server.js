import express from 'express';
import playersRoutes from './routes/players.js';
import teamsRoutes from './routes/teams.js';
import connectDB from './db.js';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config({ path: '../.env' });

connectDB();

const app = express();
app.use(express.json());

app.use('/players', playersRoutes);
app.use('/teams', teamsRoutes);

app.use((err, _req, res, _next) => {
  if (err instanceof mongoose.Error.CastError) return res.status(400).json({ success: false, message: 'Invalid ID' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ success: false, message: 'Invalid JSON' });

  console.log(err);

  res.status(500).json({ success: false, message: 'Something went wrong' });
});

app.listen(process.env.TEAMS_PORT, () => {
  console.log(`Teams Service running on port: ${process.env.TEAMS_PORT}`);
});
