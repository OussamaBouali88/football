import { Router } from 'express';
import Payment from '../models/Payment.js';
import { authenticate, authorize } from '../auth.js';
import axios from 'axios';

const router = Router();

const text = (v) => (typeof v === 'string' ? v.trim() : '');

router.get('/my-payments', authenticate, authorize('player'), async (req, res) => {
  let playerRes;
  try {
    playerRes = await axios.get(`${process.env.TEAMS_URL}/players/user/${req.user.id}`, { headers: { Authorization: req.headers.authorization } });
  } catch (err) {
    if (err.response) return res.status(err.response.status).json(err.response.data);
    return res.status(502).json({ success: false, message: 'Teams Service unavailable' });
  }

  const payments = await Payment.find({ playerId: playerRes.data.player._id });
  res.status(200).json({ success: true, payments });
});

router.post('/', authenticate, authorize('admin'), async (req, res) => {
  const body = req.body ?? {};
  const playerId = text(body.playerId);
  const { amount } = body;

  if (!playerId || amount === undefined || amount === null) {
    return res.status(400).json({ success: false, message: 'Player ID and Amount are required' });
  }

  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    return res.status(400).json({ success: false, message: 'Amount must be a positive number' });
  }

  try {
    await axios.get(`${process.env.TEAMS_URL}/players/${playerId}`, { headers: { Authorization: req.headers.authorization } });
  } catch (err) {
    if (err.response) return res.status(err.response.status).json(err.response.data);
    return res.status(502).json({ success: false, message: 'Teams service unavailable' });
  }

  const payment = await Payment.create({ playerId, amount });
  res.status(201).json({ success: true, payment });
});

router.put('/:id/paid', authenticate, authorize('admin'), async (req, res) => {
  const payment = await Payment.findById(req.params.id);
  if (!payment) return res.status(404).json({ success: false, message: 'Payment Not Found' });

  if (payment.status === 'paid') return res.status(409).json({ success: false, message: 'Payment already marked as paid' });

  payment.status = 'paid';
  payment.paymentDate = new Date();
  await payment.save();

  res.status(200).json({ success: true, payment });
});

export default router;
