import { Router } from 'express';
import User from '../models/User.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const router = Router();

router.get('/', async (_req, res) => res.status(200).json({ success: true, users: await User.find() }));

router.get('/:id', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User Not Found' });

  res.status(200).json({ success: true, user });
});

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name?.trim() || !email?.trim() || !password?.trim()) return res.status(400).json({ success: false, message: 'All Inputs are required' });

    if (role !== undefined && !['admin', 'player'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role must be either an admin or a player' });
    }

    const exists = await User.findOne({ email }).select('+password');
    if (exists) return res.status(409).json({ success: false, message: 'Email already in use' });

    const user = await User.create({ name, email, password: await bcrypt.hash(password, 10), role });

    res.status(201).json({ success: true, user: { name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: 'Something went wrong' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password?.trim()) return res.status(400).json({ success: false, message: 'All Inputs are required' });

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
