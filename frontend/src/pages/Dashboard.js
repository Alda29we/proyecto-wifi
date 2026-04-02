import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, AreaChart, Area, BarChart, Bar, LineChart, Line, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Shield, Wifi, AlertTriangle, Cpu, TrendingUp, Radio } from 'lucide-react';
import { toast } from 'sonner';
import Sidebar from '../components/Layout/Sidebar';
import TopBar from '../components/Layout/TopBar';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [trafficData, setTrafficData] = useState(null);
  const [networks, setNetworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState('pro');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, trafficRes, networksRes] = await Promise.all([
        axios.get(`${API}/analysis/dashboard-stats`, { withCredentials: true }),
        axios.get(`${API}/analysis/traffic-data`, { withCredentials: true }),
        axios.get(`${API}/networks`, { withCredentials: true })
      ]);
      setStats(statsRes.data);
      setTrafficData(trafficRes.data);
      setNetworks(networksRes.data);
      
      if (statsRes.data.vulnerabilities.critical > 0) {
        toast.error(`${statsRes.data.vulnerabilities.critical} Critical vulnerabilities detected!`);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen" style={{backgroundColor: '#0A0F1C'}}>
        <Sidebar />
        <div className="ml-64 flex-1">
          <TopBar />
          <div className="p-6" style={{marginTop: '60px'}}>
            <div className="text-[#00D4FF]" data-testid="dashboard-loading">Loading...</div>
          </div>
        </div>
      </div>
    );
  }

  const vulnData = [
    { name: 'Critical', value: stats?.vulnerabilities.critical || 0, color: '#FF4D4D' },
    { name: 'High', value: stats?.vulnerabilities.high || 0, color: '#FFA500' },
    { name: 'Medium', value: stats?.vulnerabilities.medium || 0, color: '#FFC107' },
    { name: 'Low', value: stats?.vulnerabilities.low || 0, color: '#2ECC71' },
  ];

  const channelData = networks.reduce((acc, net) => {
    const channel = net.channel;
    const existing = acc.find(item => item.channel === channel);
    if (existing) {
      existing.count += 1;
    } else {
      acc.push({ channel: channel, count: 1 });
    }
    return acc;
  }, []).sort((a, b) => a.channel - b.channel);

  const signalData = networks.map(net => ({
    name: net.ssid.substring(0, 10),
    signal: Math.abs(net.signal_strength),
    risk: net.risk_level
  }));

  const getScoreColor = (score) => {
    if (score >= 80) return '#2ECC71';
    if (score >= 60) return '#FFC107';
    if (score >= 40) return '#FFA500';
    return '#FF4D4D';
  };

  const scoreColor = getScoreColor(stats?.security_score || 0);

  return (
    <div className="flex min-h-screen" style={{backgroundColor: '#0A0F1C'}} data-testid="dashboard-page">
      <Sidebar />
      <div className="ml-64 flex-1">
        <TopBar />
        <div className="p-6" style={{marginTop: '60px'}}>
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-4xl font-bold" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}} data-testid="dashboard-heading">Dashboard</h1>
            <button
              onClick={() => setMode(mode === 'pro' ? 'beginner' : 'pro')}
              data-testid="mode-toggle"
              className="px-4 py-2 text-xs font-bold uppercase tracking-widest border transition-colors"
              style={{
                color: mode === 'pro' ? '#00D4FF' : '#7B61FF',
                borderColor: mode === 'pro' ? '#00D4FF' : '#7B61FF',
                backgroundColor: 'transparent',
              }}
              onMouseEnter={(e) => (e.target.style.backgroundColor = mode === 'pro' ? 'rgba(0, 212, 255, 0.1)' : 'rgba(123, 97, 255, 0.1)')}
              onMouseLeave={(e) => (e.target.style.backgroundColor = 'transparent')}
            >
              {mode === 'pro' ? '⚡ Pro Mode' : '🎓 Beginner Mode'}
            </button>
          </div>
        
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-4 border p-6" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}} data-testid="security-score-card">
            <h3 className="text-lg font-medium mb-4" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}}>Security Score</h3>
            <div className="flex items-center justify-center">
              <svg width="200" height="200" viewBox="0 0 200 200">
                <circle cx="100" cy="100" r="80" fill="none" stroke="#1C263A" strokeWidth="20" />
                <circle
                  cx="100"
                  cy="100"
                  r="80"
                  fill="none"
                  stroke={scoreColor}
                  strokeWidth="20"
                  strokeDasharray={`${(stats?.security_score || 0) * 5.027} 502.7`}
                  strokeLinecap="round"
                  transform="rotate(-90 100 100)"
                  style={{filter: `drop-shadow(0 0 8px ${scoreColor})`}}
                />
                <text x="100" y="100" textAnchor="middle" dy="10" fontSize="48" fontWeight="black" fill={scoreColor} fontFamily="JetBrains Mono">
                  {stats?.security_score || 0}
                </text>
                <text x="100" y="130" textAnchor="middle" fontSize="14" fill="#9CA3AF" fontFamily="Inter">
                  / 100
                </text>
              </svg>
            </div>
            <div className="text-center mt-4">
              <p className="text-sm uppercase tracking-wider" style={{color: '#9CA3AF', fontFamily: 'Inter'}}>Network Status</p>
              <p className="text-xl font-bold mt-1" style={{color: scoreColor, fontFamily: 'JetBrains Mono', textTransform: 'uppercase'}} data-testid="network-status">
                {stats?.network_status || 'Unknown'}
              </p>
            </div>
          </div>

          <div className="col-span-8 grid grid-cols-3 gap-6">
            <div className="border p-5 transition-all duration-200 hover:border-[#7B61FF]/50" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}} data-testid="networks-detected-card">
              <div className="flex items-center gap-3 mb-3">
                <Wifi size={24} style={{color: '#00D4FF'}} />
                <h3 className="text-sm font-medium" style={{fontFamily: 'Inter', color: '#9CA3AF'}}>Networks Detected</h3>
              </div>
              <p className="text-4xl font-black" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}} data-testid="networks-count">{stats?.networks_detected || 0}</p>
            </div>

            <div className="border p-5 transition-all duration-200 hover:border-[#7B61FF]/50" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}} data-testid="devices-active-card">
              <div className="flex items-center gap-3 mb-3">
                <Cpu size={24} style={{color: '#7B61FF'}} />
                <h3 className="text-sm font-medium" style={{fontFamily: 'Inter', color: '#9CA3AF'}}>Active Devices</h3>
              </div>
              <p className="text-4xl font-black" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}} data-testid="devices-count">{stats?.devices_active || 0}</p>
            </div>

            <div className="border p-5 transition-all duration-200 hover:border-[#7B61FF]/50" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}} data-testid="vulnerabilities-card">
              <div className="flex items-center gap-3 mb-3">
                <AlertTriangle size={24} style={{color: '#FF4D4D'}} />
                <h3 className="text-sm font-medium" style={{fontFamily: 'Inter', color: '#9CA3AF'}}>Vulnerabilities</h3>
              </div>
              <p className="text-4xl font-black" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}} data-testid="vulnerabilities-total">
                {(stats?.vulnerabilities.critical || 0) + (stats?.vulnerabilities.high || 0) + (stats?.vulnerabilities.medium || 0) + (stats?.vulnerabilities.low || 0)}
              </p>
            </div>

            <div className="col-span-3 border p-5" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}} data-testid="vulnerability-breakdown">
              <h3 className="text-lg font-medium mb-4" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}}>Vulnerability Breakdown</h3>
              <div className="grid grid-cols-4 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-black" style={{fontFamily: 'JetBrains Mono', color: '#FF4D4D'}} data-testid="critical-count">{stats?.vulnerabilities.critical || 0}</p>
                  <p className="text-xs uppercase mt-1" style={{color: '#FF4D4D', fontFamily: 'Inter'}}>Critical</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-black" style={{fontFamily: 'JetBrains Mono', color: '#FFA500'}} data-testid="high-count">{stats?.vulnerabilities.high || 0}</p>
                  <p className="text-xs uppercase mt-1" style={{color: '#FFA500', fontFamily: 'Inter'}}>High</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-black" style={{fontFamily: 'JetBrains Mono', color: '#FFC107'}} data-testid="medium-count">{stats?.vulnerabilities.medium || 0}</p>
                  <p className="text-xs uppercase mt-1" style={{color: '#FFC107', fontFamily: 'Inter'}}>Medium</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-black" style={{fontFamily: 'JetBrains Mono', color: '#2ECC71'}} data-testid="low-count">{stats?.vulnerabilities.low || 0}</p>
                  <p className="text-xs uppercase mt-1" style={{color: '#2ECC71', fontFamily: 'Inter'}}>Low</p>
                </div>
              </div>
            </div>
          </div>

          <div className="col-span-6 border p-5" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}} data-testid="severity-distribution-chart">
            <h3 className="text-lg font-medium mb-4" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}}>Severity Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={vulnData} dataKey="value" cx="50%" cy="50%" outerRadius={100} label>
                  {vulnData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{backgroundColor: '#131A2A', border: '1px solid #1C263A', color: '#FFFFFF'}} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="col-span-6 border p-5" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}} data-testid="protocol-distribution-chart">
            <h3 className="text-lg font-medium mb-4" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}}>Protocol Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={trafficData?.protocols || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1C263A" />
                <XAxis dataKey="name" stroke="#9CA3AF" style={{fontFamily: 'Inter', fontSize: '12px'}} />
                <YAxis stroke="#9CA3AF" style={{fontFamily: 'Inter', fontSize: '12px'}} />
                <Tooltip contentStyle={{backgroundColor: '#131A2A', border: '1px solid #1C263A', color: '#FFFFFF'}} />
                <Bar dataKey="value" fill="#00D4FF" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="col-span-12 border p-5" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}} data-testid="traffic-timeline-chart">
            <h3 className="text-lg font-medium mb-4" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}}>Traffic Activity Timeline</h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={trafficData?.timeline || []}>
                <defs>
                  <linearGradient id="colorTraffic" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00D4FF" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#00D4FF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1C263A" />
                <XAxis dataKey="time" stroke="#9CA3AF" style={{fontFamily: 'Inter', fontSize: '12px'}} />
                <YAxis stroke="#9CA3AF" style={{fontFamily: 'Inter', fontSize: '12px'}} />
                <Tooltip contentStyle={{backgroundColor: '#131A2A', border: '1px solid #1C263A', color: '#FFFFFF'}} />
                <Area type="monotone" dataKey="packets" stroke="#00D4FF" fillOpacity={1} fill="url(#colorTraffic)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {mode === 'pro' && (
            <>
              <div className="col-span-6 border p-5" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}} data-testid="signal-strength-chart">
                <h3 className="text-lg font-medium mb-4" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}}>Signal Strength Overview</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={signalData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1C263A" />
                    <XAxis dataKey="name" stroke="#9CA3AF" style={{fontFamily: 'Inter', fontSize: '10px'}} angle={-45} textAnchor="end" height={80} />
                    <YAxis stroke="#9CA3AF" style={{fontFamily: 'Inter', fontSize: '12px'}} label={{ value: 'dBm', angle: -90, position: 'insideLeft', style: {fill: '#9CA3AF'} }} />
                    <Tooltip contentStyle={{backgroundColor: '#131A2A', border: '1px solid #1C263A', color: '#FFFFFF'}} />
                    <Bar dataKey="signal" fill="#00D4FF" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="col-span-6 border p-5" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}} data-testid="channel-usage-chart">
                <h3 className="text-lg font-medium mb-4" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}}>Channel Usage Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={channelData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1C263A" />
                    <XAxis dataKey="channel" stroke="#9CA3AF" style={{fontFamily: 'Inter', fontSize: '12px'}} label={{ value: 'Channel', position: 'insideBottom', offset: -5, style: {fill: '#9CA3AF'} }} />
                    <YAxis stroke="#9CA3AF" style={{fontFamily: 'Inter', fontSize: '12px'}} label={{ value: 'Networks', angle: -90, position: 'insideLeft', style: {fill: '#9CA3AF'} }} />
                    <Tooltip contentStyle={{backgroundColor: '#131A2A', border: '1px solid #1C263A', color: '#FFFFFF'}} />
                    <Bar dataKey="count" fill="#7B61FF" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
