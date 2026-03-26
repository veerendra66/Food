const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    customerName: String,
    tableNumber: Number,
    mobileNumber: String,
    items: [{
        recipeId: String,
        name: String,
        price: Number,
        quantity: Number,
        selectedOptions: [{ name: String, extraPrice: Number }]
    }],
    totalAmount: Number,
    status: { type: String, default: 'Pending' }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
