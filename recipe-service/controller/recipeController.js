const Recipe = require('../models/recipeModel');

exports.getRecipes = async (req, res) => {
    const recipes = await Recipe.find();
    res.json(recipes);
};

exports.addRecipe = async (req, res) => {
    const newRecipe = await Recipe.create(req.body);
    res.json(newRecipe);
};

exports.deleteRecipe = async (req, res) => {
    const { id } = req.params;
    console.log('DELETE request received for recipe ID:', id);
    console.log('Full request URL:', req.originalUrl);
    console.log('Request params:', req.params);
    try {
        const recipe = await Recipe.findById(id);
        if (!recipe) {
            console.log('Recipe not found with ID:', id);
            return res.status(404).json({ error: 'Recipe not found' });
        }
        await Recipe.findByIdAndDelete(id);
        console.log('Recipe deleted successfully:', id);
        res.json({ success: true, message: 'Recipe deleted successfully' });
    } catch (error) {
        console.error('Error deleting recipe:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.updateRecipePrice = async (req, res) => {
    try {
        const { id } = req.params;
        const { price } = req.body;
        const recipe = await Recipe.findByIdAndUpdate(id, { price }, { new: true });
        if (!recipe) return res.status(404).json({ error: 'Recipe not found' });
        res.json({ success: true, message: 'Price updated successfully', recipe });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateRecipe = async (req, res) => {
    try {
        const { id } = req.params;
        const recipe = await Recipe.findByIdAndUpdate(id, req.body, { new: true });
        if (!recipe) return res.status(404).json({ error: 'Recipe not found' });
        res.json({ success: true, message: 'Recipe updated successfully', recipe });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.seedRecipes = async (req, res) => {
    await Recipe.deleteMany({});
    const foods = [
        { name: 'Chicken Biryani', description: 'Aromatic basmati rice cooked with tender chicken and spices.', price: 15, imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=600&auto=format&fit=crop', options: [{ name: 'Extra Kabab', extraPrice: 3.5 }, { name: 'Extra Raita', extraPrice: 1.0 }, { name: 'Double Masala', extraPrice: 2.0 }] },
        { name: 'Smash Burger', description: 'Beef patty smashed to crispy perfection with american cheese.', price: 8, imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=600&auto=format&fit=crop', options: [{ name: 'Extra Cheese', extraPrice: 1.5 }, { name: 'Extra Patty', extraPrice: 3.0 }, { name: 'Add Bacon', extraPrice: 2.0 }] },
        { name: 'Creamy Pasta', description: 'Penne pasta tossed in rich alfredo sauce.', price: 12, imageUrl: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?q=80&w=600&auto=format&fit=crop', options: [{ name: 'Extra Cheese', extraPrice: 1.5 }, { name: 'Garlic Bread', extraPrice: 2.5 }, { name: 'Add Chicken', extraPrice: 4.0 }] },
        { name: 'Spicy Tacos', description: 'Three corn tortillas topped with shredded beef, salsa, and onions.', price: 10, imageUrl: 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?q=80&w=600&auto=format&fit=crop', options: [{ name: 'Extra Guacamole', extraPrice: 2.0 }, { name: 'Extra Meat', extraPrice: 3.5 }] },
        { name: 'Margherita Pizza', description: 'Classic mozzarella, fresh tomato sauce and basil leaves.', price: 14, imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?q=80&w=600&auto=format&fit=crop', options: [{ name: 'Extra Cheese', extraPrice: 2.0 }, { name: 'Add Pepperoni', extraPrice: 3.0 }] },
        { name: 'Sushi Platter', description: 'Assorted maki rolls and fresh nigiri selection.', price: 22, imageUrl: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=600&auto=format&fit=crop', options: [{ name: 'Extra Soy Sauce', extraPrice: 0.5 }, { name: 'Extra Wasabi', extraPrice: 0.5 }, { name: 'Add Spicy Tuna Roll', extraPrice: 6.0 }] },
        { name: 'Grilled Salmon', description: 'Fresh salmon fillet grilled with lemon garlic butter sauce.', price: 18, imageUrl: 'https://images.unsplash.com/photo-1485921325833-c519f76c4927?q=80&w=600&auto=format&fit=crop', options: [{ name: 'Extra Lemon', extraPrice: 0.5 }, { name: 'Add Vegetables', extraPrice: 4.0 }] },
        { name: 'Japanese Ramen', description: 'Rich pork broth with noodles, soft boiled egg, and chashu.', price: 16, imageUrl: 'https://images.unsplash.com/photo-1552611052-33e04de081de?q=80&w=600&auto=format&fit=crop', options: [{ name: 'Extra Egg', extraPrice: 1.5 }, { name: 'Extra Pork', extraPrice: 3.5 }, { name: 'Extra Noodles', extraPrice: 2.5 }] },
        { name: 'Butter Chicken', description: 'Tender chicken simmered in a rich tomato cream sauce with naan.', price: 17, imageUrl: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?q=80&w=600&auto=format&fit=crop', options: [{ name: 'Extra Naan', extraPrice: 2.0 }, { name: 'Extra Chicken', extraPrice: 4.5 }] },
        { name: 'Steak & Fries', description: 'Juicy ribeye steak cooked to perfection served with crispy fries.', price: 26, imageUrl: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?q=80&w=600&auto=format&fit=crop', options: [{ name: 'Mushroom Sauce', extraPrice: 2.0 }, { name: 'Extra Fries', extraPrice: 3.5 }, { name: 'Truffle Fries Upgrade', extraPrice: 4.0 }] }
    ];
    await Recipe.insertMany(foods);
    res.json({ success: true, msg: 'Seeded basic foods' });
};
