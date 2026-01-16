const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
  title: String,
  amount: { type: Number, default: 0 },
  targetAmount: { type: Number, required: true },
  category: String,
  deadline: Date,
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
});

module.exports = mongoose.models.Goal || mongoose.model('Goal', goalSchema);
