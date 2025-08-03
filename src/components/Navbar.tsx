
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { logout as logoutUser } from '../services/api';
import toast from 'react-hot-toast';
import { Share2, UserCircle, LogOut, Coins } from 'lucide-react';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logoutUser();
      logout();
      toast.success('Logged out successfully');
      navigate('/login');
    } catch (error) {
      toast.error('Logout failed. Please try again.');
    }
  };

  return (
    <nav className="bg-gray-800/50 backdrop-blur-sm shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <Link to="/" className="flex items-center space-x-2 text-2xl font-bold text-cyan-400 hover:text-cyan-300 transition-colors">
            <Share2 size={28} />
            <span>Raxnet</span>
          </Link>
          <div className="flex items-center space-x-4">
            {isAuthenticated && user ? (
              <>
                <Link to="/dashboard" className="text-gray-300 hover:text-white transition-colors">Dashboard</Link>
                <Link to="/create-task" className="text-gray-300 hover:text-white transition-colors">Create Task</Link>
                <Link to="/my-tasks" className="text-gray-300 hover:text-white transition-colors">My Tasks</Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="text-yellow-400 hover:text-yellow-300 transition-colors font-semibold">Admin Panel</Link>
                )}
                <div className="flex items-center space-x-4 pl-4 border-l border-gray-600">
                    <div className="flex items-center bg-gray-700 px-3 py-1 rounded-full">
                        <Coins className="text-yellow-400 mr-2" size={18} />
                        <span className="font-bold text-white">{user.coins}</span>
                    </div>
                    <span className="text-gray-300 flex items-center"><UserCircle className="mr-1.5" size={20}/> {user.username}</span>
                    <button
                      onClick={handleLogout}
                      className="flex items-center bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
                    >
                      <LogOut size={18} className="mr-2"/> Logout
                    </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-300 hover:text-white transition-colors">Login</Link>
                <Link to="/register" className="bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-2 px-4 rounded-lg transition-colors">Register</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
