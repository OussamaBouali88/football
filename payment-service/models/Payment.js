import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  playerId: { type: String, required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['waiting', 'paid'], default: 'waiting' },
  paymentDate: Date,
});

const Payment = mongoose.model('Payment', paymentSchema);

export default Payment;
