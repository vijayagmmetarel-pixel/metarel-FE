const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/leads', require('./routes/leads'));
app.use('/api/owners', require('./routes/owners'));
app.use('/api/matches', require('./routes/matches'));
app.use('/api/followups', require('./routes/followups'));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/metarel', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('Connected to MongoDB');
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
})
.catch((error) => {
  console.error('MongoDB connection error:', error);
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Metarel Lead Management API is running' });
});

