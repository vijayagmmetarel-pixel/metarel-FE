const express = require('express');
const router = express.Router();
const FollowUp = require('../models/FollowUp');
const Lead = require('../models/Lead');

// Get all follow-ups
router.get('/', async (req, res) => {
  try {
    const { upcoming, completed } = req.query;
    let query = {};

    if (completed === 'true') {
      query.completed = true;
    } else if (completed === 'false') {
      query.completed = false;
    }

    if (upcoming === 'true') {
      query.scheduledDate = { $gte: new Date() };
      query.completed = false;
    }

    const followUps = await FollowUp.find(query)
      .populate('leadId')
      .sort({ scheduledDate: 1 });
    res.json(followUps);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get upcoming follow-ups (for reminders)
router.get('/upcoming', async (req, res) => {
  try {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const followUps = await FollowUp.find({
      scheduledDate: { $gte: now, $lte: tomorrow },
      completed: false
    })
      .populate('leadId')
      .sort({ scheduledDate: 1 });
    res.json(followUps);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a follow-up
router.post('/', async (req, res) => {
  try {
    const followUp = new FollowUp(req.body);
    await followUp.save();

    // Update lead's nextFollowUp date
    await Lead.findByIdAndUpdate(req.body.leadId, {
      nextFollowUp: req.body.scheduledDate
    });

    const populatedFollowUp = await FollowUp.findById(followUp._id).populate('leadId');
    res.status(201).json(populatedFollowUp);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update a follow-up
router.put('/:id', async (req, res) => {
  try {
    const followUp = await FollowUp.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('leadId');

    if (!followUp) {
      return res.status(404).json({ message: 'Follow-up not found' });
    }

    // If marking as completed, update completedDate
    if (req.body.completed && !followUp.completedDate) {
      followUp.completedDate = new Date();
      await followUp.save();
    }

    res.json(followUp);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete a follow-up
router.delete('/:id', async (req, res) => {
  try {
    const followUp = await FollowUp.findByIdAndDelete(req.params.id);
    if (!followUp) {
      return res.status(404).json({ message: 'Follow-up not found' });
    }
    res.json({ message: 'Follow-up deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

