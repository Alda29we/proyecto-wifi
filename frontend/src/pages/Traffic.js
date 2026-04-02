import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Sidebar from '../components/Layout/Sidebar';
import TopBar from '../components/Layout/TopBar';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Traffic = () => {
  const [trafficData, setTrafficData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrafficData();
  }, []);

  const fetchTrafficData = async () => {
    try {
      const { data } = await axios.get(`${API}/analysis/traffic-data`, { withCredentials: true });
      setTrafficData(data);
    } catch (error) {
      console.error('Error fetching traffic data:', error);
    } finally {
      setLoading(false);
    }
  };

  const PROTOCOL_COLORS = ['#00D4FF', '#7B61FF', '#2ECC71', '#FFA500', '#FF4D4D'];

  return (
    <div className="flex min-h-screen" style={{backgroundColor: '#0A0F1C'}} data-testid="traffic-page">
      <Sidebar />
      <div className="ml-64 flex-1">
        <TopBar />
        <div className="p-6" style={{marginTop: '60px'}}>
          <h1 className="text-4xl font-bold mb-6" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}} data-testid="traffic-heading">Traffic Analysis</h1>
          
          {loading ? (
            <div style={{color: '#9CA3AF'}} data-testid="traffic-loading">Loading traffic data...</div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="border p-5" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}} data-testid="protocol-distribution-card">
                <h3 className="text-lg font-medium mb-4" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}}>Protocol Distribution</h3>
                <ResponsiveContainer width="100%" height={350}>
                  <PieChart>
                    <Pie data={trafficData?.protocols || []} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={120} label={(entry) => entry.name}>
                      {(trafficData?.protocols || []).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PROTOCOL_COLORS[index % PROTOCOL_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{backgroundColor: '#131A2A', border: '1px solid #1C263A', color: '#FFFFFF'}} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="border p-5" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}} data-testid="packet-activity-card">
                <h3 className="text-lg font-medium mb-4" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}}>Packet Activity Timeline</h3>
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={trafficData?.timeline || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1C263A" />
                    <XAxis dataKey="time" stroke="#9CA3AF" style={{fontFamily: 'Inter', fontSize: '12px'}} />
                    <YAxis stroke="#9CA3AF" style={{fontFamily: 'Inter', fontSize: '12px'}} />
                    <Tooltip contentStyle={{backgroundColor: '#131A2A', border: '1px solid #1C263A', color: '#FFFFFF'}} />
                    <Line type="monotone" dataKey="packets" stroke="#00D4FF" strokeWidth={3} dot={{fill: '#00D4FF', r: 4}} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="col-span-1 lg:col-span-2 border p-5" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}} data-testid="protocol-breakdown">
                <h3 className="text-lg font-medium mb-4" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}}>Protocol Breakdown</h3>
                <div className="grid grid-cols-5 gap-4">
                  {(trafficData?.protocols || []).map((protocol, idx) => (
                    <div key={idx} className="text-center p-4 border transition-all duration-200 hover:border-[#7B61FF]/50" style={{backgroundColor: '#0A0F1C', borderColor: '#1C263A'}} data-testid={`protocol-stat-${idx}`}>
                      <div className="w-4 h-4 rounded-full mx-auto mb-2" style={{backgroundColor: PROTOCOL_COLORS[idx % PROTOCOL_COLORS.length]}}></div>
                      <p className="text-2xl font-black mb-1" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}}>{protocol.value}%</p>
                      <p className="text-xs uppercase" style={{color: '#9CA3AF', fontFamily: 'Inter'}}>{protocol.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Traffic;
