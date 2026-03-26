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
                {user.role === 'owner' ? 'Owner' : `Table ${user.tableNumber} - ${user.name}`}
              </span>
              {user.role === 'owner' && <Link to="/owner" className="hover:text-primary transition">Dashboard</Link>}
              <button onClick={handleLogout} className="bg-red-500/20 text-red-400 hover:bg-red-500/40 px-4 py-2 rounded-full transition">
                Logout
              </button>
            </>
          ) : null}
        </div>
      </div>
    </nav>
  );
}
