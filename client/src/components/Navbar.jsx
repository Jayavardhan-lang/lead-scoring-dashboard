import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, Bell, Search } from 'lucide-react';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/leads': 'Lead Management',
  '/leads/add': 'Add New Lead',
  '/agents': 'Agent Management',
  '/followups': 'Follow-ups',
  '/reports': 'Reports & Analytics',
  '/settings': 'Settings',
};

const Navbar = ({ onMenuClick }) => {
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'Dashboard';

  return (
    <header className="h-16 bg-dark-900/80 backdrop-blur-md border-b border-dark-700/50 flex items-center px-6 gap-4 sticky top-0 z-30">
      <button
        onClick={onMenuClick}
        className="lg:hidden text-dark-400 hover:text-white transition-colors"
      >
        <Menu className="w-5 h-5" />
      </button>

      <div className="flex-1">
        <h2 className="text-white font-semibold text-lg">{title}</h2>
      </div>

      <div className="flex items-center gap-2">
        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
        <span className="text-dark-400 text-xs hidden sm:block">System Online</span>
      </div>
    </header>
  );
};

export default Navbar;
