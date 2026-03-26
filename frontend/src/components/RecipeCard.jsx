import React, { useState } from 'react';

export default function RecipeCard({ recipe, onAdd }) {
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState([]);

  const toggleOption = (opt) => {
    setSelectedOptions(prev => prev.some(o => o.name === opt.name) ? prev.filter(o => o.name !== opt.name) : [...prev, opt]);
  };

  const currentPrice = recipe.price + selectedOptions.reduce((sum, o) => sum + o.extraPrice, 0);

  const handleAdd = () => {
    onAdd({
      recipeId: recipe._id,
      name: recipe.name,
      price: currentPrice, // base + extras
      quantity,
      selectedOptions
    });
    setQuantity(1);
    setSelectedOptions([]);
  };

  return (
    <div className="glass rounded-2xl overflow-hidden hover:border-primary/50 transition duration-300 flex flex-col justify-between">
      {recipe.imageUrl && (
        <div className="h-48 w-full bg-slate-800">
          <img src={recipe.imageUrl} alt={recipe.name} className="w-full h-full object-cover" />
        </div>
      )}
      <div className="p-5 flex-grow flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-xl font-bold">{recipe.name}</h3>
            <span className="bg-primary/20 text-primary-300 font-bold px-3 py-1 rounded-full text-sm">
              ₹{recipe.price}
            </span>
          </div>
          <p className="text-gray-400 text-sm mb-4">{recipe.description || 'Delicious home-made style food.'}</p>
          
          {recipe.options && recipe.options.length > 0 && (
            <div className="mb-4">
              <p className="text-xs text-gray-500 uppercase tracking-widest font-bold mb-2">Extras</p>
              <div className="flex flex-wrap gap-2">
                {recipe.options.map(opt => {
                  const isSelected = selectedOptions.some(o => o.name === opt.name);
                  return (
                    <button
                      key={opt.name}
                      onClick={() => toggleOption(opt)}
                      className={`text-xs px-3 py-1.5 rounded-full transition ${isSelected ? 'bg-secondary text-white border-secondary' : 'bg-slate-800/50 text-gray-300 border border-slate-700 hover:border-slate-500'}`}
                    >
                      + {opt.name} {opt.extraPrice > 0 ? `(+₹${opt.extraPrice})` : ''}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-700/50 pt-4">
          <div className="flex flex-col">
             <span className="text-xs text-gray-400">Total Price</span>
             <span className="font-bold text-lg text-green-400">₹{(currentPrice * quantity).toFixed(2)}</span>
          </div>
          <div className="flex gap-4">
            <div className="flex items-center bg-slate-800 rounded-lg overflow-hidden border border-slate-700 cursor-pointer">
              <button onClick={() => setQuantity(q => Math.max(1, q-1))} className="px-3 py-1 hover:bg-slate-700 text-gray-400">-</button>
              <span className="px-3 font-medium bg-slate-700/30">{quantity}</span>
              <button onClick={() => setQuantity(q => q+1)} className="px-3 py-1 hover:bg-slate-700 text-gray-400">+</button>
            </div>
            <button onClick={handleAdd} className="bg-primary hover:bg-indigo-500 text-white font-medium py-2 px-6 rounded-xl transition">
              Add
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
