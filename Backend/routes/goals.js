const express = require('express');
const Goal = require('../models/Goal');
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

router.post('/', auth, async (req, res) => {
  try {
    const goal = new Goal({
      ...req.body,
      userId: req.user.id
    });
    await goal.save();
    res.json(goal);
  } catch (err) {
    res.status(500).json({ msg: 'Save failed' });
  }
});

router.get('/', auth, async (req, res) => {
  const goals = await Goal.find({ userId: req.user.id });
  res.json(goals);
});

module.exports = router;
