import { Router } from 'express';
import User from '../models/User.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { authenticate, authorize } from '../auth.js';

const router = Router();

const text = (v) => (typeof v === 'string' ? v.trim() : '');

router.get('/', authenticate, authorize('admin'), async (_req, res) => res.status(200).json({ success: true, users: await User.find() }));

router.get('/:id', authenticate, authorize('admin'), async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User Not Found' });

  res.status(200).json({ success: true, user });
});

router.post('/register', async (req, res) => {
  try {
    const body = req.body ?? {};
    const name = text(body.name);
    const email = text(body.email).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const { role } = body;

    if (!name || !email || !password.trim()) return res.status(400).json({ success: false, message: 'All Inputs are required' });

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ success: false, message: 'Invalid email address' });

    if (password.length < 6) return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });

    if (!['admin', 'player'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role must be either an admin or a player' });
    }

    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ success: false, message: 'Email already in use' });

    const user = await User.create({ name, email, password: await bcrypt.hash(password, 10), role });

    res.status(201).json({ success: true, user: { name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ success: false, message: 'Email already in use' });
    console.log(err);
    res.status(500).json({ success: false, message: 'Something went wrong' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const body = req.body ?? {};
    const email = text(body.email).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password.trim()) return res.status(400).json({ success: false, message: 'All Inputs are required' });

    const user = await User.findOne({ email }).select('+password');
    if (!user) return res.status(401).json({ success: false, message: 'Invalid Credentials' });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ success: false, message: 'Invalid Credentials' });

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });

    res.status(200).json({ success: true, token });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: 'Something went wrong' });
  }
});

export default router;
