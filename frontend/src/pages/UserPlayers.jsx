import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ChevronLeft, User, Filter } from 'lucide-react';

const UserPlayers = () => {
  const navigate = useNavigate();
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering & Search
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [positionFilter, setPositionFilter] = useState('');

  const fetchPlayers = async () => {
    try {
      setLoading(true);
      const eventRes = await fetch('http://localhost:5000/api/events/active');
      const eventData = await eventRes.json();
      if (eventData.success && eventData.data) {
        const url = new URL('http://localhost:5000/api/players');
        url.searchParams.append('eventId', eventData.data._id);
        if (search) url.searchParams.append('search', search);
        if (statusFilter) url.searchParams.append('status', statusFilter);
        if (positionFilter) url.searchParams.append('position', positionFilter);

        const res = await fetch(url);
        const data = await res.json();
        if (data.success) {
          setPlayers(data.data);
        }
      }
    } catch (err) {
      console.error('Error querying players:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlayers();
  }, [statusFilter, positionFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchPlayers();
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#030712', color: '#f8fafc', padding: '40px 20px' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        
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

        <h2 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '8px' }}>Tournament Players</h2>
        <p style={{ color: '#64748b', fontSize: '15px', marginBottom: '24px' }}>
          Search, filter, and track bid status of all volleyball player candidates.
        </p>

        {/* Filter Toolbar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '30px' }}>
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '12px', flex: 1, maxWidth: '400px' }}>
            <input
              type="text"
              placeholder="Search serial, name, college..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field"
              style={{ flex: 1 }}
            />
            <button type="submit" className="btn-secondary" style={{ padding: '10px' }}>
              <Search size={18} />
            </button>
          </form>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field"
              style={{ minWidth: '130px', fontSize: '14px' }}
            >
              <option value="">All Statuses</option>
              <option value="AVAILABLE">AVAILABLE</option>
              <option value="SOLD">SOLD</option>
              <option value="UNSOLD">UNSOLD</option>
            </select>

            <select
              value={positionFilter}
              onChange={(e) => setPositionFilter(e.target.value)}
              className="input-field"
              style={{ minWidth: '150px', fontSize: '14px' }}
            >
              <option value="">All Positions</option>
              <option value="Setter">Setter</option>
              <option value="Outside Hitter">Outside Hitter</option>
              <option value="Opposite">Opposite</option>
              <option value="Middle Blocker">Middle Blocker</option>
              <option value="Libero">Libero</option>
            </select>
          </div>
        </div>

        {/* Players Grid list */}
        {loading ? (
          <div style={{ color: '#64748b', padding: '40px 0' }}>Loading candidate roster...</div>
        ) : players.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px' }}>
            {players.map((p) => (
              <div
                key={p._id}
                onClick={() => navigate(`/public/players/${p._id}`)}
                className="glass-card"
                style={{
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  cursor: 'pointer',
                  border: '1px solid rgba(255,255,255,0.04)'
                }}
              >
                {/* Photo box preview */}
                <div style={{
                  height: '200px',
                  borderRadius: '8px',
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  overflow: 'hidden',
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {p.photo ? (
                    <img src={`http://localhost:5000${p.photo}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <User size={48} color="#64748b" />
                  )}

                  <span style={{
                    position: 'absolute',
                    top: '10px',
                    left: '10px',
                    background: 'rgba(0,0,0,0.6)',
                    padding: '2px 8px',
                    borderRadius: '20px',
                    fontSize: '11px',
                    fontWeight: 'bold',
                    color: '#f59e0b'
                  }}>
                    #{p.serialNumber}
                  </span>
                </div>

                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: 'bold' }}>{p.name}</h4>
                  <p style={{ color: '#64748b', fontSize: '12px', marginTop: '2px' }}>{p.position} | {p.college || 'No college'}</p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px', marginTop: '4px', fontSize: '13px' }}>
                  <span style={{
                    padding: '2px 6px',
                    borderRadius: '4px',
                    fontSize: '10px',
                    fontWeight: 'bold',
                    background: p.status === 'SOLD' ? 'rgba(16, 185, 129, 0.1)' : p.status === 'UNSOLD' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                    color: p.status === 'SOLD' ? '#10b981' : p.status === 'UNSOLD' ? '#ef4444' : '#f59e0b'
                  }}>
                    {p.status}
                  </span>
                  <span style={{ fontWeight: 'bold', color: '#f8fafc' }}>
                    {p.status === 'SOLD' ? `₹${p.soldPrice.toLocaleString()}` : `Base: ₹${p.basePrice.toLocaleString()}`}
                  </span>
                </div>

              </div>
            ))}
          </div>
        ) : (
          <div style={{ color: '#64748b', padding: '40px 0', textAlign: 'center' }}>No players found matching current query filters.</div>
        )}

      </div>
    </div>
  );
};

export default UserPlayers;
