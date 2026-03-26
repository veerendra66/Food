const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/db');

const app = express();
app.use(cors({
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
  console.log(`Recipe Service: ${req.method} ${req.path}`);
  next();
});

connectDB();
app.use('/', require('./routes/recipeRoutes'));
app.use('/recipes', require('./routes/recipeRoutes'));

const PORT = process.env.PORT || 5002;
app.listen(PORT, () => console.log(`Recipe Service on port ${PORT}`));
