import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AlertTriangle, HelpCircle, X } from 'lucide-react';
import { toast } from 'sonner';
import Sidebar from '../components/Layout/Sidebar';
import TopBar from '../components/Layout/TopBar';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Analysis = () => {
  const [vulnerabilities, setVulnerabilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [explaining, setExplaining] = useState(null);

  useEffect(() => {
    fetchVulnerabilities();
  }, []);

  const fetchVulnerabilities = async () => {
    try {
      const { data } = await axios.get(`${API}/vulnerabilities`, { withCredentials: true });
      setVulnerabilities(data);
    } catch (error) {
      console.error('Error fetching vulnerabilities:', error);
      toast.error('Failed to load vulnerabilities');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity) => {
    switch(severity) {
      case 'critical': return '#FF4D4D';
      case 'high': return '#FFA500';
      case 'medium': return '#FFC107';
      case 'low': return '#2ECC71';
      default: return '#9CA3AF';
    }
  };

  const explainSimply = (vuln) => {
    const explanations = {
      'Open Network - No Encryption': "Think of this like leaving your front door wide open. Anyone walking by can see what you're doing inside your house. In this case, anyone nearby can see your internet activity.",
      'WEP Encryption Detected': "WEP is like using a lock from the 1990s - it's very easy for modern tools to break. Upgrade to a newer, stronger lock (WPA2 or WPA3).",
      'Default SSID Pattern': 'Using the default network name is like putting a sign on your house saying what brand of locks you use. It helps attackers know exactly which tools to use.'
    };
    return explanations[vuln.title] || `This vulnerability means: ${vuln.description}. Impact: It makes your network less secure. Solution: ${vuln.remediation}`;
  };

  return (
    <div className="flex min-h-screen" style={{backgroundColor: '#0A0F1C'}} data-testid="analysis-page">
      <Sidebar />
      <div className="ml-64 flex-1">
        <TopBar />
        <div className="p-6" style={{marginTop: '60px'}}>
          <h1 className="text-4xl font-bold mb-6" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}} data-testid="analysis-heading">Vulnerability Analysis</h1>
        
          {loading ? (
            <div style={{color: '#9CA3AF'}} data-testid="vulnerabilities-loading">Loading vulnerabilities...</div>
          ) : vulnerabilities.length === 0 ? (
            <div className="border p-8 text-center" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}} data-testid="vulnerabilities-empty">
              <AlertTriangle size={48} style={{color: '#2ECC71', margin: '0 auto 16px'}} />
              <p style={{color: '#9CA3AF', fontFamily: 'Inter'}}>No vulnerabilities detected. Your network is secure!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {vulnerabilities.map((vuln, idx) => (
                <div key={idx} className="border p-5 transition-all duration-200 hover:border-[#7B61FF]/50" style={{backgroundColor: '#131A2A', borderColor: '#1C263A', borderLeft: `4px solid ${getSeverityColor(vuln.severity)}`}} data-testid={`vulnerability-card-${idx}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="px-2 py-1 text-xs font-bold uppercase border" style={{
                          color: getSeverityColor(vuln.severity),
                          borderColor: `${getSeverityColor(vuln.severity)}30`,
                          backgroundColor: `${getSeverityColor(vuln.severity)}1A`
                        }} data-testid={`vulnerability-severity-${idx}`}>
                          {vuln.severity}
                        </span>
                        <span className="text-xs font-bold" style={{color: '#9CA3AF', fontFamily: 'Inter'}} data-testid={`vulnerability-cvss-${idx}`}>CVSS: {vuln.cvss_score}/10.0</span>
                      </div>
                      <h3 className="text-xl font-medium mb-2" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}} data-testid={`vulnerability-title-${idx}`}>{vuln.title}</h3>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs uppercase tracking-wider mb-1" style={{color: '#6B7280', fontFamily: 'Inter'}}>Description</p>
                      <p style={{color: '#9CA3AF', fontFamily: 'Inter', fontSize: '14px', lineHeight: '1.6'}} data-testid={`vulnerability-description-${idx}`}>{vuln.description}</p>
                    </div>
                    <div className="p-3" style={{backgroundColor: '#0A0F1C', borderLeft: '4px solid #2196F3'}}>
                      <p className="text-xs uppercase tracking-wider mb-1" style={{color: '#6B7280', fontFamily: 'Inter'}}>Recommendation</p>
                      <p style={{color: '#9CA3AF', fontFamily: 'Inter', fontSize: '14px', lineHeight: '1.6'}} data-testid={`vulnerability-remediation-${idx}`}>{vuln.remediation}</p>
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <button
                        onClick={() => setExplaining(explaining === idx ? null : idx)}
                        data-testid={`explain-button-${idx}`}
                        className="flex items-center gap-2 px-3 py-2 text-xs font-bold uppercase tracking-widest border transition-colors"
                        style={{
                          color: '#7B61FF',
                          borderColor: '#7B61FF',
                          backgroundColor: 'transparent',
                        }}
                        onMouseEnter={(e) => (e.target.style.backgroundColor = 'rgba(123, 97, 255, 0.1)')}
                        onMouseLeave={(e) => (e.target.style.backgroundColor = 'transparent')}
                      >
                        <HelpCircle size={14} />
                        Explain Simply
                      </button>
                    </div>
                    {explaining === idx && (
                      <div className="mt-3 p-4 border" style={{backgroundColor: 'rgba(123, 97, 255, 0.1)', borderColor: '#7B61FF'}} data-testid={`simple-explanation-${idx}`}>
                        <div className="flex items-start justify-between mb-2">
                          <p className="text-xs uppercase tracking-wider font-bold" style={{color: '#7B61FF', fontFamily: 'Inter'}}>🎓 Simple Explanation</p>
                          <button onClick={() => setExplaining(null)} style={{color: '#7B61FF'}}>
                            <X size={16} />
                          </button>
                        </div>
                        <p style={{color: '#FFFFFF', fontFamily: 'Inter', fontSize: '14px', lineHeight: '1.6'}}>{explainSimply(vuln)}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analysis;
