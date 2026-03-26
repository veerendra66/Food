const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());

connectDB();
app.use('/', require('./routes/configRoutes'));

const PORT = process.env.PORT || 5005;
app.listen(PORT, () => console.log(`Config Service on port ${PORT}`));
