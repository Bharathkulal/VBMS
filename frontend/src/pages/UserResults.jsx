import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Award, TrendingUp, BarChart } from 'lucide-react';

const UserResults = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const eventRes = await fetch('http://localhost:5000/api/events/active');
        const eventData = await eventRes.json();
        if (eventData.success && eventData.data) {
          const res = await fetch(`http://localhost:5000/api/auctions/history?eventId=${eventData.data._id}`);
          const data = await res.json();
          if (data.success) {
            setHistory(data.data);
          }
        }
      } catch (err) {
        console.error('Error fetching transaction logs:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  // Filter highest bids
  const highestBids = [...history]
    .filter(log => log.status === 'SOLD')
    .sort((a, b) => b.price - a.price)
    .slice(0, 8);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#030712', color: '#f8fafc', padding: '40px 20px' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        
        {/* Back header */}
        <button onClick={() => navigate('/')} style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: 'none',
          border: 'none',
          color: '#94a3b8',
          cursor: 'pointer',
          marginBottom: '30px',
          fontSize: '14px'
        }}>
          <ChevronLeft size={16} />
          <span>Back to Home</span>
        </button>

        <h2 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '8px' }}>Auction Results & stats</h2>
        <p style={{ color: '#64748b', fontSize: '15px', marginBottom: '40px' }}>
          Real-time transaction history logs and leaderboard of highest-selling candidates.
        </p>

        {/* Highest selling leaderboard */}
        <h3 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <TrendingUp size={20} color="#fbbf24" />
          <span>Leaderboard: Highest Sold Players</span>
        </h3>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: '16px',
          marginBottom: '50px'
        }}>
          {highestBids.length > 0 ? (
            highestBids.map((log, idx) => (
              <div key={log._id} className="glass-card" style={{ padding: '20px', borderLeft: `4px solid ${log.team?.colorCode || '#f59e0b'}` }}>
                <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 'bold' }}>RANK #{idx + 1}</div>
                <h4 style={{ fontSize: '18px', fontWeight: 'bold', marginTop: '6px' }}>{log.player?.name}</h4>
                <p style={{ color: '#94a3b8', fontSize: '12px', marginTop: '2px' }}>Role: {log.player?.position}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 'bold', color: log.team?.colorCode }}>{log.team?.name.split(' ')[0]}</span>
                  <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#fbbf24' }}>₹{log.price.toLocaleString()}</span>
                </div>
              </div>
            ))
          ) : (
            <div style={{ gridColumn: 'span 4', color: '#64748b', padding: '10px 0' }}>No players sold yet in this event session.</div>
          )}
        </div>

        {/* Transaction History log list */}
        <h3 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BarChart size={20} color="#3b82f6" />
          <span>Live Bidding History Activity</span>
        </h3>

        <div className="glass-card">
          {loading ? (
            <div style={{ padding: '30px', color: '#64748b' }}>Loading logs...</div>
          ) : history.length > 0 ? (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', color: '#94a3b8', fontSize: '12px' }}>
                  <th style={{ padding: '16px' }}>PLAYER</th>
                  <th style={{ padding: '16px' }}>STATUS</th>
                  <th style={{ padding: '16px' }}>TEAM</th>
                  <th style={{ padding: '16px', textAlign: 'right' }}>PRICE</th>
                  <th style={{ padding: '16px', textAlign: 'right' }}>TIME</th>
                </tr>
              </thead>
              <tbody>
                {history.map((log) => (
                  <tr key={log._id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.03)', fontSize: '14px' }}>
                    <td style={{ padding: '16px', fontWeight: 'bold' }}>
                      #{log.player?.serialNumber} {log.player?.name}
                    </td>
                    <td style={{ padding: '16px' }}>
                      <span style={{
                        padding: '2px 6px',
                        borderRadius: '4px',
                        fontSize: '10px',
                        fontWeight: 'bold',
                        background: log.status === 'SOLD' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        color: log.status === 'SOLD' ? '#10b981' : '#ef4444'
                      }}>
                        {log.status}
                      </span>
                    </td>
                    <td style={{ padding: '16px', color: log.team?.colorCode || '#94a3b8', fontWeight: '500' }}>
                      {log.team?.name || '—'}
                    </td>
                    <td style={{ padding: '16px', textAlign: 'right', fontWeight: 'bold', color: log.status === 'SOLD' ? '#fbbf24' : '#64748b' }}>
                      {log.status === 'SOLD' ? `₹${log.price.toLocaleString()}` : '—'}
                    </td>
                    <td style={{ padding: '16px', textAlign: 'right', color: '#64748b', fontSize: '12px' }}>
                      {new Date(log.createdAt).toLocaleTimeString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>No bidding transactions recorded in database.</div>
          )}
        </div>

      </div>
    </div>
  );
};

export default UserResults;
