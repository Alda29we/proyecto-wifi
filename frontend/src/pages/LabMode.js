import React, { useState, useEffect } from 'react';
import { Zap, AlertTriangle, Activity } from 'lucide-react';
import { toast } from 'sonner';
import Sidebar from '../components/Layout/Sidebar';
import TopBar from '../components/Layout/TopBar';

const LabMode = () => {
  const [labModeActive, setLabModeActive] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    if (labModeActive) {
      const interval = setInterval(() => {
        const eventTypes = [
          { type: 'scan', message: 'Network scan initiated', color: '#00D4FF' },
          { type: 'detection', message: 'New device detected', color: '#7B61FF' },
          { type: 'alert', message: 'Suspicious activity detected', color: '#FFA500' },
          { type: 'block', message: 'Malicious connection blocked', color: '#FF4D4D' },
        ];
        const randomEvent = eventTypes[Math.floor(Math.random() * eventTypes.length)];
        const newEvent = {
          ...randomEvent,
          timestamp: new Date().toLocaleTimeString(),
          id: Date.now()
        };
        setEvents(prev => [newEvent, ...prev].slice(0, 10));
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [labModeActive]);

  const handleToggle = () => {
    if (!labModeActive) {
      setShowWarning(true);
    } else {
      setLabModeActive(false);
      setEvents([]);
      toast.info('Lab Mode deactivated');
    }
  };

  const confirmActivation = () => {
    setLabModeActive(true);
    setShowWarning(false);
    toast.warning('Lab Mode activated - Simulated events running');
  };

  return (
    <div className="flex min-h-screen" style={{backgroundColor: '#0A0F1C'}} data-testid="lab-mode-page">
      <Sidebar />
      <div className="ml-64 flex-1">
        <TopBar />
        <div className="p-6" style={{marginTop: '60px'}}>
          <h1 className="text-4xl font-bold mb-6" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}} data-testid="lab-mode-heading">Lab Mode Simulation</h1>
          
          <div className="border p-8" style={{backgroundColor: '#131A2A', borderColor: labModeActive ? '#FFA500' : '#1C263A'}} data-testid="lab-mode-control">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold mb-2" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}}>Simulation Mode</h2>
                <p style={{color: '#9CA3AF', fontFamily: 'Inter'}}>Enable controlled network behavior simulation for testing</p>
              </div>
              <button
                onClick={handleToggle}
                data-testid="lab-mode-toggle"
                className="px-8 py-4 text-sm font-bold uppercase tracking-widest border transition-all"
                style={{
                  color: labModeActive ? '#FFA500' : '#00D4FF',
                  borderColor: labModeActive ? '#FFA500' : '#00D4FF',
                  backgroundColor: labModeActive ? 'rgba(255, 165, 0, 0.1)' : 'transparent',
                }}
              >
                <Zap size={20} className="inline mr-2" />
                {labModeActive ? 'DEACTIVATE' : 'ACTIVATE'}
              </button>
            </div>
            
            {labModeActive && (
              <div className="mt-6 p-4 border" style={{backgroundColor: 'rgba(255, 165, 0, 0.1)', borderColor: '#FFA500'}} data-testid="lab-mode-active-indicator">
                <p style={{color: '#FFA500', fontFamily: 'Inter', fontSize: '14px'}}>⚡ Lab Mode is ACTIVE - Simulated network events are running</p>
              </div>
            )}
          </div>

          {labModeActive && (
            <div className="mt-6 grid grid-cols-1 gap-6">
              <div className="border p-5" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}} data-testid="event-timeline">
                <h3 className="text-lg font-medium mb-4" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}}>Event Timeline</h3>
                <div className="space-y-2">
                  {events.length === 0 ? (
                    <p style={{color: '#9CA3AF', fontFamily: 'Inter'}}>Waiting for events...</p>
                  ) : (
                    events.map((event) => (
                      <div key={event.id} className="flex items-center gap-3 p-3 border transition-all" style={{backgroundColor: '#0A0F1C', borderColor: '#1C263A'}} data-testid="event-item">
                        <Activity size={16} style={{color: event.color}} />
                        <span className="flex-1" style={{color: '#FFFFFF', fontFamily: 'Inter', fontSize: '14px'}}>{event.message}</span>
                        <span className="text-xs" style={{color: '#6B7280', fontFamily: 'JetBrains Mono'}}>{event.timestamp}</span>
                        <div className="w-2 h-2 rounded-full animate-pulse" style={{backgroundColor: event.color}}></div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {showWarning && (
            <div className="fixed inset-0 flex items-center justify-center" style={{backgroundColor: 'rgba(10, 15, 28, 0.9)', zIndex: 50}} data-testid="lab-mode-warning-modal">
              <div className="max-w-md border p-8" style={{backgroundColor: '#0A0F1C', borderColor: '#FF4D4D'}}>
                <div className="flex items-center gap-3 mb-4">
                  <AlertTriangle size={32} style={{color: '#FF4D4D'}} />
                  <h3 className="text-2xl font-bold" style={{fontFamily: 'JetBrains Mono', color: '#FF4D4D'}}>Warning</h3>
                </div>
                <p className="mb-6" style={{color: '#9CA3AF', fontFamily: 'Inter', lineHeight: '1.6'}}>
                  Activating Lab Mode will enable network simulation and may generate synthetic security events. 
                  This feature is intended for testing and educational purposes only.
                </p>
                <div className="flex gap-4">
                  <button
                    onClick={confirmActivation}
                    data-testid="confirm-lab-mode-button"
                    className="flex-1 py-3 text-xs font-bold uppercase tracking-widest border transition-colors"
                    style={{
                      color: '#FF4D4D',
                      borderColor: '#FF4D4D',
                      backgroundColor: 'transparent',
                    }}
                    onMouseEnter={(e) => (e.target.style.backgroundColor = 'rgba(255, 77, 77, 0.1)')}
                    onMouseLeave={(e) => (e.target.style.backgroundColor = 'transparent')}
                  >
                    Activate Anyway
                  </button>
                  <button
                    onClick={() => setShowWarning(false)}
                    data-testid="cancel-lab-mode-button"
                    className="flex-1 py-3 text-xs font-bold uppercase tracking-widest border transition-colors"
                    style={{
                      color: '#9CA3AF',
                      borderColor: '#1C263A',
                      backgroundColor: 'transparent',
                    }}
                    onMouseEnter={(e) => (e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.05)')}
                    onMouseLeave={(e) => (e.target.style.backgroundColor = 'transparent')}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LabMode;
