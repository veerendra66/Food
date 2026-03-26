const mongoose = require('mongoose');

const recipeSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    imageUrl: { type: String },
    options: [{ name: String, extraPrice: Number }] // e.g. { name: "Extra Kabab", extraPrice: 3.5 }
});
module.exports = mongoose.model('Recipe', recipeSchema);
