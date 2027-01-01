import { Router } from 'express';
import Team from '../models/Team.js';
import Player from '../models/Player.js';
import { authenticate, authorize } from '../auth.js';

const router = Router();

const text = (v) => (typeof v === 'string' ? v.trim() : '');

router.get('/', authenticate, async (_req, res) => res.status(200).json({ success: true, teams: await Team.find() }));

router.post('/', authenticate, authorize('admin'), async (req, res) => {
  const name = text(req.body?.name);
  if (!name) return res.status(400).json({ success: false, message: 'All Inputs are required' });

  const team = await Team.create({ name });

  res.status(201).json({ success: true, team });
});

router.put('/:id', authenticate, authorize('admin'), async (req, res) => {
  const name = text(req.body?.name);
  if (!name) return res.status(400).json({ success: false, message: 'All Inputs are required' });

  const exists = await Team.findById(req.params.id);
  if (!exists) return res.status(404).json({ success: false, message: 'Team Not Found' });

  const team = await Team.findByIdAndUpdate(req.params.id, { name }, { new: true, runValidators: true });

  res.status(200).json({ success: true, team });
});

router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  const team = await Team.findById(req.params.id);
  if (!team) return res.status(404).json({ success: false, message: 'Team Not Found' });

  const players = await Player.countDocuments({ teamId: team._id, deletedAt: null });
  if (players > 0) return res.status(409).json({ success: false, message: 'Cannot delete a team that still has players' });

  await Team.findByIdAndDelete(req.params.id);

  await Player.updateMany({ teamId: req.params.id }, { $unset: { teamId: 1 } });

  res.status(200).json({ success: true, message: 'Deleted successfully' });
});

export default router;
