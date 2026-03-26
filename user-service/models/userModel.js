const mongoose = require('mongoose');

// User schema for identifying customer or owner
const userSchema = new mongoose.Schema({
    role: { type: String, enum: ['customer', 'owner'], default: 'customer' },
    name: { type: String, required: true },
    tableNumber: { type: Number },
    mobileNumber: { type: String },
    password: { type: String } // only for owner for simplicity
});
module.exports = mongoose.model('User', userSchema);
