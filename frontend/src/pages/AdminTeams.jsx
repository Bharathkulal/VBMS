import React, { useState, useEffect } from 'react';
import { useEvent } from '../context/EventContext';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit2, Trash2, X, Trophy } from 'lucide-react';

const AdminTeams = () => {
  const { activeEvent } = useEvent();
  const { token } = useAuth();

  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    logo: '',
    colorCode: '#3b82f6',
    captainOrOwner: '',
    initialBudget: 100000,
  });

  const fetchTeams = async () => {
    if (!activeEvent) return;
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:5000/api/teams?eventId=${activeEvent._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setTeams(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, [activeEvent, token]);

  const handleOpenNew = () => {
    setEditingId(null);
    setFormData({
      name: '',
      logo: '',
      colorCode: '#3b82f6',
      captainOrOwner: '',
      initialBudget: activeEvent ? activeEvent.startingBudget : 100000,
    });
    setError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (team) => {
    setEditingId(team._id);
    setFormData({
      name: team.name,
      logo: team.logo || '',
      colorCode: team.colorCode,
      captainOrOwner: team.captainOrOwner || '',
      initialBudget: team.initialBudget,
    });
    setError('');
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      ...formData,
      eventId: activeEvent._id,
    };

    try {
      const method = editingId ? 'PUT' : 'POST';
      const endpoint = editingId
        ? `http://localhost:5000/api/teams/${editingId}`
        : 'http://localhost:5000/api/teams';

      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        fetchTeams();
      } else {
        setError(data.message || 'Saving team failed');
      }
    } catch (err) {
      setError('Server request failed.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this team? All player purchases associated with this team will lose their team mapping.')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/teams/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        fetchTeams();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 'bold' }}>Teams Configuration</h3>
        <button onClick={handleOpenNew} className="btn-primary">
          <Plus size={18} />
          <span>Add Team</span>
        </button>
      </div>

      {loading ? (
        <div style={{ color: '#94a3b8' }}>Loading teams list...</div>
      ) : teams.length > 0 ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '20px'
        }}>
          {teams.map((team) => (
            <div key={team._id} className="glass-card" style={{
              padding: '24px',
              borderTop: `6px solid ${team.colorCode}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '16px'
            }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <h4 style={{ fontSize: '20px', fontWeight: 'bold' }}>{team.name}</h4>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button onClick={() => handleOpenEdit(team)} className="btn-secondary" style={{ padding: '6px 8px' }}>
                      <Edit2 size={12} />
                    </button>
                    <button onClick={() => handleDelete(team._id)} className="btn-secondary" style={{ padding: '6px 8px', color: '#ef4444' }}>
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
                <p style={{ color: '#64748b', fontSize: '13px', marginTop: '4px' }}>Captain/Owner: {team.captainOrOwner || 'Not Assigned'}</p>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '12px',
                  marginTop: '20px',
                  background: 'rgba(255,255,255,0.02)',
                  padding: '12px',
                  borderRadius: '6px'
                }}>
                  <div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>SPENT BUDGET</div>
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#ef4444' }}>
                      ₹{team.totalSpent.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>REMAINING</div>
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#10b981' }}>
                      ₹{team.remainingBudget.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div style={{ fontSize: '12px', color: '#94a3b8', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px', marginBottom: '8px' }}>
                  PURCHASED PLAYERS ({team.purchasedPlayers?.length || 0})
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', maxHeight: '100px', overflowY: 'auto' }}>
                  {team.purchasedPlayers && team.purchasedPlayers.length > 0 ? (
                    team.purchasedPlayers.map((player) => (
                      <span key={player._id} style={{
                        fontSize: '11px',
                        padding: '3px 8px',
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: '4px',
                        color: '#f8fafc'
                      }}>
                        #{player.serialNumber} {player.name}
                      </span>
                    ))
                  ) : (
                    <span style={{ fontSize: '12px', color: '#64748b' }}>No players bought yet.</span>
                  )}
                </div>
              </div>

            </div>
          ))}
        </div>
      ) : (
        <div className="glass-card" style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>
          No teams registered. Create team groups to begin the volleyball player auction bidding.
        </div>
      )}

      {/* Team Form Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(3, 7, 18, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '450px', padding: '30px', position: 'relative' }}>
            <button onClick={() => setIsModalOpen(false)} style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer'
            }}>
              <X size={20} />
            </button>

            <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px', color: '#f59e0b' }}>
              {editingId ? 'Edit Team details' : 'Add New Volleyball Team'}
            </h3>

            {error && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#fca5a5', padding: '10px', borderRadius: '6px', marginBottom: '16px' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>Team Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bangalore Blasters"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>Captain / Owner</label>
                <input
                  type="text"
                  placeholder="Owner name"
                  value={formData.captainOrOwner}
                  onChange={(e) => setFormData({ ...formData, captainOrOwner: e.target.value })}
                  className="input-field"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>Initial Budget (₹)</label>
                <input
                  type="number"
                  required
                  value={formData.initialBudget}
                  onChange={(e) => setFormData({ ...formData, initialBudget: Number(e.target.value) })}
                  className="input-field"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>Brand Color</label>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <input
                    type="color"
                    value={formData.colorCode}
                    onChange={(e) => setFormData({ ...formData, colorCode: e.target.value })}
                    style={{
                      border: 'none',
                      background: 'none',
                      width: '40px',
                      height: '40px',
                      cursor: 'pointer'
                    }}
                  />
                  <input
                    type="text"
                    value={formData.colorCode}
                    onChange={(e) => setFormData({ ...formData, colorCode: e.target.value })}
                    className="input-field"
                    style={{ flex: 1 }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '10px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Team
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};

export default AdminTeams;
