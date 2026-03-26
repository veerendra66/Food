const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

app.post('/notify', (req, res) => {
    console.log("NOTIFICATION RECEIVED:", req.body.message);
    res.json({ success: true, message: 'Notification logged' });
});

const PORT = process.env.PORT || 5004;
app.listen(PORT, () => console.log(`Notification Service on port ${PORT}`));
