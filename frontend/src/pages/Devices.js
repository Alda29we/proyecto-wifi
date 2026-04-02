import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Laptop, Smartphone, Wifi, Server } from 'lucide-react';
import Sidebar from '../components/Layout/Sidebar';
import TopBar from '../components/Layout/TopBar';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Devices = () => {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    try {
      const { data } = await axios.get(`${API}/devices`, { withCredentials: true });
      setDevices(data);
    } catch (error) {
      console.error('Error fetching devices:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDeviceIcon = (type) => {
    switch(type) {
      case 'laptop': return Laptop;
      case 'mobile': return Smartphone;
      case 'iot': return Wifi;
      default: return Server;
    }
  };

  const getRiskColor = (risk) => {
    switch(risk) {
      case 'critical': return '#FF4D4D';
      case 'high': return '#FFA500';
      case 'medium': return '#FFC107';
      case 'low': return '#2ECC71';
      default: return '#9CA3AF';
    }
  };

  return (
    <div className="flex min-h-screen" style={{backgroundColor: '#0A0F1C'}} data-testid="devices-page">
      <Sidebar />
      <div className="ml-64 flex-1">
        <TopBar />
        <div className="p-6" style={{marginTop: '60px'}}>
          <h1 className="text-4xl font-bold mb-6" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}} data-testid="devices-heading">Device Analysis</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              <div style={{color: '#9CA3AF'}} data-testid="devices-loading">Loading devices...</div>
            ) : devices.length === 0 ? (
              <div style={{color: '#9CA3AF'}} data-testid="devices-empty">No devices detected</div>
            ) : (
              devices.map((device, idx) => {
                const Icon = getDeviceIcon(device.device_type);
                return (
                  <div key={idx} className="border p-5 transition-all duration-200 hover:border-[#7B61FF]/50" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}} data-testid={`device-card-${idx}`}>
                    <div className="flex items-start justify-between mb-4">
                      <div className="p-3 border" style={{backgroundColor: '#0A0F1C', borderColor: '#1C263A'}}>
                        <Icon size={24} style={{color: '#00D4FF'}} />
                      </div>
                      <span className="px-2 py-1 text-xs font-bold uppercase" style={{color: getRiskColor(device.risk_level), borderColor: getRiskColor(device.risk_level), border: '1px solid'}} data-testid={`device-risk-${idx}`}>
                        {device.risk_level}
                      </span>
                    </div>
                    <h3 className="text-lg font-medium mb-2" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}} data-testid={`device-hostname-${idx}`}>{device.hostname || 'Unknown Device'}</h3>
                    <div className="space-y-2">
                      <div>
                        <p className="text-xs uppercase tracking-wider" style={{color: '#6B7280', fontFamily: 'Inter'}}>MAC Address</p>
                        <p className="text-sm font-mono" style={{color: '#9CA3AF', fontFamily: 'JetBrains Mono'}} data-testid={`device-mac-${idx}`}>{device.mac_address}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wider" style={{color: '#6B7280', fontFamily: 'Inter'}}>IP Address</p>
                        <p className="text-sm font-mono" style={{color: '#9CA3AF', fontFamily: 'JetBrains Mono'}} data-testid={`device-ip-${idx}`}>{device.ip_address || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wider" style={{color: '#6B7280', fontFamily: 'Inter'}}>Device Type</p>
                        <p className="text-sm uppercase" style={{color: '#00D4FF', fontFamily: 'Inter'}} data-testid={`device-type-${idx}`}>{device.device_type}</p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Devices;
