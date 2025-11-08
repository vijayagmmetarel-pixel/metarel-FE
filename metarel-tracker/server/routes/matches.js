const express = require('express');
const router = express.Router();
const Lead = require('../models/Lead');
const Owner = require('../models/Owner');

// Get all matches (leads with their matched owners)
router.get('/', async (req, res) => {
  try {
    const leads = await Lead.find().populate('matchedOwners');
    const matches = leads.map(lead => ({
      lead,
      matchedOwners: lead.matchedOwners,
      matchCount: lead.matchedOwners.length
    }));
    res.json(matches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get matches for a specific lead
router.get('/lead/:leadId', async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.leadId).populate('matchedOwners');
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }
    res.json({
      lead,
      matchedOwners: lead.matchedOwners,
      matchCount: lead.matchedOwners.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get matches for a specific owner
router.get('/owner/:ownerId', async (req, res) => {
  try {
    const owner = await Owner.findById(req.params.ownerId).populate('matchedLeads');
    if (!owner) {
      return res.status(404).json({ message: 'Owner not found' });
    }
    res.json({
      owner,
      matchedLeads: owner.matchedLeads,
      matchCount: owner.matchedLeads.length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

