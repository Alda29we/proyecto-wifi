import React, { useState, useEffect } from 'react';
import { Bell, WifiOff, Wifi, Activity, Shield } from 'lucide-react';
import { toast } from 'sonner';

const TopBar = () => {
  const [systemStatus, setSystemStatus] = useState({
    backend: 'online',
    database: 'online',
    scanner: 'ready'
  });
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/analysis/dashboard-stats`, {
          credentials: 'include'
        });
        if (response.ok) {
          setSystemStatus(prev => ({ ...prev, backend: 'online', database: 'online' }));
        }
      } catch (error) {
        setSystemStatus(prev => ({ ...prev, backend: 'offline' }));
      }
    };
    checkStatus();
    const interval = setInterval(checkStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status) => {
    return status === 'online' || status === 'ready' ? '#2ECC71' : '#FF4D4D';
  };

  const getStatusIcon = (service) => {
    if (service === 'backend') return <Activity size={16} />;
    if (service === 'database') return <Shield size={16} />;
    return <Wifi size={16} />;
  };

  return (
    <div className="fixed top-0 right-0 z-10 border-b" style={{left: '256px', backgroundColor: '#131A2A', borderColor: '#1C263A', height: '60px'}} data-testid="top-bar">
      <div className="flex items-center justify-between h-full px-6">
        <div className="flex items-center gap-6">
          <h2 className="text-lg font-medium" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}}>System Status</h2>
          <div className="flex items-center gap-4">
            {Object.entries(systemStatus).map(([service, status]) => (
              <div key={service} className="flex items-center gap-2" data-testid={`status-${service}`}>
                {getStatusIcon(service)}
                <span className="text-xs uppercase tracking-wider" style={{color: '#9CA3AF'}}>{service}</span>
                <div className="w-2 h-2 rounded-full" style={{backgroundColor: getStatusColor(status)}}></div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <button className="p-2 border transition-colors" style={{borderColor: '#1C263A', color: '#9CA3AF'}} data-testid="notifications-button"
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
              <Bell size={20} />
              {notifications.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold" style={{backgroundColor: '#FF4D4D', color: '#FFFFFF'}}>{notifications.length}</span>
              )}
            </button>
          </div>
          <div className="text-xs" style={{color: '#6B7280', fontFamily: 'JetBrains Mono'}} data-testid="current-time">
            {new Date().toLocaleTimeString('en-US', { hour12: false })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopBar;
