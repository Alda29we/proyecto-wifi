import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, RefreshCw, Wifi } from 'lucide-react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'sonner';
import Sidebar from '../components/Layout/Sidebar';
import TopBar from '../components/Layout/TopBar';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Networks = () => {
  const [networks, setNetworks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchNetworks();
  }, []);

  const fetchNetworks = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${API}/networks`, { withCredentials: true });
      setNetworks(data);
    } catch (error) {
      console.error('Error fetching networks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleScan = async () => {
    setScanning(true);
    toast.info('Starting network scan...');
    try {
      const response = await axios.post(`${API}/networks/scan`, {}, { withCredentials: true });
      toast.success(`Scan complete! Found ${response.data.networks_found} networks and ${response.data.vulnerabilities_found} vulnerabilities`);
      await fetchNetworks();
    } catch (error) {
      console.error('Error scanning networks:', error);
      toast.error('Network scan failed');
    } finally {
      setScanning(false);
    }
  };

  const filteredNetworks = networks.filter(n => 
    n.ssid.toLowerCase().includes(searchTerm.toLowerCase()) || 
    n.bssid.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRiskColor = (risk) => {
    switch(risk) {
      case 'critical': return '#FF4D4D';
      case 'high': return '#FFA500';
      case 'medium': return '#FFC107';
      case 'safe':
      case 'low': return '#2ECC71';
      default: return '#9CA3AF';
    }
  };

  const channelOverlapData = filteredNetworks.reduce((acc, net) => {
    const channel = net.channel;
    const existing = acc.find(item => item.channel === channel);
    if (existing) {
      existing.count += 1;
      existing.networks.push(net.ssid);
    } else {
      acc.push({ channel: channel, count: 1, networks: [net.ssid] });
    }
    return acc;
  }, []).sort((a, b) => a.channel - b.channel);

  const signalDistribution = [
    { range: 'Excellent (>-50dBm)', count: filteredNetworks.filter(n => n.signal_strength > -50).length, color: '#2ECC71' },
    { range: 'Good (-50 to -60)', count: filteredNetworks.filter(n => n.signal_strength <= -50 && n.signal_strength > -60).length, color: '#00D4FF' },
    { range: 'Fair (-60 to -70)', count: filteredNetworks.filter(n => n.signal_strength <= -60 && n.signal_strength > -70).length, color: '#FFC107' },
    { range: 'Poor (<-70dBm)', count: filteredNetworks.filter(n => n.signal_strength <= -70).length, color: '#FF4D4D' },
  ];

  return (
    <div className="flex min-h-screen" style={{backgroundColor: '#0A0F1C'}} data-testid="networks-page">
      <Sidebar />
      <div className="ml-64 flex-1">
        <TopBar />
        <div className="p-6" style={{marginTop: '60px'}}>
          <div className="flex items-center justify-between mb-6">
          <h1 className="text-4xl font-bold" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}} data-testid="networks-heading">Networks Recon</h1>
          <button
            onClick={handleScan}
            disabled={scanning}
            data-testid="scan-networks-button"
            className="flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-widest border transition-colors"
            style={{
              color: scanning ? '#6B7280' : '#00D4FF',
              borderColor: scanning ? '#1C263A' : '#00D4FF',
              backgroundColor: 'transparent',
            }}
            onMouseEnter={(e) => !scanning && (e.target.style.backgroundColor = 'rgba(0, 212, 255, 0.1)')}
            onMouseLeave={(e) => (e.target.style.backgroundColor = 'transparent')}
          >
            <RefreshCw size={16} className={scanning ? 'animate-spin' : ''} />
            {scanning ? 'Scanning...' : 'Scan Networks'}
          </button>
        </div>

        <div className="mb-6">
          <div className="relative">
            <Search size={20} style={{color: '#9CA3AF', position: 'absolute', left: '12px', top: '12px'}} />
            <input
              type="text"
              placeholder="Search by SSID or BSSID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              data-testid="networks-search-input"
              className="w-full pl-10 pr-4 py-3 border focus:outline-none focus:border-[#00D4FF] transition-colors"
              style={{backgroundColor: '#131A2A', borderColor: '#1C263A', color: '#FFFFFF', fontFamily: 'Inter'}}
            />
          </div>
        </div>

        <div className="border" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}} data-testid="networks-table">
          <table className="w-full">
            <thead>
              <tr style={{borderBottom: '1px solid #1C263A'}}>
                <th className="text-left px-4 py-3 text-xs uppercase tracking-wider font-bold" style={{color: '#6B7280', fontFamily: 'Inter'}}>Status</th>
                <th className="text-left px-4 py-3 text-xs uppercase tracking-wider font-bold" style={{color: '#6B7280', fontFamily: 'Inter'}}>SSID</th>
                <th className="text-left px-4 py-3 text-xs uppercase tracking-wider font-bold" style={{color: '#6B7280', fontFamily: 'Inter'}}>BSSID</th>
                <th className="text-left px-4 py-3 text-xs uppercase tracking-wider font-bold" style={{color: '#6B7280', fontFamily: 'Inter'}}>Channel</th>
                <th className="text-left px-4 py-3 text-xs uppercase tracking-wider font-bold" style={{color: '#6B7280', fontFamily: 'Inter'}}>Signal</th>
                <th className="text-left px-4 py-3 text-xs uppercase tracking-wider font-bold" style={{color: '#6B7280', fontFamily: 'Inter'}}>Encryption</th>
                <th className="text-left px-4 py-3 text-xs uppercase tracking-wider font-bold" style={{color: '#6B7280', fontFamily: 'Inter'}}>Risk</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-8" style={{color: '#9CA3AF'}} data-testid="networks-loading">Loading networks...</td>
                </tr>
              ) : filteredNetworks.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-8" style={{color: '#9CA3AF'}} data-testid="networks-empty">No networks found. Click "Scan Networks" to start.</td>
                </tr>
              ) : (
                filteredNetworks.map((network, idx) => (
                  <tr key={idx} className="transition-colors hover:bg-white/5" style={{borderBottom: '1px solid rgba(28, 38, 58, 0.5)'}} data-testid={`network-row-${idx}`}>
                    <td className="px-4 py-3">
                      <div className="w-2 h-2 rounded-full" style={{backgroundColor: getRiskColor(network.risk_level)}} data-testid={`network-risk-indicator-${idx}`}></div>
                    </td>
                    <td className="px-4 py-3" style={{color: '#FFFFFF', fontFamily: 'Inter', fontSize: '14px'}} data-testid={`network-ssid-${idx}`}>{network.ssid}</td>
                    <td className="px-4 py-3" style={{color: '#9CA3AF', fontFamily: 'JetBrains Mono', fontSize: '12px'}} data-testid={`network-bssid-${idx}`}>{network.bssid}</td>
                    <td className="px-4 py-3" style={{color: '#9CA3AF', fontFamily: 'Inter', fontSize: '14px'}} data-testid={`network-channel-${idx}`}>{network.channel}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-2 bg-[#1C263A] rounded-full overflow-hidden">
                          <div 
                            className="h-full transition-all"
                            style={{
                              width: `${Math.min(100, Math.max(0, 100 + network.signal_strength))}%`,
                              backgroundColor: network.signal_strength > -50 ? '#2ECC71' : network.signal_strength > -70 ? '#FFC107' : '#FF4D4D'
                            }}
                          ></div>
                        </div>
                        <span style={{color: '#9CA3AF', fontFamily: 'Inter', fontSize: '12px'}} data-testid={`network-signal-${idx}`}>{network.signal_strength} dBm</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 text-xs font-bold border" style={{
                        color: network.encryption === 'Open' ? '#FF4D4D' : network.encryption === 'WEP' ? '#FFA500' : '#2ECC71',
                        borderColor: network.encryption === 'Open' ? 'rgba(255, 77, 77, 0.3)' : network.encryption === 'WEP' ? 'rgba(255, 165, 0, 0.3)' : 'rgba(46, 204, 113, 0.3)',
                        backgroundColor: network.encryption === 'Open' ? 'rgba(255, 77, 77, 0.1)' : network.encryption === 'WEP' ? 'rgba(255, 165, 0, 0.1)' : 'rgba(46, 204, 113, 0.1)'
                      }} data-testid={`network-encryption-${idx}`}>
                        {network.encryption}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 text-xs font-bold uppercase" style={{color: getRiskColor(network.risk_level)}} data-testid={`network-risk-${idx}`}>
                        {network.risk_level}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {filteredNetworks.length > 0 && (
          <div className="mt-6 grid grid-cols-2 gap-6">
            <div className="border p-5" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}} data-testid="channel-overlap-chart">
              <h3 className="text-lg font-medium mb-4" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}}>Channel Overlap Visualization</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={channelOverlapData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1C263A" />
                  <XAxis dataKey="channel" stroke="#9CA3AF" style={{fontFamily: 'Inter', fontSize: '12px'}} label={{ value: 'WiFi Channel', position: 'insideBottom', offset: -5, style: {fill: '#9CA3AF'} }} />
                  <YAxis stroke="#9CA3AF" style={{fontFamily: 'Inter', fontSize: '12px'}} label={{ value: 'Networks', angle: -90, position: 'insideLeft', style: {fill: '#9CA3AF'} }} />
                  <Tooltip 
                    contentStyle={{backgroundColor: '#131A2A', border: '1px solid #1C263A', color: '#FFFFFF'}}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div style={{backgroundColor: '#131A2A', border: '1px solid #1C263A', padding: '10px'}}>
                            <p style={{color: '#FFFFFF', fontFamily: 'Inter', marginBottom: '5px'}}>Channel {data.channel}</p>
                            <p style={{color: '#00D4FF', fontFamily: 'Inter'}}>Networks: {data.count}</p>
                            <p style={{color: '#9CA3AF', fontFamily: 'Inter', fontSize: '10px', marginTop: '5px'}}>{data.networks.join(', ')}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="count" fill="#FFA500" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="border p-5" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}} data-testid="signal-distribution-chart">
              <h3 className="text-lg font-medium mb-4" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}}>Signal Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie data={signalDistribution} dataKey="count" nameKey="range" cx="50%" cy="50%" outerRadius={100} label={(entry) => entry.count > 0 ? `${entry.range}: ${entry.count}` : ''}>
                    {signalDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{backgroundColor: '#131A2A', border: '1px solid #1C263A', color: '#FFFFFF'}} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  </div>
  );
};

export default Networks;
