import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function OwnerDashboard() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [showAddRecipe, setShowAddRecipe] = useState(false);
  const [newRecipe, setNewRecipe] = useState({
    name: '',
    description: '',
    price: '',
    imageUrl: '',
    options: []
  });
  const [totalTables, setTotalTables] = useState(20);
  const [isEditing, setIsEditing] = useState(false);
  const [editRecipeId, setEditRecipeId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'owner') {
      navigate('/login');
    }
    fetchOrders();
    fetchCustomers();
    fetchRecipes();
    fetchConfig();
    const interval = setInterval(fetchOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = () => {
    api.get('/orders').then(res => setOrders(res.data));
  };

  const fetchCustomers = () => {
    api.get('/users/occupied-tables').then(res => setCustomers(res.data));
  };

  const fetchRecipes = () => {
    api.get('/recipes').then(res => setRecipes(res.data));
  };

  const fetchConfig = () => {
    api.get('/config').then(res => {
      if(res.data) setTotalTables(res.data.totalTables);
    });
  };

  const saveTotalTables = async () => {
    try {
      await api.post('/config', { totalTables: parseInt(totalTables) });
      alert('Total tables updated successfully!');
    } catch (err) {
      alert('Error updating tables limit: ' + (err.response?.data?.error || err.message));
    }
  };

  const updateStatus = async (id, status) => {
    await api.put(`/orders/${id}`, { status });
    fetchOrders();
  };

  const clearTable = async (tableNumber) => {
    await api.post('/users/clear-table', { tableNumber });
    fetchCustomers();
  };

  const saveRecipe = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...newRecipe,
        price: parseFloat(newRecipe.price),
        options: newRecipe.options.filter(opt => opt.name && opt.extraPrice !== '')
      };
      if (isEditing) {
        await api.put(`/recipes/${editRecipeId}`, payload);
      } else {
        await api.post('/recipes', payload);
      }
      setNewRecipe({ name: '', description: '', price: '', imageUrl: '', options: [] });
      setShowAddRecipe(false);
      setIsEditing(false);
      setEditRecipeId(null);
      fetchRecipes();
      alert(isEditing ? 'Recipe updated successfully!' : 'Recipe added successfully!');
    } catch (err) {
      alert('Error saving recipe: ' + (err.response?.data?.error || err.message));
    }
  };

  const editRecipe = (recipe) => {
    setNewRecipe({
      name: recipe.name,
      description: recipe.description,
      price: recipe.price,
      imageUrl: recipe.imageUrl || '',
      options: recipe.options || []
    });
    setEditRecipeId(recipe._id);
    setIsEditing(true);
    setShowAddRecipe(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };


  const deleteRecipe = async (id) => {
    if (confirm('Are you sure you want to delete this recipe?')) {
      try {
        console.log('Attempting to delete recipe with ID:', id);
        console.log('Full URL will be:', `${api.defaults.baseURL}/recipes/${id}`);
        const response = await api.delete(`/recipes/${id}`);
        console.log('Delete response:', response);
        fetchRecipes();
        alert('Recipe deleted successfully!');
      } catch (err) {
        console.error('Error deleting recipe:', err);
        console.error('Error details:', err.response);
        alert('Error deleting recipe: ' + (err.response?.data?.error || err.message));
      }
    }
  };

  const addOption = () => {
    setNewRecipe({
      ...newRecipe,
      options: [...newRecipe.options, { name: '', extraPrice: '' }]
    });
  };

  const updateOption = (index, field, value) => {
    const updatedOptions = [...newRecipe.options];
    updatedOptions[index][field] = value;
    setNewRecipe({ ...newRecipe, options: updatedOptions });
  };

  const removeOption = (index) => {
    setNewRecipe({
      ...newRecipe,
      options: newRecipe.options.filter((_, i) => i !== index)
    });
  };

  return (
    <div>
      <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400 mb-8">Live Orders Dashboard</h1>
      
      <div className="grid gap-6">
        {orders.map(order => (
          <div key={order._id} className="glass p-6 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="flex-grow">
              <div className="flex items-center gap-4 mb-2">
                <h3 className="text-2xl font-bold text-white">Table {order.tableNumber}</h3>
                <span className="text-gray-400">Order by {order.customerName} {order.mobileNumber ? `(${order.mobileNumber})` : ''}</span>
                <span className={`text-xs px-3 py-1 rounded-full font-bold uppercase tracking-widest ${order.status === 'Completed' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-500'}`}>
                  {order.status}
                </span>
              </div>
              <p className="text-sm text-gray-500 mb-4">{new Date(order.createdAt).toLocaleString()}</p>
              
              <div className="flex flex-wrap gap-4">
                {order.items.map((item, idx) => (
                  <div key={idx} className="bg-slate-800/80 px-4 py-2 rounded-lg border border-slate-700">
                    <span className="font-bold text-gray-200">{item.quantity}x</span> {item.name}
                    {item.selectedOptions?.length > 0 && <span className="text-xs ml-2 text-secondary">({item.selectedOptions.map(o => o.name || o).join(', ')})</span>}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex flex-col items-end gap-4 min-w-[200px]">
              <div className="text-2xl font-bold text-green-400">₹{(order.totalAmount).toFixed(2)}</div>
              {order.status !== 'Completed' && (
                <button onClick={() => updateStatus(order._id, 'Completed')} className="bg-green-600 hover:bg-green-500 text-white px-6 py-2 rounded-xl transition w-full shadow-lg shadow-green-900/20">
                  Mark Completed
                </button>
              )}
            </div>
          </div>
        ))}
        {orders.length === 0 && (
          <div className="text-center text-gray-500 py-12 glass rounded-2xl">
            No active orders.
          </div>
        )}
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mt-12 mb-6 gap-4">
        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">Occupied Tables</h2>
        <div className="flex items-center gap-2 glass px-4 py-2 rounded-xl">
          <label className="text-gray-400 text-sm font-bold">Total Tables allowed limit:</label>
          <input type="number" value={totalTables} onChange={e => setTotalTables(e.target.value)} className="bg-slate-800 text-white px-3 py-1 rounded-lg border border-slate-700 w-20 text-center focus:outline-none focus:border-primary transition" />
          <button onClick={saveTotalTables} className="bg-green-600 hover:bg-green-500 text-white px-4 py-1 rounded-lg transition text-sm font-bold shadow-lg shadow-green-900/20">Save</button>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {customers.map(customer => (
          <div key={customer._id} className="glass p-4 rounded-2xl flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold text-white">Table {customer.tableNumber}</h3>
              <p className="text-gray-400">{customer.name} {customer.mobileNumber ? `- ${customer.mobileNumber}` : ''}</p>
            </div>
            <button onClick={() => clearTable(customer.tableNumber)} className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-xl transition">
              Clear Table
            </button>
          </div>
        ))}
        {customers.length === 0 && (
          <div className="text-center text-gray-500 py-8 glass rounded-2xl col-span-full">
            No occupied tables.
          </div>
        )}
      </div>

      <div className="mt-12">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">Menu Management</h2>
          <button onClick={() => {
            setShowAddRecipe(!showAddRecipe);
            if(showAddRecipe) { setIsEditing(false); setEditRecipeId(null); setNewRecipe({ name: '', description: '', price: '', imageUrl: '', options: [] }); }
          }} className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-xl transition">
            {showAddRecipe ? 'Cancel' : 'Add Recipe'}
          </button>
        </div>

        {showAddRecipe && (
          <div className="glass p-6 rounded-2xl mb-6">
            <h3 className="text-xl font-bold text-white mb-4">{isEditing ? 'Edit Recipe' : 'Add New Recipe'}</h3>
            <form onSubmit={saveRecipe} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Recipe Name"
                  value={newRecipe.name}
                  onChange={e => setNewRecipe({...newRecipe, name: e.target.value})}
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition"
                  required
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="Price"
                  value={newRecipe.price}
                  onChange={e => setNewRecipe({...newRecipe, price: e.target.value})}
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition"
                  required
                />
              </div>
              <input
                type="url"
                placeholder="Image URL"
                value={newRecipe.imageUrl}
                onChange={e => setNewRecipe({...newRecipe, imageUrl: e.target.value})}
                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition"
              />
              <textarea
                placeholder="Description"
                value={newRecipe.description}
                onChange={e => setNewRecipe({...newRecipe, description: e.target.value})}
                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition"
                rows="3"
                required
              />

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-white font-medium">Options (Add-ons)</label>
                  <button type="button" onClick={addOption} className="bg-green-600 hover:bg-green-500 text-white px-3 py-1 rounded-lg text-sm">
                    Add Option
                  </button>
                </div>
                {newRecipe.options.map((option, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="text"
                      placeholder="Option name"
                      value={option.name}
                      onChange={e => updateOption(index, 'name', e.target.value)}
                      className="flex-1 bg-slate-800/50 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary transition"
                    />
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Extra price"
                      value={option.extraPrice}
                      onChange={e => updateOption(index, 'extraPrice', e.target.value)}
                      className="w-24 bg-slate-800/50 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-primary transition"
                    />
                    <button type="button" onClick={() => removeOption(index)} className="bg-red-600 hover:bg-red-500 text-white px-3 py-2 rounded-lg">
                      ✕
                    </button>
                  </div>
                ))}
              </div>

              <button type="submit" className="bg-primary hover:bg-primary/80 text-white px-6 py-2 rounded-xl transition w-full">
                {isEditing ? 'Update Recipe' : 'Add Recipe'}
              </button>
            </form>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {recipes.map(recipe => (
            <div key={recipe._id} className="glass p-4 rounded-2xl">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-bold text-white">{recipe.name}</h3>
                <div className="flex gap-2">
                  <button onClick={() => editRecipe(recipe)} className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded-lg text-sm">
                    Edit Recipe
                  </button>
                  <button onClick={() => deleteRecipe(recipe._id)} className="bg-red-600 hover:bg-red-500 text-white px-3 py-1 rounded-lg text-sm">
                    Delete
                  </button>
                </div>
              </div>
              <p className="text-gray-400 text-sm mb-2">{recipe.description}</p>
              <p className="text-green-400 font-bold">₹{recipe.price}</p>
              {recipe.options && recipe.options.length > 0 && (
                <div className="mt-2">
                  <p className="text-gray-400 text-xs">Options:</p>
                  {recipe.options.map((option, idx) => (
                    <p key={idx} className="text-gray-300 text-xs">
                      {option.name} (+₹{option.extraPrice})
                    </p>
                  ))}
                </div>
              )}
            </div>
          ))}
          {recipes.length === 0 && (
            <div className="text-center text-gray-500 py-8 glass rounded-2xl col-span-full">
              No recipes in menu.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
