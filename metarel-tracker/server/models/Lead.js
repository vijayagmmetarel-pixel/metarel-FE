const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  phoneNumber: {
    type: String,
    required: true,
    trim: true
  },
  requirement: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  listingType: {
    type: String,
    enum: ['rental', 'resale'],
    required: true
  },
  budget: {
    type: Number,
    default: null
  },
  stage: {
    type: String,
    enum: ['Hot', 'Cold', 'Near Closing'],
    default: 'Cold'
  },
  source: {
    type: String,
    default: 'Manual Entry'
  },
  notes: {
    type: String,
    default: ''
  },
  lastFollowUp: {
    type: Date,
    default: null
  },
  nextFollowUp: {
    type: Date,
    default: null
  },
  matchedOwners: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Owner'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

leadSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Lead', leadSchema);

