import { Router } from 'express';
import { authenticate, authorize } from '../auth.js';
import Player from '../models/Player.js';
import Team from '../models/Team.js';
import axios from 'axios';

const router = Router();

router.get('/', authenticate, async (_req, res) => {
  const players = await Player.find();
  res.status(200).json({ success: true, players });
});

router.get('/:id', authenticate, async (req, res) => {
  const player = await Player.findById(req.params.id);
  if (!player) return res.status(404).json({ success: false, message: 'Player Not Found' });

  res.status(200).json({ success: true, player });
});

router.get('/user/:userId', authenticate, async (req, res) => {
  const player = await Player.findOne({ userId: req.params.userId });
  if (!player) return res.status(404).json({ success: false, message: 'Player Not Found' });

  res.status(200).json({ success: true, player });
});

router.post('/', authenticate, authorize('admin'), async (req, res) => {
  const { name, userId, teamId, position } = req.body;

  if (!name?.trim() || !userId?.trim() || !teamId?.trim() || !position?.trim()) {
    return res.status(400).json({ success: false, message: 'All Inputs are required' });
  }

  if (position !== undefined && !['goalkeeper', 'defender', 'midfielder', 'forward'].includes(position)) {
    return res.status(400).json({ success: false, message: 'Position must be goalkeeper, defender, midfielder or forward' });
  }

  let userRes;
  try {
    userRes = await axios.get(`http://localhost:3001/users/${userId}`);
  } catch (err) {
    if (err.response) return res.status(err.response.status).json(err.response.data);
    return res.status(502).json({ success: false, message: 'Auth service unavailable' });
  }

  const user = userRes.data.user;
  if (user.name !== name) return res.status(400).json({ success: false, message: "A player's name must be the same as their user" });

  const team = await Team.findById(teamId);
  if (!team) return res.status(404).json({ success: false, messsage: 'Team Not Found' });

  const player = await Player.create({ name, userId, teamId, position });

  res.status(201).json({ success: true, player });
});

router.put('/:id', authenticate, authorize('admin'), async (req, res) => {
  const { name, userId, teamId, position } = req.body;

  const exists = await Player.findById(req.params.id);
  if (!exists) return res.status(404).json({ success: false, message: 'Player Not Found' });

  if (
    !name?.trim() ||
    !userId?.trim() ||
    !teamId?.trim() ||
    !position?.trim() ||
    !['goalkeeper', 'defender', 'midfielder', 'forward'].includes(position)
  ) {
    return res.status(400).json({ success: false, message: 'All Inputs are required' });
  }

  const player = await Player.findByIdAndUpdate(req.params.id, { name, userId, teamId, position }, { new: true, runValidators: true });

  res.status(200).json({ success: true, player });
});

router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  const player = await Player.findById(req.params.id);
  if (!player) return res.status(404).json({ success: false, message: 'Player Not Found' });

  await Player.findByIdAndDelete(req.params.id);

  res.status(200).json({ success: true, message: 'Deleted Successfully' });
});

export default router;
