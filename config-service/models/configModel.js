const mongoose = require('mongoose');

const configSchema = new mongoose.Schema({
    totalTables: { type: Number, default: 20 }
});

module.exports = mongoose.model('Config', configSchema);
