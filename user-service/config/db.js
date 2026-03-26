const mongoose = require('mongoose');
const connectDB = async () => {
    try { await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/foodapp1_user'); console.log("User DB connected"); }
    catch(err) { console.error(err); process.exit(1); }
};
module.exports = connectDB;
