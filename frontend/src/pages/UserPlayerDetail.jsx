import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, User, Award, ShieldAlert, BadgeInfo } from 'lucide-react';

const UserPlayerDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [player, setPlayer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlayerDetails = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/players/${id}`);
        const data = await res.json();
        if (data.success) {
          setPlayer(data.data);
        }
      } catch (err) {
        console.error('Error querying player profile details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPlayerDetails();
  }, [id]);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#030712', color: '#f8fafc', padding: '40px' }}>
        <div style={{ color: '#64748b' }}>Loading player profile card...</div>
      </div>
    );
  }

  if (!player) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#030712', color: '#f8fafc', padding: '40px' }}>
        <div style={{ color: '#ef4444' }}>Player profile card not found.</div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#030712', color: '#f8fafc', padding: '40px 20px' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        
        {/* Back header */}
        <button onClick={() => navigate('/public/players')} style={{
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
          <span>Back to Players</span>
        </button>

        {/* Player Profile Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '30px' }}>
          
          {/* Photo profile card */}
          <div className="glass-card" style={{
            height: '350px',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden'
          }}>
            <span style={{
              position: 'absolute',
              top: '15px',
              left: '15px',
              background: 'rgba(0,0,0,0.6)',
              padding: '4px 12px',
              borderRadius: '20px',
              fontSize: '13px',
              fontWeight: 'bold',
              color: '#f59e0b'
            }}>
              NO. {player.serialNumber}
            </span>

            {player.photo ? (
              <img src={`http://localhost:5000${player.photo}`} alt={player.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <User size={72} color="#64748b" />
            )}

            <div style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              padding: '12px',
              textAlign: 'center',
              background: player.status === 'SOLD' ? 'rgba(16, 185, 129, 0.9)' : player.status === 'UNSOLD' ? 'rgba(239, 68, 68, 0.9)' : 'rgba(245, 158, 11, 0.9)',
              fontWeight: 'bold',
              fontSize: '14px',
              letterSpacing: '1px'
            }}>
              {player.status}
            </div>
          </div>

          {/* Player details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <div style={{ color: '#f59e0b', fontSize: '14px', fontWeight: 'bold', letterSpacing: '1px' }}>{player.position}</div>
              <h2 style={{ fontSize: '36px', fontWeight: '800', marginTop: '4px' }}>{player.name}</h2>
              <p style={{ color: '#64748b', fontSize: '14px', marginTop: '2px' }}>Village: {player.college || '—'}</p>
            </div>

            {/* Spec rows */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '12px',
              borderTop: '1px solid rgba(255,255,255,0.05)',
              borderBottom: '1px solid rgba(255,255,255,0.05)',
              padding: '16px 0'
            }}>
              <div>
                <div style={{ fontSize: '10px', color: '#64748b' }}>HEIGHT</div>
                <div style={{ fontSize: '16px', fontWeight: 'bold' }}>{player.height}</div>
              </div>
              <div>
                <div style={{ fontSize: '10px', color: '#64748b' }}>AGE</div>
                <div style={{ fontSize: '16px', fontWeight: 'bold' }}>{player.age} Yrs</div>
              </div>
              <div>
                <div style={{ fontSize: '10px', color: '#64748b' }}>JERSEY NO</div>
                <div style={{ fontSize: '16px', fontWeight: 'bold' }}>#{player.jerseyNumber}</div>
              </div>
            </div>

            {/* Ratings summary */}
            <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
              <div style={{
                width: '70px',
                height: '70px',
                border: '2px solid rgba(245, 158, 11, 0.3)',
                borderRadius: '8px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(255,255,255,0.01)'
              }}>
                <div style={{ fontSize: '24px', fontWeight: '900', color: '#f59e0b', lineHeight: 1 }}>{player.overallRating}</div>
                <div style={{ fontSize: '8px', color: '#64748b', fontWeight: 'bold', marginTop: '2px' }}>OVR</div>
              </div>

              <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', color: '#94a3b8' }}>
                <div>Attack: <strong style={{ color: '#f8fafc' }}>{player.attackRating}/100</strong></div>
                <div>Defense: <strong style={{ color: '#f8fafc' }}>{player.defenseRating}/100</strong></div>
                <div>Blocking: <strong style={{ color: '#f8fafc' }}>{player.blockingRating}/100</strong></div>
                <div>Serving: <strong style={{ color: '#f8fafc' }}>{player.servingRating}/100</strong></div>
              </div>
            </div>

            {/* Price section */}
            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.04)',
              padding: '16px 20px',
              borderRadius: '8px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: '10px'
            }}>
              <div>
                <div style={{ fontSize: '10px', color: '#64748b' }}>
                  {player.status === 'SOLD' ? 'SOLD PRICE' : 'BASE PRICE'}
                </div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: player.status === 'SOLD' ? '#10b981' : '#f8fafc', marginTop: '4px' }}>
                  ₹{player.status === 'SOLD' ? player.soldPrice?.toLocaleString() : player.basePrice.toLocaleString()}
                </div>
              </div>

              {player.status === 'SOLD' && (
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '10px', color: '#64748b' }}>ACQUIRED BY</div>
                  <div style={{ fontSize: '18px', fontWeight: 'bold', color: player.soldTeam?.colorCode || '#f59e0b', marginTop: '4px' }}>
                    {player.soldTeam?.name || 'TBD'}
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default UserPlayerDetail;
