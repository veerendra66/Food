const mongoose = require('mongoose');
const connectDB = async () => {
    try { await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/foodapp2_order'); console.log("Order DB connected"); }
    catch(err) { console.error(err); process.exit(1); }
};
module.exports = connectDB;
