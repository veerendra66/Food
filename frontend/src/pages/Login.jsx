import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';

export default function Login() {
  const [isOwner, setIsOwner] = useState(false);
  const [formData, setFormData] = useState({ name: '', tableNumber: '', mobileNumber: '', password: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isOwner) {
        const res = await api.post('/users/owner-login', { name: formData.name, password: formData.password });
        localStorage.setItem('user', JSON.stringify(res.data.user));
        navigate('/owner');
      } else {
        const res = await api.post('/users/customer-login', { 
          name: formData.name, 
          tableNumber: parseInt(formData.tableNumber),
          mobileNumber: formData.mobileNumber
        });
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
            className={`flex-1 py-2 rounded-full font-medium transition ${!isOwner ? 'bg-primary text-white' : 'bg-transparent text-gray-400 border border-gray-600'}`}
            onClick={() => setIsOwner(false)}>
            Customer
          </button>
          <button 
            type="button"
            className={`flex-1 py-2 rounded-full font-medium transition ${isOwner ? 'bg-secondary text-white' : 'bg-transparent text-gray-400 border border-gray-600'}`}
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
            <>
              <input 
                type="number" 
                placeholder="Table Number" 
                required 
                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition"
                value={formData.tableNumber}
                onChange={e => setFormData({...formData, tableNumber: e.target.value})}
              />
              <input 
                type="tel" 
                placeholder="Mobile Number" 
                required 
                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition"
                value={formData.mobileNumber}
                onChange={e => setFormData({...formData, mobileNumber: e.target.value})}
              />
            </>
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
