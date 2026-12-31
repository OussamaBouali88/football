import { Router } from 'express';
import Team from '../models/Team.js';
import { authenticate } from '../auth.js';

const router = Router();

router.get('/', authenticate, async (_req, res) => res.status(200).json({ success: true, teams: await Team.find() }));

router.post('/', authenticate, async (req, res) => {
  const { name } = req.body;

  if (!name?.trim()) return res.status(400).json({ success: false, message: 'All Inputs are required' });

  const team = await Team.create({ name });

  res.status(201).json({ success: true, team });
});

router.put('/:id', authenticate, async (req, res) => {
  const { name } = req.body;

  if (!name?.trim()) return res.status(400).json({ success: false, message: 'All Inputs are required' });

  const exists = await Team.findById(req.params.id);
  if (!exists) return res.status(404).json({ success: false, message: 'Team Not Found' });

  const team = await Team.findByIdAndUpdate(req.params.id, { name }, { new: true, runValidators: true });

  res.status(200).json({ success: true, team });
});

router.delete('/:id', authenticate, async (req, res) => {
  const player = await Team.findById(req.params.id);
  if (!player) return res.status(404).json({ success: false, message: 'Team Not Found' });

  await Team.findByIdAndDelete(req.params.id);

  res.status(200).json({ success: true, message: 'Deleted successfully' });
});

export default router;
