import 'dotenv/config';
import express from 'express';
import connectDB from './db.js';
import usersRoutes from './routes/users.js';

connectDB();

const app = express();
app.use(express.json());

app.use('/users', usersRoutes);

app.listen(process.env.PORT, () => {
  console.log(`Auth Service running on port: ${process.env.PORT}`);
});
