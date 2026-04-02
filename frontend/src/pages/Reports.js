import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Download, FileText, FileCode } from 'lucide-react';
import { toast } from 'sonner';
import Sidebar from '../components/Layout/Sidebar';
import TopBar from '../components/Layout/TopBar';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Reports = () => {
  const [stats, setStats] = useState(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await axios.get(`${API}/analysis/dashboard-stats`, { withCredentials: true });
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const generateReport = (format) => {
    setGenerating(true);
    toast.info(`Generating ${format.toUpperCase()} report...`);
    
    setTimeout(() => {
      if (format === 'pdf') {
        toast.success('PDF report generated! (Feature in development)');
      } else {
        const reportContent = `# WiFi Audit Lab Report\n\n## Security Overview\n\nSecurity Score: ${stats?.security_score}/100\nNetwork Status: ${stats?.network_status}\n\n## Statistics\n\n- Networks Detected: ${stats?.networks_detected}\n- Active Devices: ${stats?.devices_active}\n\n## Vulnerabilities\n\n- Critical: ${stats?.vulnerabilities.critical}\n- High: ${stats?.vulnerabilities.high}\n- Medium: ${stats?.vulnerabilities.medium}\n- Low: ${stats?.vulnerabilities.low}\n\n## Recommendations\n\n1. Address all critical vulnerabilities immediately\n2. Update network encryption to WPA3\n3. Regular security audits recommended\n`;
        
        const blob = new Blob([reportContent], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `wifi-audit-report-${new Date().toISOString().split('T')[0]}.md`;
        a.click();
        URL.revokeObjectURL(url);
        
        toast.success('Markdown report downloaded!');
      }
      setGenerating(false);
    }, 2000);
  };

  return (
    <div className="flex min-h-screen" style={{backgroundColor: '#0A0F1C'}} data-testid="reports-page">
      <Sidebar />
      <div className="ml-64 flex-1">
        <TopBar />
        <div className="p-6" style={{marginTop: '60px'}}>
          <h1 className="text-4xl font-bold mb-6" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}} data-testid="reports-heading">Reports</h1>
          
          {stats && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <div className="border p-5" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}}>
                <h3 className="text-sm uppercase tracking-wider mb-2" style={{color: '#6B7280', fontFamily: 'Inter'}}>Security Score</h3>
                <p className="text-4xl font-black" style={{color: stats.security_score >= 80 ? '#2ECC71' : stats.security_score >= 60 ? '#FFC107' : '#FF4D4D', fontFamily: 'JetBrains Mono'}}>{stats.security_score}/100</p>
              </div>
              <div className="border p-5" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}}>
                <h3 className="text-sm uppercase tracking-wider mb-2" style={{color: '#6B7280', fontFamily: 'Inter'}}>Networks</h3>
                <p className="text-4xl font-black" style={{color: '#00D4FF', fontFamily: 'JetBrains Mono'}}>{stats.networks_detected}</p>
              </div>
              <div className="border p-5" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}}>
                <h3 className="text-sm uppercase tracking-wider mb-2" style={{color: '#6B7280', fontFamily: 'Inter'}}>Total Vulnerabilities</h3>
                <p className="text-4xl font-black" style={{color: '#FF4D4D', fontFamily: 'JetBrains Mono'}}>{stats.vulnerabilities.critical + stats.vulnerabilities.high + stats.vulnerabilities.medium + stats.vulnerabilities.low}</p>
              </div>
            </div>
          )}

          <div className="border p-8" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}} data-testid="reports-content">
            <div className="text-center mb-8">
              <FileText size={64} style={{color: '#00D4FF', margin: '0 auto 24px'}} />
              <h2 className="text-2xl font-bold mb-4" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}}>Report Generation</h2>
              <p className="mb-6" style={{color: '#9CA3AF', fontFamily: 'Inter'}}>Generate comprehensive security audit reports with charts and vulnerability data</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border p-6 text-center transition-all duration-200 hover:border-[#7B61FF]/50" style={{backgroundColor: '#0A0F1C', borderColor: '#1C263A'}}>
                <Download size={48} style={{color: '#FF4D4D', margin: '0 auto 16px'}} />
                <h3 className="text-lg font-medium mb-2" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}}>PDF Report</h3>
                <p className="text-sm mb-4" style={{color: '#9CA3AF', fontFamily: 'Inter'}}>Professional formatted report with charts and graphs</p>
                <button
                  onClick={() => generateReport('pdf')}
                  disabled={generating}
                  data-testid="generate-pdf-button"
                  className="inline-flex items-center gap-2 px-6 py-3 text-xs font-bold uppercase tracking-widest border transition-colors"
                  style={{
                    color: generating ? '#6B7280' : '#FF4D4D',
                    borderColor: generating ? '#1C263A' : '#FF4D4D',
                    backgroundColor: 'transparent',
                  }}
                  onMouseEnter={(e) => !generating && (e.target.style.backgroundColor = 'rgba(255, 77, 77, 0.1)')}
                  onMouseLeave={(e) => (e.target.style.backgroundColor = 'transparent')}
                >
                  <Download size={16} />
                  {generating ? 'Generating...' : 'Generate PDF'}
                </button>
              </div>

              <div className="border p-6 text-center transition-all duration-200 hover:border-[#7B61FF]/50" style={{backgroundColor: '#0A0F1C', borderColor: '#1C263A'}}>
                <FileCode size={48} style={{color: '#7B61FF', margin: '0 auto 16px'}} />
                <h3 className="text-lg font-medium mb-2" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}}>Markdown Report</h3>
                <p className="text-sm mb-4" style={{color: '#9CA3AF', fontFamily: 'Inter'}}>Text-based report for documentation and version control</p>
                <button
                  onClick={() => generateReport('markdown')}
                  disabled={generating}
                  data-testid="generate-markdown-button"
                  className="inline-flex items-center gap-2 px-6 py-3 text-xs font-bold uppercase tracking-widest border transition-colors"
                  style={{
                    color: generating ? '#6B7280' : '#7B61FF',
                    borderColor: generating ? '#1C263A' : '#7B61FF',
                    backgroundColor: 'transparent',
                  }}
                  onMouseEnter={(e) => !generating && (e.target.style.backgroundColor = 'rgba(123, 97, 255, 0.1)')}
                  onMouseLeave={(e) => (e.target.style.backgroundColor = 'transparent')}
                >
                  <Download size={16} />
                  {generating ? 'Generating...' : 'Generate Markdown'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
