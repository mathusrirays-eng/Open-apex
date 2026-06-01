import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FiHome, FiUsers, FiFileText, FiActivity, FiBarChart2,
  FiBook, FiInfo, FiUser, FiSettings, FiLogOut, FiMenu,
  FiX, FiPlus, FiFolder, FiCpu, FiSearch
} from 'react-icons/fi';
import { GiTooth } from 'react-icons/gi';

const navItems = [
  { path: '/dashboard', icon: FiHome, label: 'Dashboard' },
  { path: '/patients/new', icon: FiPlus, label: 'New Patient' },
  { path: '/patients', icon: FiUsers, label: 'Patient Records' },
  { path: '/assessment', icon: FiActivity, label: 'Open Apex Assessment' },
  { path: '/decision-tree', icon: FiCpu, label: 'Decision Tree Analysis' },
  { path: '/ai-recommendation', icon: FiSearch, label: 'AI Recommendation' },
  { path: '/cases', icon: FiFolder, label: 'Case History' },
  { path: '/reports', icon: FiFileText, label: 'Reports' },
  { path: '/research', icon: FiBook, label: 'Research' },
  { path: '/about', icon: FiInfo, label: 'About Project' },
];

const adminItems = [
  { path: '/admin', icon: FiSettings, label: 'Admin Dashboard' },
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  const NavLink = ({ item }) => (
    <Link
      to={item.path}
      onClick={() => setIsOpen(false)}
      className={isActive(item.path) ? 'nav-link-active' : 'nav-link'}
    >
      <item.icon className="w-4 h-4 flex-shrink-0" />
      <span>{item.label}</span>
    </Link>
  );

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-gray-100">
        <div className="w-9 h-9 rounded-xl gradient-medical flex items-center justify-center shadow-sm">
          <GiTooth className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="font-bold text-gray-900 text-sm font-heading leading-tight">OpenApex AI</p>
          <p className="text-xs text-gray-400">Clinical Decision Support</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto scrollbar-thin py-3 px-3 space-y-0.5">
        {navItems.map(item => <NavLink key={item.path} item={item} />)}

        {user?.role === 'admin' && (
          <>
            <div className="pt-3 pb-1 px-1">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Admin</p>
            </div>
            {adminItems.map(item => <NavLink key={item.path} item={item} />)}
          </>
        )}
      </nav>

      {/* User Section */}
      <div className="border-t border-gray-100 p-3">
        <Link
          to="/profile"
          onClick={() => setIsOpen(false)}
          className={isActive('/profile') ? 'nav-link-active' : 'nav-link'}
        >
          <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
            <FiUser className="w-3 h-3 text-primary-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-800 truncate">{user?.name}</p>
            <p className="text-xs text-gray-400 truncate">{user?.email}</p>
          </div>
        </Link>
        <button
          onClick={handleLogout}
          className="nav-link w-full text-red-500 hover:text-red-700 hover:bg-red-50 mt-1"
        >
          <FiLogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-xl bg-white shadow-card border border-gray-200"
      >
        {isOpen ? <FiX className="w-5 h-5 text-gray-700" /> : <FiMenu className="w-5 h-5 text-gray-700" />}
      </button>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-40 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-white border-r border-gray-100 fixed inset-y-0 left-0 z-30 shadow-sm">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      <aside className={`lg:hidden fixed inset-y-0 left-0 z-50 w-72 bg-white shadow-2xl transform transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <SidebarContent />
      </aside>
    </>
  );
}
