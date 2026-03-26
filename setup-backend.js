const fs = require('fs');
const path = require('path');

const writeCode = (filePath, content) => {
    const fullPath = path.resolve(__dirname, filePath);
    const dir = path.dirname(fullPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(fullPath, content.trim() + '\n');
    console.log("Created: ", filePath);
};

// ================= API GATEWAY =================
writeCode('api-gateway/.env', `
PORT=5000
`);
writeCode('api-gateway/server.js', `
const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());

// Microservice routes
app.use('/api/users', createProxyMiddleware({ target: 'http://localhost:5001', changeOrigin: true }));
app.use('/api/recipes', createProxyMiddleware({ target: 'http://localhost:5002', changeOrigin: true }));
app.use('/api/orders', createProxyMiddleware({ target: 'http://localhost:5003', changeOrigin: true }));
app.use('/api/notifications', createProxyMiddleware({ target: 'http://localhost:5004', changeOrigin: true }));
app.use('/api/config', createProxyMiddleware({ target: 'http://localhost:5005', changeOrigin: true }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(\`API Gateway running on port \${PORT}\`));
`);

// ================= USER SERVICE =================
writeCode('user-service/.env', `
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/foodapp1_user
`);
writeCode('user-service/config/db.js', `
const mongoose = require('mongoose');
const connectDB = async () => {
    try { await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/foodapp1_user'); console.log("User DB connected"); }
    catch(err) { console.error(err); process.exit(1); }
};
module.exports = connectDB;
`);
writeCode('user-service/models/userModel.js', `
const mongoose = require('mongoose');

// User schema for identifying customer or owner
const userSchema = new mongoose.Schema({
    role: { type: String, enum: ['customer', 'owner'], default: 'customer' },
    name: { type: String, required: true },
    tableNumber: { type: Number },
    password: { type: String } // only for owner for simplicity
});
module.exports = mongoose.model('User', userSchema);
`);
writeCode('user-service/controller/userController.js', `
const User = require('../models/userModel');

exports.loginCustomer = async (req, res) => {
    const { name, tableNumber } = req.body;
    try {
        let user = await User.findOne({ name, tableNumber, role: 'customer' });
        if (!user) user = await User.create({ name, tableNumber, role: 'customer' });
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
`);
writeCode('user-service/routes/userRoutes.js', `
const express = require('express');
const { loginCustomer, loginOwner } = require('../controller/userController');
const router = express.Router();

router.post('/customer-login', loginCustomer);
router.post('/owner-login', loginOwner);

module.exports = router;
`);
writeCode('user-service/server.js', `
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());

connectDB();
app.use('/', require('./routes/userRoutes'));

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`User Service on port ${PORT}`));
`);

// ================= RECIPE SERVICE =================
writeCode('recipe-service/.env', `
PORT=5002
MONGO_URI=mongodb://127.0.0.1:27017/foodapp3_recipe
`);
writeCode('recipe-service/config/db.js', `
const mongoose = require('mongoose');
const connectDB = async () => {
    try { await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/foodapp3_recipe'); console.log("Recipe DB connected"); }
    catch(err) { console.error(err); process.exit(1); }
};
module.exports = connectDB;
`);
writeCode('recipe-service/models/recipeModel.js', `
const mongoose = require('mongoose');

const recipeSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    imageUrl: { type: String },
    options: [{ type: String }] // e.g. ["Extra Kabab", "Extra Chicken Nuggets", "Spicy"]
});
module.exports = mongoose.model('Recipe', recipeSchema);
`);
writeCode('recipe-service/controller/recipeController.js', `
const Recipe = require('../models/recipeModel');

exports.getRecipes = async (req, res) => {
    const recipes = await Recipe.find();
    res.json(recipes);
};

exports.addRecipe = async (req, res) => {
    const newRecipe = await Recipe.create(req.body);
    res.json(newRecipe);
};

exports.seedRecipes = async (req, res) => {
    await Recipe.deleteMany({});
    const foods = [
        { name: 'Biryani', price: 15, options: ['Extra Kabab', 'Extra Raita', 'Double Masala'] },
        { name: 'Burger', price: 8, options: ['Extra Cheese', 'Extra Patty', 'Fries'] },
        { name: 'Pasta', price: 12, options: ['Extra Cheese', 'Garlic Bread'] }
    ];
    await Recipe.insertMany(foods);
    res.json({ success: true, msg: 'Seeded basic foods' });
};
`);
writeCode('recipe-service/routes/recipeRoutes.js', `
const express = require('express');
const { getRecipes, addRecipe, seedRecipes } = require('../controller/recipeController');
const router = express.Router();

router.get('/', getRecipes);
router.post('/', addRecipe);
router.post('/seed', seedRecipes);

module.exports = router;
`);
writeCode('recipe-service/server.js', `
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());

connectDB();
app.use('/', require('./routes/recipeRoutes'));

const PORT = process.env.PORT || 5002;
app.listen(PORT, () => console.log(`Recipe Service on port ${PORT}`));
`);

// ================= ORDER SERVICE =================
writeCode('order-service/.env', `
PORT=5003
MONGO_URI=mongodb://127.0.0.1:27017/foodapp2_order
`);
writeCode('order-service/config/db.js', `
const mongoose = require('mongoose');
const connectDB = async () => {
    try { await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/foodapp2_order'); console.log("Order DB connected"); }
    catch(err) { console.error(err); process.exit(1); }
};
module.exports = connectDB;
`);
writeCode('order-service/models/orderModel.js', `
const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    customerName: String,
    tableNumber: Number,
    items: [{
        recipeId: String,
        name: String,
        price: Number,
        quantity: Number,
        selectedOptions: [String]
    }],
    totalAmount: Number,
    status: { type: String, default: 'Pending' }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
`);
writeCode('order-service/controller/orderController.js', `
const Order = require('../models/orderModel');
const axios = require('axios');

exports.placeOrder = async (req, res) => {
    const { customerName, tableNumber, items, totalAmount } = req.body;
    try {
        const order = await Order.create({ customerName, tableNumber, items, totalAmount });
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
`);
writeCode('order-service/routes/orderRoutes.js', `
const express = require('express');
const { placeOrder, getOrders, updateOrderStatus } = require('../controller/orderController');
const router = express.Router();

router.post('/', placeOrder);
router.get('/', getOrders);
router.put('/:id', updateOrderStatus);

module.exports = router;
`);
writeCode('order-service/server.js', `
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());

connectDB();
app.use('/', require('./routes/orderRoutes'));

const PORT = process.env.PORT || 5003;
app.listen(PORT, () => console.log(`Order Service on port ${PORT}`));
`);

// ================= NOTIFICATION SERVICE =================
writeCode('notification-service/.env', `
PORT=5004
`);
writeCode('notification-service/server.js', `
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
`);

// ================= CONFIG SERVICE =================
writeCode('config-service/.env', `
PORT=5005
MONGO_URI=mongodb://127.0.0.1:27017/foodapp4_config
`);
writeCode('config-service/config/db.js', `
const mongoose = require('mongoose');
const connectDB = async () => {
    try { await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/foodapp4_config'); console.log("Config DB connected"); }
    catch(err) { console.error(err); process.exit(1); }
};
module.exports = connectDB;
`);
writeCode('config-service/models/configModel.js', `
const mongoose = require('mongoose');

const configSchema = new mongoose.Schema({
    totalTables: { type: Number, default: 20 }
});

module.exports = mongoose.model('Config', configSchema);
`);
writeCode('config-service/controller/configController.js', `
const Config = require('../models/configModel');

exports.getConfig = async (req, res) => {
    try {
        let config = await Config.findOne();
        if (!config) config = await Config.create({ totalTables: 20 });
        res.json(config);
    } catch(err) { res.status(500).json({ error: err.message }); }
};

exports.updateConfig = async (req, res) => {
    try {
        let config = await Config.findOne();
        if (!config) config = new Config({ totalTables: req.body.totalTables });
        else config.totalTables = req.body.totalTables;
        await config.save();
        res.json(config);
    } catch(err) { res.status(500).json({ error: err.message }); }
};
`);
writeCode('config-service/routes/configRoutes.js', `
const express = require('express');
const { getConfig, updateConfig } = require('../controller/configController');
const router = express.Router();

router.get('/', getConfig);
router.post('/', updateConfig);

module.exports = router;
`);
writeCode('config-service/server.js', `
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
app.listen(PORT, () => console.log(\`Config Service on port \${PORT}\`));
`);
