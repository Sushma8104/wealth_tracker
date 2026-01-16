const express = require('express');
const Transaction = require('../models/Transaction');
const jwt = require('jsonwebtoken');
const router = express.Router();
const JWT_SECRET = 'wealthtracker_secret_2026';

const auth = (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ msg: 'No token' });
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Invalid token' });
  }
};

// Create transaction
router.post('/', auth, async (req, res) => {
  try {
    const transaction = new Transaction({
      ...req.body,
      userId: req.user.id
    });
    await transaction.save();
    res.json(transaction);
  } catch (err) {
    res.status(500).json({ msg: 'Save failed' });
  }
});

// Get user transactions
router.get('/', auth, async (req, res) => {
  const transactions = await Transaction.find({ userId: req.user.id });
  res.json(transactions);
});

module.exports = router;
