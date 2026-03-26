const Order = require('../models/orderModel');
const axios = require('axios');

exports.placeOrder = async (req, res) => {
    const { customerName, tableNumber, mobileNumber, items, totalAmount } = req.body;
    try {
        const order = await Order.create({ customerName, tableNumber, mobileNumber, items, totalAmount });
        // Trigger notification
        try {
            await axios.post('http://localhost:5000/api/notifications/notify', { message: 'New order from Table ' + tableNumber });
        } catch(e) { console.error('Notification failed'); }
        res.json({ success: true, order });
    } catch(err) { res.status(500).json({ error: err.message }); }
};

exports.getOrders = async (req, res) => {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
};

exports.updateOrderStatus = async (req, res) => {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json(order);
};

exports.deleteOrder = async (req, res) => {
    const order = await Order.findById(req.params.id);
    if(order && order.status === 'Pending') {
        await Order.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Order cancelled' });
    } else {
        res.status(400).json({ error: 'Cannot cancel an order that is already being prepared or completed' });
    }
};
