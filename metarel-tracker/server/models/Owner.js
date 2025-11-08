const mongoose = require('mongoose');

const ownerSchema = new mongoose.Schema({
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
  propertyType: {
    type: String,
    enum: ['rental', 'resale'],
    required: true
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  flatDetails: {
    bedrooms: {
      type: Number,
      default: null
    },
    bathrooms: {
      type: Number,
      default: null
    },
    area: {
      type: Number,
      default: null
    },
    floor: {
      type: Number,
      default: null
    }
  },
  price: {
    type: Number,
    required: true
  },
  availableFrom: {
    type: Date,
    default: null
  },
  description: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Available', 'Sold', 'Rented', 'On Hold'],
    default: 'Available'
  },
  matchedLeads: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lead'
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

ownerSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Owner', ownerSchema);

