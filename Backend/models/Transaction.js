const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  title: String,
  amount: { type: Number, required: true },
  category: { type: String, required: true }, // Food, Income, Expense, Savings
  date: { type: Date, default: Date.now },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
});

module.exports = mongoose.models.Transaction || mongoose.model('Transaction', transactionSchema);
