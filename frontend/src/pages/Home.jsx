import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import RecipeCard from '../components/RecipeCard';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const [recipes, setRecipes] = useState([]);
  const [cart, setCart] = useState([]);
  const [activeOrders, setActiveOrders] = useState([]);
  const user = JSON.parse(localStorage.getItem('user'));
  const navigate = useNavigate();

  const fetchActiveOrders = () => {
    if(!user) return;
    api.get('/orders').then(res => {
      const myOrders = res.data.filter(o => o.tableNumber === user.tableNumber && o.customerName === user.name && o.status !== 'Completed');
      setActiveOrders(myOrders);
    });
  };

  useEffect(() => {
    if (!user) navigate('/login');
    api.get('/recipes').then(res => {
      if (res.data.length === 0) {
        api.post('/recipes/seed').then(() => api.get('/recipes').then(r => setRecipes(r.data)));
      } else {
        setRecipes(res.data);
      }
    });
    fetchActiveOrders();
    const interval = setInterval(fetchActiveOrders, 5000);
    return () => clearInterval(interval);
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
        mobileNumber: user.mobileNumber,
        items: cart,
        totalAmount
      });
      alert('Order placed successfully!');
      setCart([]);
      fetchActiveOrders();
    } catch(err) {
      alert('Error placing order');
    }
  };

  const cancelOrder = async (id) => {
    if(confirm('Are you sure you want to cancel this order?')) {
      try {
        await api.delete(`/orders/${id}`);
        alert('Order cancelled successfully!');
        fetchActiveOrders();
      } catch(err) {
        alert(err.response?.data?.error || 'Error cancelling order');
      }
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="flex-grow">
        <div className="mb-6">
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">Delicious Menu</h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {recipes.map(recipe => (
            <RecipeCard key={recipe._id} recipe={recipe} onAdd={addToCart} />
          ))}
        </div>
      </div>

      <div className="w-full lg:w-96">
        {activeOrders.length > 0 && (
          <div className="glass p-6 rounded-2xl mb-8">
            <h2 className="text-2xl font-bold mb-4 flex items-center justify-between text-yellow-500">
              Active Orders
              <span className="bg-yellow-500/20 text-yellow-400 text-sm px-3 py-1 rounded-full">{activeOrders.length}</span>
            </h2>
            <div className="flex flex-col gap-4 max-h-[50vh] overflow-y-auto pr-2">
              {activeOrders.map(order => (
                <div key={order._id} className="bg-slate-800/80 p-4 rounded-xl border border-yellow-500/30">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-bold text-white">Status: <span className="text-yellow-400">{order.status}</span></p>
                      <p className="text-sm text-gray-400">{new Date(order.createdAt).toLocaleTimeString()}</p>
                    </div>
                    {order.status === 'Pending' && (
                      <button onClick={() => cancelOrder(order._id)} className="text-xs bg-red-600 hover:bg-red-500 text-white px-3 py-1.5 rounded-lg transition font-medium">
                        Cancel
                      </button>
                    )}
                  </div>
                  <div className="text-sm text-gray-300 mt-3 space-y-1">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>{item.quantity}x {item.name}</span>
                        <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-700/50 font-bold flex justify-between items-center text-lg">
                    <span>Total:</span>
                    <span className="text-green-400">₹{order.totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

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
                  {item.selectedOptions?.length > 0 && <p className="text-xs text-secondary mt-1">{item.selectedOptions.map(o => o.name).join(', ')}</p>}
                  <p className="text-sm text-green-400 mt-1">₹{(item.price * item.quantity).toFixed(2)}</p>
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
                <span className="font-bold text-white">₹{(cart.reduce((s,i) => s + (i.price * i.quantity), 0)).toFixed(2)}</span>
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
