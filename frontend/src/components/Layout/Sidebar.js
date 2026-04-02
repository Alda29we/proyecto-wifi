import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Shield, Wifi, Activity, Radio, Cpu, Zap, FileText, LogOut, Map, Clock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Sidebar = () => {
  const location = useLocation();
  const { logout, user } = useAuth();

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: Shield },
    { path: '/networks', label: 'Networks', icon: Wifi },
    { path: '/network-map', label: 'Network Map', icon: Map },
    { path: '/analysis', label: 'Analysis', icon: Activity },
    { path: '/traffic', label: 'Traffic', icon: Radio },
    { path: '/devices', label: 'Devices', icon: Cpu },
    { path: '/timeline', label: 'Timeline', icon: Clock },
    { path: '/lab', label: 'Lab Mode', icon: Zap, adminOnly: true },
    { path: '/reports', label: 'Reports', icon: FileText },
  ];

  const filteredItems = menuItems.filter(item => !item.adminOnly || user?.role === 'admin');

  return (
    <div className="w-64 fixed h-screen border-r" style={{borderColor: '#1C263A', backgroundColor: '#0A0F1C'}} data-testid="sidebar">
      <div className="p-6 border-b" style={{borderColor: '#1C263A'}}>
        <h1 className="text-2xl font-bold tracking-tight" style={{fontFamily: 'JetBrains Mono', color: '#00D4FF'}} data-testid="app-title">WiFi Audit Lab</h1>
        <p className="text-xs mt-1" style={{color: '#9CA3AF'}}>v1.0.0</p>
      </div>
      <nav className="p-4" data-testid="sidebar-nav">
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              data-testid={`nav-link-${item.label.toLowerCase().replace(' ', '-')}`}
              className="flex items-center gap-3 px-4 py-3 mb-2 transition-colors duration-200"
              style={{
                color: isActive ? '#00D4FF' : '#9CA3AF',
                backgroundColor: isActive ? 'rgba(0, 212, 255, 0.1)' : 'transparent',
                borderLeft: isActive ? '3px solid #00D4FF' : '3px solid transparent',
              }}
            >
              <Icon size={18} />
              <span className="text-sm font-medium" style={{fontFamily: 'Inter'}}>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="absolute bottom-0 w-full p-4 border-t" style={{borderColor: '#1C263A'}}>
        <div className="mb-3 px-2">
          <p className="text-xs" style={{color: '#6B7280'}} data-testid="user-email">{user?.email}</p>
          <p className="text-xs uppercase mt-1" style={{color: '#7B61FF'}} data-testid="user-role">{user?.role}</p>
        </div>
        <button
          onClick={logout}
          data-testid="logout-button"
          className="flex items-center gap-2 w-full px-4 py-2 text-sm font-bold uppercase tracking-widest transition-colors border"
          style={{
            color: '#FF4D4D',
            borderColor: '#FF4D4D',
            backgroundColor: 'transparent',
          }}
          onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255, 77, 77, 0.1)'}
          onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
