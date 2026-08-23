import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, Users, Award, Play, ChevronRight, Gavel } from 'lucide-react';

const UserHome = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ teams: 0, players: 0, sold: 0 });
  const [activeEvent, setActiveEvent] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const eventRes = await fetch('http://localhost:5000/api/events/active');
        const eventData = await eventRes.json();
        if (eventData.success && eventData.data) {
          setActiveEvent(eventData.data);
          const [playersRes, teamsRes] = await Promise.all([
            fetch(`http://localhost:5000/api/players?eventId=${eventData.data._id}`),
            fetch(`http://localhost:5000/api/teams?eventId=${eventData.data._id}`)
          ]);
          const players = await playersRes.json();
          const teams = await teamsRes.json();

          if (players.success && teams.success) {
            setStats({
              teams: teams.data.length,
              players: players.data.length,
              sold: players.data.filter(p => p.status === 'SOLD').length
            });
          }
        }
      } catch (err) {
        console.error('Error fetching live stats:', err);
      }
    };
    fetchStats();
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(circle at top, #0b0f19, #030712)',
      color: '#f8fafc',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      
      {/* Glow effects */}
      <div style={{
        position: 'absolute',
        top: '10%',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '400px',
        height: '400px',
        background: 'radial-gradient(circle, rgba(245, 158, 11, 0.08) 0%, transparent 75%)',
        pointerEvents: 'none'
      }} />

      <div style={{ zIndex: 10, textAlign: 'center', maxWidth: '800px', width: '100%' }}>
        {/* Badge */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '6px 16px',
          borderRadius: '30px',
          fontSize: '13px',
          color: '#f59e0b',
          marginBottom: '24px',
          fontWeight: '600',
          letterSpacing: '1px'
        }}>
          <Gavel size={14} />
          <span>CHANDIKAMBA TROPHY 2026</span>
        </div>

        {/* Title */}
        <h1 className="text-metallic" style={{
          fontSize: '64px',
          fontWeight: '900',
          lineHeight: 1.1,
          letterSpacing: '-1px',
          marginBottom: '16px'
        }}>
          Volleyball Player <br />
          <span style={{ color: '#f59e0b', background: 'linear-gradient(135deg, #f59e0b, #fbbf24)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Auction Hub</span>
        </h1>

        <p style={{ color: '#94a3b8', fontSize: '18px', maxWidth: '600px', margin: '0 auto 40px auto', lineHeight: '1.6' }}>
          Welcome to the official live auction tracker for the volleyball tournament. View rosters, points spent, remaining budgets, and real-time squad statistics.
        </p>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '60px' }}>
          <button onClick={() => navigate('/public/teams')} className="btn-primary" style={{ padding: '14px 28px', fontSize: '16px' }}>
            <Trophy size={18} />
            <span>View Teams</span>
            <ChevronRight size={16} />
          </button>
          <button onClick={() => navigate('/public/players')} className="btn-secondary" style={{ padding: '14px 28px', fontSize: '16px' }}>
            <Users size={18} />
            <span>View Players</span>
          </button>
          <button onClick={() => navigate('/public/results')} className="btn-secondary" style={{ padding: '14px 28px', fontSize: '16px', color: '#10b981', borderColor: 'rgba(16, 185, 129, 0.2)' }}>
            <Award size={18} />
            <span>Auction Results</span>
          </button>
        </div>

        {/* Stat badges */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '20px',
          maxWidth: '550px',
          margin: '0 auto',
          background: 'rgba(255, 255, 255, 0.01)',
          border: '1px solid rgba(255, 255, 255, 0.05)',
          padding: '24px',
          borderRadius: '12px'
        }}>
          <div>
            <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#f59e0b' }}>{stats.teams}</div>
            <div style={{ fontSize: '12px', color: '#64748b', textTransform: 'uppercase', marginTop: '4px' }}>Teams</div>
          </div>
          <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.05)', borderRight: '1px solid rgba(255, 255, 255, 0.05)' }}>
            <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#f8fafc' }}>{stats.players}</div>
            <div style={{ fontSize: '12px', color: '#64748b', textTransform: 'uppercase', marginTop: '4px' }}>Players</div>
          </div>
          <div>
            <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#10b981' }}>{stats.sold}</div>
            <div style={{ fontSize: '12px', color: '#64748b', textTransform: 'uppercase', marginTop: '4px' }}>Sold</div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default UserHome;
