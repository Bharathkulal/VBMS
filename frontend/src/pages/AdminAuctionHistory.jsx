import React, { useState, useEffect } from 'react';
import { useEvent } from '../context/EventContext';
import { useAuth } from '../context/AuthContext';
import { Gavel, History, RefreshCcw } from 'lucide-react';

const AdminAuctionHistory = () => {
  const { activeEvent } = useEvent();
  const { token } = useAuth();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    if (!activeEvent) return;
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:5000/api/auctions/history?eventId=${activeEvent._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setHistory(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [activeEvent, token]);

  const handleRevert = async (playerId) => {
    if (!window.confirm('Are you sure you want to revert this player back to AVAILABLE? This will refund any team budgets and clear the history log for this candidate.')) return;
    try {
      const res = await fetch('http://localhost:5000/api/auctions/reset-player', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ playerId })
      });
      const data = await res.json();
      if (data.success) {
        fetchHistory();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '18px', fontWeight: 'bold' }}>
          <History size={20} color="#f59e0b" />
          <span>Live Auction History Logs</span>
        </h3>
        <button onClick={fetchHistory} className="btn-secondary" style={{ padding: '8px 12px' }}>
          <RefreshCcw size={14} />
          <span>Refresh Log</span>
        </button>
      </div>

      <div className="glass-card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '30px', color: '#94a3b8', textAlign: 'center' }}>Loading history entries...</div>
        ) : history.length > 0 ? (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', color: '#94a3b8', fontSize: '13px' }}>
                <th style={{ padding: '16px' }}>TIME</th>
                <th style={{ padding: '16px' }}>PLAYER</th>
                <th style={{ padding: '16px' }}>BID STATUS</th>
                <th style={{ padding: '16px' }}>ACQUIRED BY</th>
                <th style={{ padding: '16px' }}>PRICE</th>
                <th style={{ padding: '16px', textAlign: 'right' }}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {history.map((log) => (
                <tr key={log._id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.03)', fontSize: '14px' }}>
                  <td style={{ padding: '16px', color: '#64748b' }}>
                    {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ fontWeight: '600' }}>{log.player?.name || 'Unknown Candidate'}</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>Serial: #{log.player?.serialNumber} | Pos: {log.player?.position}</div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <span style={{
                      padding: '3px 8px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: '600',
                      background: log.status === 'SOLD' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                      color: log.status === 'SOLD' ? '#10b981' : '#ef4444'
                    }}>
                      {log.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px', fontWeight: '500' }}>
                    {log.team ? (
                      <span style={{ color: log.team.colorCode || '#fff' }}>{log.team.name}</span>
                    ) : (
                      <span style={{ color: '#64748b' }}>—</span>
                    )}
                  </td>
                  <td style={{ padding: '16px', fontWeight: 'bold' }}>
                    {log.status === 'SOLD' ? `₹${log.price.toLocaleString()}` : '—'}
                  </td>
                  <td style={{ padding: '16px', textAlign: 'right' }}>
                    <button
                      onClick={() => handleRevert(log.player?._id)}
                      className="btn-secondary"
                      style={{
                        padding: '6px 12px',
                        fontSize: '12px',
                        color: '#ef4444',
                        borderColor: 'rgba(239, 68, 68, 0.15)',
                        background: 'rgba(239, 68, 68, 0.03)'
                      }}
                    >
                      Revert Action
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
            No auction sales or unsold actions logged yet. Go to the Operator dashboard to present and bid players!
          </div>
        )}
      </div>

    </div>
  );
};

export default AdminAuctionHistory;
