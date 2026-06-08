// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\client\src\components\layout\Navbar.jsx
import React, { useContext, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Menu, LogOut, User as UserIcon } from 'lucide-react';

const Navbar = ({ toggleSidebar }) => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="flex items-center justify-between px-6 py-4 bg-white border-b-4 border-primary">
      <div className="flex items-center">
        <button onClick={toggleSidebar} className="text-gray-500 focus:outline-none lg:hidden">
          <Menu size={24} />
        </button>
      </div>

      <div className="flex items-center">
        <div className="relative">
          <button 
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center text-sm font-medium text-gray-700 focus:outline-none transition-colors duration-200 hover:text-primary"
          >
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mr-2">
              <span className="font-bold">{user?.name?.charAt(0).toUpperCase()}</span>
            </div>
            <span className="hidden md:block">{user?.name}</span>
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 w-48 mt-2 origin-top-right bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50">
              <div className="py-1">
                <div className="block px-4 py-2 text-sm text-gray-700 border-b">
                  <p className="font-semibold">{user?.name}</p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                  <p className="text-xs text-blue-500 capitalize mt-1 border inline-block px-1 rounded">{user?.role.replace('_', ' ')}</p>
                </div>
                
                <button 
                  onClick={() => { setDropdownOpen(false); navigate('/settings'); }}
                  className="flex w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  <UserIcon size={16} className="mr-2" />
                  Profile Settings
                </button>
                <button 
                  onClick={handleLogout}
                  className="flex w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <LogOut size={16} className="mr-2" />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
