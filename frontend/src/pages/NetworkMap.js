import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ForceGraph2D from 'react-force-graph-2d';
import Sidebar from '../components/Layout/Sidebar';
import TopBar from '../components/Layout/TopBar';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const NetworkMap = () => {
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });
  const [selectedNode, setSelectedNode] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNetworkMap();
  }, []);

  const fetchNetworkMap = async () => {
    try {
      const [networksRes, devicesRes] = await Promise.all([
        axios.get(`${API}/networks`, { withCredentials: true }),
        axios.get(`${API}/devices`, { withCredentials: true })
      ]);

      const networks = networksRes.data;
      const devices = devicesRes.data;

      const nodes = [
        { id: 'router', name: 'Main Router', type: 'router', color: '#00D4FF', size: 20 },
        ...networks.map(net => ({
          id: net.id,
          name: net.ssid,
          type: 'network',
          color: net.risk_level === 'critical' ? '#FF4D4D' : net.risk_level === 'high' ? '#FFA500' : net.risk_level === 'medium' ? '#FFC107' : '#2ECC71',
          size: 15,
          encryption: net.encryption,
          signal: net.signal_strength
        })),
        ...devices.map(dev => ({
          id: dev.id,
          name: dev.hostname || dev.mac_address,
          type: 'device',
          color: '#7B61FF',
          size: 10,
          device_type: dev.device_type,
          ip: dev.ip_address
        }))
      ];

      const links = [
        ...networks.map(net => ({ source: 'router', target: net.id, color: 'rgba(156, 163, 175, 0.3)' })),
        ...devices.map(dev => ({ source: 'router', target: dev.id, color: 'rgba(123, 97, 255, 0.3)' }))
      ];

      setGraphData({ nodes, links });
    } catch (error) {
      console.error('Error fetching network map:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNodeClick = (node) => {
    setSelectedNode(node);
  };

  return (
    <div className="flex min-h-screen" style={{backgroundColor: '#0A0F1C'}} data-testid="network-map-page">
      <Sidebar />
      <div className="ml-64 flex-1">
        <TopBar />
        <div className="p-6" style={{marginTop: '60px'}}>
          <h1 className="text-4xl font-bold mb-6" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}} data-testid="network-map-heading">Network Map</h1>
          
          <div className="grid grid-cols-3 gap-6">
            <div className="col-span-2 border" style={{backgroundColor: '#131A2A', borderColor: '#1C263A', height: '600px'}} data-testid="network-graph">
              {loading ? (
                <div className="flex items-center justify-center h-full" style={{color: '#9CA3AF'}}>Loading network map...</div>
              ) : (
                <ForceGraph2D
                  graphData={graphData}
                  nodeLabel="name"
                  nodeColor={node => node.color}
                  nodeVal={node => node.size}
                  linkColor={link => link.color}
                  backgroundColor="#131A2A"
                  linkWidth={2}
                  onNodeClick={handleNodeClick}
                  nodeCanvasObject={(node, ctx, globalScale) => {
                    const label = node.name;
                    const fontSize = 12/globalScale;
                    ctx.font = `${fontSize}px Inter`;
                    ctx.fillStyle = node.color;
                    ctx.beginPath();
                    ctx.arc(node.x, node.y, node.size, 0, 2 * Math.PI, false);
                    ctx.fill();
                    ctx.fillStyle = '#FFFFFF';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(label, node.x, node.y + node.size + 15);
                  }}
                />
              )}
            </div>

            <div className="border p-5" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}} data-testid="node-details">
              <h3 className="text-lg font-medium mb-4" style={{fontFamily: 'JetBrains Mono', color: '#FFFFFF'}}>Node Details</h3>
              {selectedNode ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider mb-1" style={{color: '#6B7280'}}>Name</p>
                    <p className="font-medium" style={{color: '#FFFFFF', fontFamily: 'Inter'}} data-testid="selected-node-name">{selectedNode.name}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider mb-1" style={{color: '#6B7280'}}>Type</p>
                    <p className="uppercase text-sm font-bold" style={{color: selectedNode.color}}>{selectedNode.type}</p>
                  </div>
                  {selectedNode.encryption && (
                    <div>
                      <p className="text-xs uppercase tracking-wider mb-1" style={{color: '#6B7280'}}>Encryption</p>
                      <p style={{color: '#9CA3AF', fontFamily: 'Inter'}}>{selectedNode.encryption}</p>
                    </div>
                  )}
                  {selectedNode.signal && (
                    <div>
                      <p className="text-xs uppercase tracking-wider mb-1" style={{color: '#6B7280'}}>Signal Strength</p>
                      <p style={{color: '#9CA3AF', fontFamily: 'JetBrains Mono'}}>{selectedNode.signal} dBm</p>
                    </div>
                  )}
                  {selectedNode.device_type && (
                    <div>
                      <p className="text-xs uppercase tracking-wider mb-1" style={{color: '#6B7280'}}>Device Type</p>
                      <p className="uppercase" style={{color: '#00D4FF', fontFamily: 'Inter'}}>{selectedNode.device_type}</p>
                    </div>
                  )}
                  {selectedNode.ip && (
                    <div>
                      <p className="text-xs uppercase tracking-wider mb-1" style={{color: '#6B7280'}}>IP Address</p>
                      <p style={{color: '#9CA3AF', fontFamily: 'JetBrains Mono'}}>{selectedNode.ip}</p>
                    </div>
                  )}
                </div>
              ) : (
                <p style={{color: '#9CA3AF', fontFamily: 'Inter'}}>Click on a node to view details</p>
              )}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-4">
            <div className="border p-4 text-center" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}}>
              <div className="w-4 h-4 rounded-full mx-auto mb-2" style={{backgroundColor: '#00D4FF'}}></div>
              <p className="text-xs uppercase" style={{color: '#9CA3AF'}}>Router</p>
            </div>
            <div className="border p-4 text-center" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}}>
              <div className="w-4 h-4 rounded-full mx-auto mb-2" style={{backgroundColor: '#2ECC71'}}></div>
              <p className="text-xs uppercase" style={{color: '#9CA3AF'}}>Secure Network</p>
            </div>
            <div className="border p-4 text-center" style={{backgroundColor: '#131A2A', borderColor: '#1C263A'}}>
              <div className="w-4 h-4 rounded-full mx-auto mb-2" style={{backgroundColor: '#7B61FF'}}></div>
              <p className="text-xs uppercase" style={{color: '#9CA3AF'}}>Device</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NetworkMap;
