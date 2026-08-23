import React, { useState, useEffect } from 'react';
import { useEvent } from '../context/EventContext';
import { useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, Coins, Award, ShieldAlert, TrendingUp } from 'lucide-react';

const COLORS = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

const AdminDashboard = () => {
  const { activeEvent } = useEvent();
  const { token } = useAuth();
  
  const [players, setPlayers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!activeEvent) {
        setLoading(false);
        return;
      }
      try {
        const headers = { Authorization: `Bearer ${token}` };
        
        const [playersRes, teamsRes] = await Promise.all([
          fetch(`http://localhost:5000/api/players?eventId=${activeEvent._id}`, { headers }),
          fetch(`http://localhost:5000/api/teams?eventId=${activeEvent._id}`, { headers })
        ]);

        const playersData = await playersRes.json();
        const teamsData = await teamsRes.json();

        if (playersData.success) setPlayers(playersData.data);
        if (teamsData.success) setTeams(teamsData.data);
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [activeEvent, token]);

  if (loading) {
    return <div style={{ color: '#94a3b8' }}>Loading metrics and analytics charts...</div>;
  }

  if (!activeEvent) {
    return (
      <div className="glass-card" style={{ padding: '30px', textAlign: 'center' }}>
        <ShieldAlert size={48} color="#f59e0b" style={{ marginBottom: '16px' }} />
        <h3 style={{ fontSize: '20px', marginBottom: '8px' }}>No Active Event Found</h3>
        <p style={{ color: '#94a3b8', marginBottom: '16px' }}>You must create and activate an event to see statistics.</p>
      </div>
    );
  }

  // Calculate Statistics
  const totalPlayers = players.length;
  const soldPlayers = players.filter(p => p.status === 'SOLD').length;
  const unsoldPlayers = players.filter(p => p.status === 'UNSOLD').length;
  const availablePlayers = players.filter(p => p.status === 'AVAILABLE').length;
  const totalTeams = teams.length;
  const totalSpent = teams.reduce((acc, t) => acc + t.totalSpent, 0);

  // Chart 1: Team Budgets (Remaining vs Spent)
  const teamBudgetData = teams.map(t => ({
    name: t.name.split(' ')[0], // short name
    Spent: t.totalSpent,
    Remaining: t.remainingBudget
  }));

  // Chart 2: Position Distribution
  const positionCounts = players.reduce((acc, p) => {
    acc[p.position] = (acc[p.position] || 0) + 1;
    return acc;
  }, {});
  const positionData = Object.keys(positionCounts).map(pos => ({
    name: pos,
    value: positionCounts[pos]
  }));

  // Chart 3: Highest Selling Players
  const highestSelling = [...players]
    .filter(p => p.status === 'SOLD')
    .sort((a, b) => b.soldPrice - a.soldPrice)
    .slice(0, 5)
    .map(p => ({
      name: p.name,
      Price: p.soldPrice
    }));

  // Chart 4: Sold vs Unsold distribution
  const statusData = [
    { name: 'Sold', value: soldPlayers },
    { name: 'Unsold', value: unsoldPlayers },
    { name: 'Available', value: availablePlayers }
  ].filter(item => item.value > 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      
      {/* Stats Cards Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '20px'
      }}>
        {/* Card 1 */}
        <div className="glass-card" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ background: 'rgba(245, 158, 11, 0.1)', padding: '12px', borderRadius: '8px' }}>
            <Users size={24} color="#f59e0b" />
          </div>
          <div>
            <div style={{ color: '#64748b', fontSize: '13px' }}>TOTAL PLAYERS</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{totalPlayers}</div>
          </div>
        </div>

        {/* Card 2 */}
        <div className="glass-card" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', padding: '12px', borderRadius: '8px' }}>
            <Award size={24} color="#10b981" />
          </div>
          <div>
            <div style={{ color: '#64748b', fontSize: '13px' }}>SOLD PLAYERS</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#10b981' }}>{soldPlayers}</div>
          </div>
        </div>

        {/* Card 3 */}
        <div className="glass-card" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '12px', borderRadius: '8px' }}>
            <ShieldAlert size={24} color="#ef4444" />
          </div>
          <div>
            <div style={{ color: '#64748b', fontSize: '13px' }}>UNSOLD</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ef4444' }}>{unsoldPlayers}</div>
          </div>
        </div>

        {/* Card 4 */}
        <div className="glass-card" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '12px', borderRadius: '8px' }}>
            <Trophy size={24} color="#3b82f6" />
          </div>
          <div>
            <div style={{ color: '#64748b', fontSize: '13px' }}>TOTAL TEAMS</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{totalTeams}</div>
          </div>
        </div>

        {/* Card 5 */}
        <div className="glass-card" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
          <div style={{ background: 'rgba(251, 191, 36, 0.1)', padding: '12px', borderRadius: '8px' }}>
            <Coins size={24} color="#fbbf24" />
          </div>
          <div>
            <div style={{ color: '#64748b', fontSize: '13px' }}>TOTAL SPENT</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#fbbf24' }}>
              ₹{totalSpent.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))',
        gap: '30px'
      }}>
        
        {/* Chart 1: Team Spending */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '20px', color: '#94a3b8' }}>Team Budget Breakdown</h3>
          <div style={{ width: '100%', height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={teamBudgetData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)' }} />
                <Legend />
                <Bar dataKey="Spent" stackId="a" fill="#ef4444" />
                <Bar dataKey="Remaining" stackId="a" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Highest Selling Players */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '20px', color: '#94a3b8' }}>Highest Selling Players (₹)</h3>
          <div style={{ width: '100%', height: '300px' }}>
            {highestSelling.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={highestSelling} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis type="number" stroke="#94a3b8" />
                  <YAxis dataKey="name" type="category" stroke="#94a3b8" width={80} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)' }} />
                  <Legend />
                  <Bar dataKey="Price" fill="#f59e0b" name="Sold Price" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                No players sold yet in this event.
              </div>
            )}
          </div>
        </div>

        {/* Chart 3: Position Distribution */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '20px', color: '#94a3b8' }}>Players by Position</h3>
          <div style={{ width: '100%', height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={positionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {positionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Sold vs Unsold Status */}
        <div className="glass-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '20px', color: '#94a3b8' }}>Auction Status Ratio</h3>
          <div style={{ width: '100%', height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => {
                    let color = '#f59e0b'; // Available
                    if (entry.name === 'Sold') color = '#10b981';
                    if (entry.name === 'Unsold') color = '#ef4444';
                    return <Cell key={`cell-${index}`} fill={color} />;
                  })}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
