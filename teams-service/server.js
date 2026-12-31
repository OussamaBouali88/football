import 'dotenv/config';
import express from 'express';
import playersRoutes from './routes/players.js';
import teamsRoutes from './routes/teams.js';
import connectDB from './db.js';

connectDB();

const app = express();
app.use(express.json());

app.use('/players', playersRoutes);
app.use('/teams', teamsRoutes);

app.listen(process.env.PORT, () => {
  console.log(`Teams Service running on port: ${process.env.PORT}`);
});
