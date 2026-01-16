const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Goal = require('../models/Goal');
const router = express.Router();
const JWT_SECRET = 'wealthtracker_secret_2026';

// Admin Auth Middleware
const auth = (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ msg: 'No token' });
    
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded.isAdmin) return res.status(403).json({ msg: 'Admin only' });
    
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Invalid token' });
  }
};

// Admin Dashboard - ALL DATA
router.get('/dashboard', auth, async (req, res) => {
  try {
    const allUsers = await User.find({}, 'name email createdAt').sort({ createdAt: -1 });
    const allGoals = await Goal.find().populate('userId', 'name email');
    const allTransactions = await Transaction.find().populate('userId', 'name email');
    
    // Category breakdown
    const categoryBreakdown = allTransactions.reduce((acc, t) => {
      const cat = t.category || 'Other';
      if (!acc[cat]) acc[cat] = { total: 0, count: 0 };
      acc[cat].total += Math.abs(t.amount || 0);
      acc[cat].count++;
      return acc;
    }, {});
    
    res.json({
      allUsers,
      allGoals,
      allTransactions,
      categoryBreakdown: Object.entries(categoryBreakdown).map(([category, data]) => ({
        category,
        total: data.total,
        count: data.count
      }))
    });
  } catch (err) {
    console.error('Admin dashboard error:', err);
    res.status(500).json({ msg: 'Dashboard error' });
  }
});

module.exports = router;
