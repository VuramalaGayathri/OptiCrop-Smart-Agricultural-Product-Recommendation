const express = require('express');
const { protect } = require('../middleware/auth');
const Recommendation = require('../models/Recommendation');

const router = express.Router();

// GET /api/history  — user's recommendation history
router.get('/', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [recommendations, total] = await Promise.all([
      Recommendation.find({ user: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Recommendation.countDocuments({ user: req.user._id }),
    ]);

    res.json({
      recommendations,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/history/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const rec = await Recommendation.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!rec) return res.status(404).json({ error: 'Recommendation not found.' });
    res.json(rec);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/history/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const rec = await Recommendation.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!rec) return res.status(404).json({ error: 'Recommendation not found.' });
    res.json({ message: 'Deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
