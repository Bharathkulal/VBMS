import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Trophy, DollarSign, Users, Award } from 'lucide-react';

const UserTeamDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeamDetails = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/teams/${id}`);
        const data = await res.json();
        if (data.success) {
          setTeam(data.data);
        }
      } catch (err) {
        console.error('Error fetching team details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTeamDetails();
  }, [id]);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#030712', color: '#f8fafc', padding: '40px' }}>
        <div style={{ color: '#64748b' }}>Loading team squad details...</div>
      </div>
    );
  }

  if (!team) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#030712', color: '#f8fafc', padding: '40px' }}>
        <div style={{ color: '#ef4444' }}>Team squad not found.</div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#030712', color: '#f8fafc', padding: '40px 20px' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        
        {/* Back header */}
        <button onClick={() => navigate('/public/teams')} style={{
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
          <span>Back to Teams</span>
        </button>

        {/* Team Profile Banner */}
        <div className="glass-card" style={{ padding: '30px', borderLeft: `6px solid ${team.colorCode || '#3b82f6'}`, marginBottom: '30px' }}>
          <h2 style={{ fontSize: '36px', fontWeight: '800' }}>{team.name}</h2>
          <p style={{ color: '#94a3b8', fontSize: '15px', marginTop: '4px' }}>Captain/Owner: <strong>{team.captainOrOwner || 'Unassigned'}</strong></p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginTop: '24px', background: 'rgba(255,255,255,0.01)', padding: '16px', borderRadius: '8px' }}>
            <div>
              <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>INITIAL BUDGET</div>
              <div style={{ fontSize: '20px', fontWeight: 'bold' }}>₹{team.initialBudget.toLocaleString()}</div>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>SPENT BUDGET</div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#ef4444' }}>₹{team.totalSpent.toLocaleString()}</div>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>REMAINING</div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#10b981' }}>₹{team.remainingBudget.toLocaleString()}</div>
            </div>
          </div>
        </div>

        {/* Squad players table list */}
        <h3 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>Team Squad Roster ({team.purchasedPlayers?.length || 0})</h3>
        
        <div className="glass-card">
          {team.purchasedPlayers && team.purchasedPlayers.length > 0 ? (
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', color: '#94a3b8', fontSize: '12px' }}>
                  <th style={{ padding: '16px' }}>SERIAL</th>
                  <th style={{ padding: '16px' }}>PLAYER</th>
                  <th style={{ padding: '16px' }}>POSITION</th>
                  <th style={{ padding: '16px' }}>RATING</th>
                  <th style={{ padding: '16px', textAlign: 'right' }}>ACQUIRED PRICE</th>
                </tr>
              </thead>
              <tbody>
                {team.purchasedPlayers.map((player) => (
                  <tr key={player._id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.03)', fontSize: '14px' }}>
                    <td style={{ padding: '16px', fontWeight: 'bold', color: '#f59e0b' }}>#{player.serialNumber}</td>
                    <td style={{ padding: '16px', fontWeight: '500' }}>{player.name}</td>
                    <td style={{ padding: '16px' }}>{player.position}</td>
                    <td style={{ padding: '16px', fontWeight: '600' }}>{player.overallRating} OVR</td>
                    <td style={{ padding: '16px', textAlign: 'right', fontWeight: 'bold', color: '#fbbf24' }}>
                      ₹{player.soldPrice?.toLocaleString() || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>
              This team has not acquired any players in the auction yet.
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default UserTeamDetail;
