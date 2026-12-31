import 'dotenv/config';
import express from 'express';
import paymentsRoutes from './routes/payments.js';
import connectDB from './db.js';

connectDB();

const app = express();
app.use(express.json());

app.use('/payments', paymentsRoutes);

app.listen(process.env.PORT, () => {
  console.log(`Payments Service running on port: ${process.env.PORT}`);
});
