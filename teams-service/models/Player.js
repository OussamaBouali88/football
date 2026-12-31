import mongoose from 'mongoose';

const playerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  userId: { type: String, required: true },
  teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
  position: { type: String, required: true, enum: ['goalkeeper', 'defender', 'midfielder', 'forward'] },
});

const Player = mongoose.model('Player', playerSchema);

export default Player;
