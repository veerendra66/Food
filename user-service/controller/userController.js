const User = require('../models/userModel');

exports.loginCustomer = async (req, res) => {
    const { name, tableNumber, mobileNumber } = req.body;
    try {
        if (!tableNumber || tableNumber <= 0) {
            return res.status(400).json({ success: false, message: 'Table number must be a positive number' });
        }
        if (!mobileNumber) {
            return res.status(400).json({ success: false, message: 'Mobile number is required' });
        }

        try {
            const configRes = await fetch('http://localhost:5005/');
            if (configRes.ok) {
                const config = await configRes.json();
                if (tableNumber > config.totalTables) {
                    return res.status(400).json({ success: false, message: `Invalid table number. We only have ${config.totalTables} tables.` });
                }
            }
        } catch (e) {
            console.error('Failed to fetch config for table validation:', e.message);
        }

        // Check if table is already occupied
        const existingUser = await User.findOne({ tableNumber, role: 'customer' });
        if (existingUser) {
            if (existingUser.name === name && existingUser.mobileNumber === mobileNumber) {
                return res.json({ success: true, user: existingUser });
            } else {
                return res.status(400).json({ success: false, message: 'Table is already occupied by someone else.' });
            }
        }
        
        let user = await User.create({ name, tableNumber, mobileNumber, role: 'customer' });
        res.json({ success: true, user });
    } catch(err) { res.status(500).json({ error: err.message }); }
};

exports.loginOwner = async (req, res) => {
    const { name, password } = req.body;
    // Hardcoded owner for simple demo
    if (name === 'admin' && password === 'admin') {
        res.json({ success: true, user: { role: 'owner', name: 'admin' } });
    } else {
        res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
};

exports.clearTable = async (req, res) => {
    const { tableNumber } = req.body;
    try {
        await User.deleteOne({ tableNumber, role: 'customer' });
        res.json({ success: true, message: 'Table cleared' });
    } catch(err) { res.status(500).json({ error: err.message }); }
};

exports.getOccupiedTables = async (req, res) => {
    try {
        const customers = await User.find({ role: 'customer' });
        res.json(customers);
    } catch(err) { res.status(500).json({ error: err.message }); }
};
