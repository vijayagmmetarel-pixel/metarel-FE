const express = require('express');
const router = express.Router();
const Owner = require('../models/Owner');
const Lead = require('../models/Lead');
const { body, validationResult } = require('express-validator');

// Get all owners with optional filters
router.get('/', async (req, res) => {
  try {
    const { status, location, propertyType, search } = req.query;
    let query = {};

    if (status) query.status = status;
    if (location) query.location = { $regex: location, $options: 'i' };
    if (propertyType) query.propertyType = propertyType;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phoneNumber: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } }
      ];
    }

    const owners = await Owner.find(query)
      .populate('matchedLeads')
      .sort({ createdAt: -1 });
    res.json(owners);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get a single owner
router.get('/:id', async (req, res) => {
  try {
    const owner = await Owner.findById(req.params.id).populate('matchedLeads');
    if (!owner) {
      return res.status(404).json({ message: 'Owner not found' });
    }
    res.json(owner);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a new owner
router.post('/', [
  body('name').notEmpty().withMessage('Name is required'),
  body('phoneNumber').notEmpty().withMessage('Phone number is required'),
  body('propertyType').isIn(['rental', 'resale']).withMessage('Invalid property type'),
  body('location').notEmpty().withMessage('Location is required'),
  body('price').isNumeric().withMessage('Price must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const owner = new Owner(req.body);
    await owner.save();

    // Automatically match with leads
    await matchOwnerWithLeads(owner._id);

    const populatedOwner = await Owner.findById(owner._id).populate('matchedLeads');
    res.status(201).json(populatedOwner);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update an owner
router.put('/:id', async (req, res) => {
  try {
    const owner = await Owner.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('matchedLeads');

    if (!owner) {
      return res.status(404).json({ message: 'Owner not found' });
    }

    // Re-match if location, propertyType, or price changed
    if (req.body.location || req.body.propertyType || req.body.price) {
      await matchOwnerWithLeads(owner._id);
      const updatedOwner = await Owner.findById(owner._id).populate('matchedLeads');
      return res.json(updatedOwner);
    }

    res.json(owner);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete an owner
router.delete('/:id', async (req, res) => {
  try {
    const owner = await Owner.findByIdAndDelete(req.params.id);
    if (!owner) {
      return res.status(404).json({ message: 'Owner not found' });
    }

    // Remove owner from matched leads
    await Lead.updateMany(
      { matchedOwners: req.params.id },
      { $pull: { matchedOwners: req.params.id } }
    );

    res.json({ message: 'Owner deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Match owner with leads
async function matchOwnerWithLeads(ownerId) {
  try {
    const owner = await Owner.findById(ownerId);
    if (!owner) return;

    // Clear existing matches
    owner.matchedLeads = [];
    await owner.save();

    // Only match if owner status is 'Available'
    if (owner.status !== 'Available') {
      // Remove this owner from all leads' matchedOwners array
      await Lead.updateMany(
        { matchedOwners: ownerId },
        { $pull: { matchedOwners: ownerId } }
      );
      return;
    }

    // Find matching leads
    const query = {
      listingType: owner.propertyType,
      location: { $regex: owner.location, $options: 'i' }
    };

    // If owner price is specified, match leads with budget within range (20% tolerance) or no budget
    if (owner.price) {
      query.$or = [
        {
          budget: {
            $gte: owner.price * 0.8,
            $lte: owner.price * 1.2
          }
        },
        { budget: null }
      ];
    }

    const matchingLeads = await Lead.find(query);
    const leadIds = matchingLeads.map(lead => lead._id);

    // Update owner with matched leads
    owner.matchedLeads = leadIds;
    await owner.save();

    // Update leads with matched owner
    for (const lead of matchingLeads) {
      if (!lead.matchedOwners.includes(ownerId)) {
        lead.matchedOwners.push(ownerId);
        await lead.save();
      }
    }
  } catch (error) {
    console.error('Error matching owner with leads:', error);
  }
}

// Manually trigger matching for an owner
router.post('/:id/match', async (req, res) => {
  try {
    await matchOwnerWithLeads(req.params.id);
    const owner = await Owner.findById(req.params.id).populate('matchedLeads');
    res.json(owner);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

