import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, ChevronLeft, ArrowRight, ShieldCheck } from 'lucide-react';

const UserTeams = () => {
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        const eventRes = await fetch('http://localhost:5000/api/events/active');
        const eventData = await eventRes.json();
        if (eventData.success && eventData.data) {
          const res = await fetch(`http://localhost:5000/api/teams?eventId=${eventData.data._id}`);
          const data = await res.json();
          if (data.success) {
            setTeams(data.data);
          }
        }
      } catch (err) {
        console.error('Error fetching teams:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTeams();
  }, []);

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

        <h2 style={{ fontSize: '32px', fontWeight: '800', marginBottom: '8px' }}>Tournament Teams</h2>
        <p style={{ color: '#64748b', fontSize: '15px', marginBottom: '4px' }}>
          Browse team organizations participating in the Chandikamba Volleyball Auction.
        </p>

        {loading ? (
          <div style={{ color: '#64748b', padding: '40px 0' }}>Loading teams...</div>
        ) : teams.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px', marginTop: '30px' }}>
            {teams.map((team) => (
              <div
                key={team._id}
                onClick={() => navigate(`/public/teams/${team._id}`)}
                className="glass-card"
                style={{
                  padding: '24px',
                  borderTop: `6px solid ${team.colorCode || '#3b82f6'}`,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  height: '200px'
                }}
              >
                <div>
                  <h3 style={{ fontSize: '20px', fontWeight: 'bold' }}>{team.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
                    <ShieldCheck size={14} color="#f59e0b" />
                    <span>Captain/Owner: {team.captainOrOwner || 'Unassigned'}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '16px' }}>
                  <div>
                    <div style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase' }}>ROSTER SIZE</div>
                    <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#f8fafc' }}>
                      {team.purchasedPlayers?.length || 0} Players
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '10px', color: '#64748b', textTransform: 'uppercase', textAlign: 'right' }}>SPENT BUDGET</div>
                    <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#fbbf24', textAlign: 'right' }}>
                      ₹{team.totalSpent.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ color: '#64748b', padding: '40px 0' }}>No teams registered yet.</div>
        )}

      </div>
    </div>
  );
};

export default UserTeams;
