const express = require('express');
const router = express.Router();
const Lead = require('../models/Lead');
const Owner = require('../models/Owner');
const { body, validationResult } = require('express-validator');

// Get all leads with optional filters
router.get('/', async (req, res) => {
  try {
    const { stage, location, listingType, search } = req.query;
    let query = {};

    if (stage) query.stage = stage;
    if (location) query.location = { $regex: location, $options: 'i' };
    if (listingType) query.listingType = listingType;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phoneNumber: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } }
      ];
    }

    const leads = await Lead.find(query)
      .populate('matchedOwners')
      .sort({ createdAt: -1 });
    res.json(leads);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get a single lead
router.get('/:id', async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id).populate('matchedOwners');
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }
    res.json(lead);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a new lead
router.post('/', [
  body('name').notEmpty().withMessage('Name is required'),
  body('phoneNumber').notEmpty().withMessage('Phone number is required'),
  body('requirement').notEmpty().withMessage('Requirement is required'),
  body('location').notEmpty().withMessage('Location is required'),
  body('listingType').isIn(['rental', 'resale']).withMessage('Invalid listing type')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const lead = new Lead(req.body);
    await lead.save();

    // Automatically match with owners
    await matchLeadWithOwners(lead._id);

    const populatedLead = await Lead.findById(lead._id).populate('matchedOwners');
    res.status(201).json(populatedLead);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update a lead
router.put('/:id', async (req, res) => {
  try {
    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('matchedOwners');

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    // Re-match if location, listingType, or budget changed
    if (req.body.location || req.body.listingType || req.body.budget) {
      await matchLeadWithOwners(lead._id);
      const updatedLead = await Lead.findById(lead._id).populate('matchedOwners');
      return res.json(updatedLead);
    }

    res.json(lead);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete a lead
router.delete('/:id', async (req, res) => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    // Remove lead from matched owners
    await Owner.updateMany(
      { matchedLeads: req.params.id },
      { $pull: { matchedLeads: req.params.id } }
    );

    res.json({ message: 'Lead deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Match lead with owners
async function matchLeadWithOwners(leadId) {
  try {
    const lead = await Lead.findById(leadId);
    if (!lead) return;

    // Clear existing matches
    lead.matchedOwners = [];
    await lead.save();

    // Find matching owners
    const query = {
      propertyType: lead.listingType,
      status: 'Available',
      location: { $regex: lead.location, $options: 'i' }
    };

    // If budget is specified, match within range (20% tolerance)
    if (lead.budget) {
      query.price = {
        $gte: lead.budget * 0.8,
        $lte: lead.budget * 1.2
      };
    }

    const matchingOwners = await Owner.find(query);
    const ownerIds = matchingOwners.map(owner => owner._id);

    // Update lead with matched owners
    lead.matchedOwners = ownerIds;
    await lead.save();

    // Update owners with matched lead
    for (const owner of matchingOwners) {
      if (!owner.matchedLeads.includes(leadId)) {
        owner.matchedLeads.push(leadId);
        await owner.save();
      }
    }
  } catch (error) {
    console.error('Error matching lead with owners:', error);
  }
}

// Manually trigger matching for a lead
router.post('/:id/match', async (req, res) => {
  try {
    await matchLeadWithOwners(req.params.id);
    const lead = await Lead.findById(req.params.id).populate('matchedOwners');
    res.json(lead);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

