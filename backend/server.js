require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const apiRoutes = require('./routes/apiRoutes');

const app = express();
const PORT = process.env.PORT || 5005;

// 1. CORS MUST BE FIRST
app.use(cors({
  origin: "http://localhost:5173", // Your frontend URL
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization"] // 👈 VERY IMPORTANT: Add this!
}));

app.use(express.json()); 

// 2. ROUTES MUST BE SECOND
app.use('/api', apiRoutes);

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch((err) => console.error('❌ MongoDB error:', err));

app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));