const fs = require('fs');
const path = require('path');

const writeCode = (filePath, content) => {
    const fullPath = path.resolve(__dirname, 'frontend', filePath);
    const dir = path.dirname(fullPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(fullPath, content.trim() + '\n');
    console.log("Created: frontend/" + filePath);
};

writeCode('tailwind.config.js', `
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBg: '#0f172a',
        glassBg: 'rgba(30, 41, 59, 0.7)',
        glassBorder: 'rgba(255, 255, 255, 0.1)',
        primary: '#6366f1',
        secondary: '#a855f7',
      }
    },
  },
  plugins: [],
}
`);
writeCode('postcss.config.js', `
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
`);
writeCode('src/index.css', `
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer utilities {
  .glass {
    @apply bg-glassBg backdrop-blur-md border border-glassBorder shadow-xl;
  }
}
body {
  background-color: #0f172a;
  background-image: radial-gradient(circle at top right, #312e81, #0f172a 40%);
  color: #f8fafc;
  min-height: 100vh;
}
`);

writeCode('src/services/api.js', `
import axios from 'axios';
const API_URL = 'http://localhost:5000/api';
export const api = axios.create({ baseURL: API_URL });
`);

writeCode('src/App.jsx', `
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import OwnerDashboard from './pages/OwnerDashboard';

function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow pt-20 pb-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/owner" element={<OwnerDashboard />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
export default App;
`);

writeCode('src/main.jsx', `
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
`);

writeCode('src/components/Navbar.jsx', `
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <nav className="fixed w-full z-50 glass glassBorder border-b border-r-0 border-l-0 border-t-0 p-4">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
          FoodFusion
        </Link>
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <span className="text-gray-300 font-medium">
                {user.role === 'owner' ? 'Owner' : \`Table \${user.tableNumber} - \${user.name}\`}
              </span>
              {user.role === 'owner' && <Link to="/owner" className="hover:text-primary transition">Dashboard</Link>}
              <button onClick={handleLogout} className="bg-red-500/20 text-red-400 hover:bg-red-500/40 px-4 py-2 rounded-full transition">
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="bg-primary/20 text-primary-400 hover:bg-primary/40 px-6 py-2 rounded-full transition font-semibold">
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
`);

writeCode('src/pages/Login.jsx', `
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';

export default function Login() {
  const [isOwner, setIsOwner] = useState(false);
  const [formData, setFormData] = useState({ name: '', tableNumber: '', password: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isOwner) {
        const res = await api.post('/users/owner-login', { name: formData.name, password: formData.password });
        localStorage.setItem('user', JSON.stringify(res.data.user));
        navigate('/owner');
      } else {
        const tableNumber = parseInt(formData.tableNumber, 10);
        if (!Number.isInteger(tableNumber) || tableNumber < 1) {
          return alert('please enter your table name');
        }
        const res = await api.post('/users/customer-login', { name: formData.name, tableNumber });
        localStorage.setItem('user', JSON.stringify(res.data.user));
        navigate('/');
      }
    } catch (err) {
      alert("Login Failed: " + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="flex justify-center items-center min-h-[80vh]">
      <div className="glass p-8 rounded-2xl w-full max-w-md animate-[fadeIn_0.5s_ease-in-out]">
        <h2 className="text-3xl font-bold mb-6 text-center text-white">
          {isOwner ? 'Owner Login' : 'Customer Login'}
        </h2>
        
        <div className="flex gap-4 mb-8">
          <button 
            type="button"
            className={\`flex-1 py-2 rounded-full font-medium transition \${!isOwner ? 'bg-primary text-white' : 'bg-transparent text-gray-400 border border-gray-600'}\`}
            onClick={() => setIsOwner(false)}>
            Customer
          </button>
          <button 
            type="button"
            className={\`flex-1 py-2 rounded-full font-medium transition \${isOwner ? 'bg-secondary text-white' : 'bg-transparent text-gray-400 border border-gray-600'}\`}
            onClick={() => setIsOwner(true)}>
            Restaurant Owner
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input 
            type="text" 
            placeholder="Name" 
            required 
            className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition"
            value={formData.name}
            onChange={e => setFormData({...formData, name: e.target.value})}
          />
          {!isOwner && (
            <input 
              type="number" 
              placeholder="Table Number" 
              required 
              min="1"
              step="1"
              className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition"
              value={formData.tableNumber}
              onChange={e => setFormData({...formData, tableNumber: e.target.value})}
            />
          )}
          {isOwner && (
            <input 
              type="password" 
              placeholder="Password" 
              required 
              className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition"
              value={formData.password}
              onChange={e => setFormData({...formData, password: e.target.value})}
            />
          )}
          <button type="submit" className="w-full bg-gradient-to-r from-primary to-secondary text-white font-bold rounded-xl py-3 mt-4 hover:opacity-90 transition transform hover:scale-[1.02]">
            {isOwner ? 'Login as Owner' : 'Start Ordering'}
          </button>
        </form>
      </div>
    </div>
  );
}
`);

writeCode('src/pages/Home.jsx', `
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import RecipeCard from '../components/RecipeCard';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const [recipes, setRecipes] = useState([]);
  const [cart, setCart] = useState([]);
  const user = JSON.parse(localStorage.getItem('user'));
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) navigate('/login');
    api.get('/recipes').then(res => setRecipes(res.data));
  }, []);

  const addToCart = (item) => {
    setCart([...cart, item]);
  };

  const removeFromCart = (index) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
  };

  const placeOrder = async () => {
    if (cart.length === 0) return alert('Cart is empty!');
    const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    try {
      await api.post('/orders', {
        customerName: user.name,
        tableNumber: user.tableNumber,
        items: cart,
        totalAmount
      });
      alert('Order placed successfully!');
      setCart([]);
    } catch(err) {
      alert('Error placing order');
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="flex-grow">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">Delicious Menu</h1>
          <button onClick={() => api.post('/recipes/seed').then(() => api.get('/recipes').then(res => setRecipes(res.data)))} className="text-sm bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg text-gray-300">
            ↺ Load demo recipes
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {recipes.map(recipe => (
            <RecipeCard key={recipe._id} recipe={recipe} onAdd={addToCart} />
          ))}
          {recipes.length === 0 && <p className="text-gray-400">No items available. Click "Load demo recipes".</p>}
        </div>
      </div>

      <div className="w-full lg:w-96">
        <div className="glass p-6 rounded-2xl sticky top-24">
          <h2 className="text-2xl font-bold mb-4 flex items-center justify-between">
            Your Cart
            <span className="bg-primary text-white text-sm px-3 py-1 rounded-full">{cart.length}</span>
          </h2>
          
          <div className="flex flex-col gap-4 max-h-[60vh] overflow-y-auto pr-2">
            {cart.map((item, id) => (
              <div key={id} className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 flex justify-between items-center group">
                <div>
                  <h4 className="font-bold">{item.name} <span className="text-gray-400 text-sm">x{item.quantity}</span></h4>
                  {item.selectedOptions?.length > 0 && <p className="text-xs text-secondary mt-1">{item.selectedOptions.join(', ')}</p>}
                  <p className="text-sm text-green-400 mt-1">$\{(item.price * item.quantity).toFixed(2)}</p>
                </div>
                <button onClick={() => removeFromCart(id)} className="text-red-400 hover:text-red-300 opacity-0 group-hover:opacity-100 transition">
                  Remove
                </button>
              </div>
            ))}
            {cart.length === 0 && <p className="text-gray-500 text-center py-8">Cart is empty</p>}
          </div>

          {cart.length > 0 && (
            <div className="mt-6 pt-6 border-t border-slate-700">
              <div className="flex justify-between items-center mb-6 text-xl">
                <span className="text-gray-300">Total:</span>
                <span className="font-bold text-white">$\{(cart.reduce((s,i) => s + (i.price * i.quantity), 0)).toFixed(2)}</span>
              </div>
              <button onClick={placeOrder} className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white font-bold py-3 rounded-xl shadow-lg transition transform hover:scale-[1.02]">
                Place Order
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
`);

writeCode('src/components/RecipeCard.jsx', `
import React, { useState } from 'react';

export default function RecipeCard({ recipe, onAdd }) {
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState([]);

  const toggleOption = (opt) => {
    setSelectedOptions(prev => prev.includes(opt) ? prev.filter(o => o !== opt) : [...prev, opt]);
  };

  const handleAdd = () => {
    onAdd({
      recipeId: recipe._id,
      name: recipe.name,
      price: recipe.price,
      quantity,
      selectedOptions
    });
    setQuantity(1);
    setSelectedOptions([]);
  };

  return (
    <div className="glass rounded-2xl p-5 hover:border-primary/50 transition duration-300 flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-bold">{recipe.name}</h3>
          <span className="bg-primary/20 text-primary-300 font-bold px-3 py-1 rounded-full text-sm">
            \${recipe.price}
          </span>
        </div>
        <p className="text-gray-400 text-sm mb-4">{recipe.description || 'Delicious home-made style food.'}</p>
        
        {recipe.options && recipe.options.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-gray-500 uppercase tracking-widest font-bold mb-2">Extras</p>
            <div className="flex flex-wrap gap-2">
              {recipe.options.map(opt => (
                <button
                  key={opt}
                  onClick={() => toggleOption(opt)}
                  className={\`text-xs px-3 py-1.5 rounded-full transition \${selectedOptions.includes(opt) ? 'bg-secondary text-white border-secondary' : 'bg-slate-800/50 text-gray-300 border border-slate-700 hover:border-slate-500'}\`}
                >
                  + {opt}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-700/50 pt-4">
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
  );
}
`);

writeCode('src/pages/OwnerDashboard.jsx', `
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function OwnerDashboard() {
  const [orders, setOrders] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'owner') {
      navigate('/login');
    }
    fetchOrders();
    const interval = setInterval(fetchOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchOrders = () => {
    api.get('/orders').then(res => setOrders(res.data));
  };

  const updateStatus = async (id, status) => {
    await api.put(\`/orders/\${id}\`, { status });
    fetchOrders();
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
                <span className="text-gray-400">Order by {order.customerName}</span>
                <span className={\`text-xs px-3 py-1 rounded-full font-bold uppercase tracking-widest \${order.status === 'Completed' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-500'}\`}>
                  {order.status}
                </span>
              </div>
              <p className="text-sm text-gray-500 mb-4">{new Date(order.createdAt).toLocaleString()}</p>
              
              <div className="flex flex-wrap gap-4">
                {order.items.map((item, idx) => (
                  <div key={idx} className="bg-slate-800/80 px-4 py-2 rounded-lg border border-slate-700">
                    <span className="font-bold text-gray-200">{item.quantity}x</span> {item.name}
                    {item.selectedOptions?.length > 0 && <span className="text-xs ml-2 text-secondary">({item.selectedOptions.join(', ')})</span>}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex flex-col items-end gap-4 min-w-[200px]">
              <div className="text-2xl font-bold text-green-400">$\{(order.totalAmount).toFixed(2)}</div>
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
    </div>
  );
}
`);
