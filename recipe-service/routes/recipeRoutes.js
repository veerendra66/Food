const express = require('express');
const { getRecipes, addRecipe, deleteRecipe, seedRecipes, updateRecipePrice, updateRecipe } = require('../controller/recipeController');
const router = express.Router();

router.get('/', getRecipes);
router.post('/', addRecipe);
router.delete('/:id', deleteRecipe);
router.post('/seed', seedRecipes);
router.put('/:id/price', updateRecipePrice);
router.put('/:id', updateRecipe);

module.exports = router;
