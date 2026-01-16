const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, default: 'User' },
  email: { type: String, required: true, unique: true },
  password: String,
  isAdmin: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
