import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Clock, Wifi, Shield, AlertTriangle, Activity } from 'lucide-react';
import Sidebar from '../components/Layout/Sidebar';
import TopBar from '../components/Layout/TopBar';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Timeline = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTimeline();
  }, []);

  const fetchTimeline = async () => {
    try {
      const [networksRes, vulnsRes] = await Promise.all([
        axios.get(`${API}/networks`, { withCredentials: true }),
        axios.get(`${API}/vulnerabilities`, { withCredentials: true })
      ]);

      const networkEvents = networksRes.data.map(net => ({
        type: 'network',
        title: `Network discovered: ${net.ssid}`,
        description: `${net.encryption} encryption, Channel ${net.channel}, Signal: ${net.signal_strength} dBm`,
        timestamp: new Date(net.detected_at),
        icon: Wifi,
        color: net.risk_level === 'critical' ? '#FF4D4D' : net.risk_level === 'high' ? '#FFA500' : '#00D4FF'
      }));

      const vulnEvents = vulnsRes.data.map(vuln => ({
        type: 'vulnerability',
        title: `Vulnerability detected: ${vuln.title}`,
        description: `Severity: ${vuln.severity.toUpperCase()}, CVSS: ${vuln.cvss_score}`,
        timestamp: new Date(vuln.detected_at),
        icon: AlertTriangle,
        color: vuln.severity === 'critical' ? '#FF4D4D' : vuln.severity === 'high' ? '#FFA500' : '#FFC107'
      }));

      const allEvents = [...networkEvents, ...vulnEvents].sort((a, b) => b.timestamp - a.timestamp);
      setEvents(allEvents);
    } catch (error) {
      console.error('Error fetching timeline:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen" style={{backgroundColor: '#0A0F1C'}} data-testid="timeline-page">
      <Sidebar />
      <div className="ml-64 flex-1">
        <TopBar />
        <div className="p-6" style={{marginTop: '60px'}}>
          <h1 className="text-4xl font-bold mb-6" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}} data-testid="timeline-heading">
            <Clock className="inline mr-3" size={36} />
            Network Activity Timeline
          </h1>
          
          {loading ? (
            <div style={{color: '#9CA3AF'}}>Loading timeline...</div>
          ) : events.length === 0 ? (
            <div className="border p-8 text-center" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}}>
              <Activity size={48} style={{color: '#9CA3AF', margin: '0 auto 16px'}} />
              <p style={{color: '#9CA3AF', fontFamily: 'Inter'}}>No activity yet. Start scanning networks to see events here.</p>
            </div>
          ) : (
            <div className="relative">
              <div className="absolute left-8 top-0 bottom-0 w-0.5" style={{backgroundColor: '#1C263A'}}></div>
              <div className="space-y-6">
                {events.map((event, idx) => {
                  const Icon = event.icon;
                  return (
                    <div key={idx} className="relative flex items-start gap-4 pl-16" data-testid={`timeline-event-${idx}`}>
                      <div className="absolute left-6 w-4 h-4 rounded-full border-2" style={{backgroundColor: event.color, borderColor: '#0A0F1C'}}></div>
                      <div className="flex-1 border p-4 transition-all duration-200 hover:border-[#7B61FF]/50" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}}>
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Icon size={20} style={{color: event.color}} />
                            <h3 className="text-lg font-medium" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}}>{event.title}</h3>
                          </div>
                          <span className="text-xs" style={{color: '#6B7280', fontFamily: 'JetBrains Mono'}}>
                            {event.timestamp.toLocaleString()}
                          </span>
                        </div>
                        <p style={{color: '#9CA3AF', fontFamily: 'Inter', fontSize: '14px'}}>{event.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Timeline;
