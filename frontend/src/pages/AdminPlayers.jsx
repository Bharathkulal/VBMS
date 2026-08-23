import React, { useState, useEffect } from 'react';
import { useEvent } from '../context/EventContext';
import { useAuth } from '../context/AuthContext';
import { Search, UserPlus, Edit2, Trash2, X, Upload } from 'lucide-react';

const AdminPlayers = () => {
  const { activeEvent } = useEvent();
  const { token } = useAuth();

  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    serialNumber: '',
    name: '',
    photo: '',
    age: '',
    gender: 'Male',
    height: '',
    weight: '',
    jerseyNumber: '',
    position: 'Outside Hitter',
    college: '',
    district: '',
    state: '',
    experience: '',
    previousTeam: '',
    achievements: '',
    matchesPlayed: 0,
    attackRating: 70,
    defenseRating: 70,
    blockingRating: 70,
    servingRating: 70,
    basePrice: 1000,
  });

  // Search & Filter State
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [positionFilter, setPositionFilter] = useState('');

  const fetchPlayers = async () => {
    if (!activeEvent) return;
    try {
      setLoading(true);
      const url = new URL('http://localhost:5000/api/players');
      url.searchParams.append('eventId', activeEvent._id);
      if (search) url.searchParams.append('search', search);
      if (statusFilter) url.searchParams.append('status', statusFilter);
      if (positionFilter) url.searchParams.append('position', positionFilter);

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setPlayers(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlayers();
  }, [activeEvent, statusFilter, positionFilter, token]);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchPlayers();
  };

  const handleOpenNew = () => {
    setEditingId(null);
    setFormData({
      serialNumber: '',
      name: '',
      photo: '',
      age: 20,
      gender: 'Male',
      height: '6\'0"',
      weight: '75 kg',
      jerseyNumber: 10,
      position: 'Outside Hitter',
      college: '',
      district: '',
      state: '',
      experience: '1 Year',
      previousTeam: '',
      achievements: '',
      matchesPlayed: 0,
      attackRating: 70,
      defenseRating: 70,
      blockingRating: 70,
      servingRating: 70,
      basePrice: 1000,
    });
    setError('');
    setSuccessMsg('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (player) => {
    setEditingId(player._id);
    setFormData({
      serialNumber: player.serialNumber,
      name: player.name,
      photo: player.photo || '',
      age: player.age,
      gender: player.gender || 'Male',
      height: player.height,
      weight: player.weight || '',
      jerseyNumber: player.jerseyNumber,
      position: player.position,
      college: player.college || '',
      district: player.district || '',
      state: player.state || '',
      experience: player.experience || '',
      previousTeam: player.previousTeam || '',
      achievements: player.achievements || '',
      matchesPlayed: player.matchesPlayed || 0,
      attackRating: player.attackRating || 0,
      defenseRating: player.defenseRating || 0,
      blockingRating: player.blockingRating || 0,
      servingRating: player.servingRating || 0,
      basePrice: player.basePrice || 0,
    });
    setError('');
    setSuccessMsg('');
    setIsModalOpen(true);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append('photo', file);

    try {
      const res = await fetch('http://localhost:5000/api/players/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: uploadData,
      });
      const data = await res.json();
      if (data.success) {
        setFormData({ ...formData, photo: data.url });
        setSuccessMsg('Photo uploaded successfully!');
      } else {
        setError(data.message || 'Image upload failed');
      }
    } catch (err) {
      setError('Connection to image server failed.');
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    // Precalculate Overall Rating
    const attack = Number(formData.attackRating);
    const defense = Number(formData.defenseRating);
    const blocking = Number(formData.blockingRating);
    const serving = Number(formData.servingRating);
    const overall = Math.round((attack + defense + blocking + serving) / 4);

    const payload = {
      ...formData,
      eventId: activeEvent._id,
      overallRating: overall,
    };

    try {
      const method = editingId ? 'PUT' : 'POST';
      const endpoint = editingId
        ? `http://localhost:5000/api/players/${editingId}`
        : 'http://localhost:5000/api/players';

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
        setSuccessMsg(editingId ? 'Player updated successfully!' : 'Player created successfully!');
        setTimeout(() => setIsModalOpen(false), 800);
        fetchPlayers();
      } else {
        setError(data.message || 'Saving player failed.');
      }
    } catch (err) {
      setError('Server request failed.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this player? This action cannot be undone.')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/players/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        fetchPlayers();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Top action row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '12px', flex: 1, maxWidth: '450px' }}>
          <input
            type="text"
            placeholder="Search by serial, name, college..."
            value={search}
            onChange={handleSearchChange}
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

          <button onClick={handleOpenNew} className="btn-primary">
            <UserPlus size={18} />
            <span>Add Player</span>
          </button>
        </div>
      </div>

      {/* Players List Grid/Table */}
      <div className="glass-card" style={{ overflowX: 'auto' }}>
        {loading ? (
          <div style={{ padding: '30px', textAlign: 'center', color: '#94a3b8' }}>Loading players list...</div>
        ) : players.length > 0 ? (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', color: '#94a3b8', fontSize: '13px' }}>
                <th style={{ padding: '16px' }}>SERIAL</th>
                <th style={{ padding: '16px' }}>PLAYER</th>
                <th style={{ padding: '16px' }}>POSITION</th>
                <th style={{ padding: '16px' }}>COLLEGE</th>
                <th style={{ padding: '16px' }}>JERSEY</th>
                <th style={{ padding: '16px' }}>RATING</th>
                <th style={{ padding: '16px' }}>BASE PRICE</th>
                <th style={{ padding: '16px' }}>STATUS</th>
                <th style={{ padding: '16px', textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {players.map((p) => (
                <tr key={p._id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.03)', fontSize: '14px' }}>
                  <td style={{ padding: '16px', fontWeight: 'bold', color: '#f59e0b' }}>#{p.serialNumber}</td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        background: 'rgba(255,255,255,0.05)',
                        overflow: 'hidden',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '1px solid rgba(255,255,255,0.1)'
                      }}>
                        {p.photo ? (
                          <img src={`http://localhost:5000${p.photo}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <span style={{ fontSize: '12px', fontWeight: 'bold' }}>{p.name.charAt(0)}</span>
                        )}
                      </div>
                      <div>
                        <div style={{ fontWeight: '600' }}>{p.name}</div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>Age {p.age} | {p.height}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}>{p.position}</td>
                  <td style={{ padding: '16px', color: '#94a3b8' }}>{p.college || '—'}</td>
                  <td style={{ padding: '16px' }}>#{p.jerseyNumber}</td>
                  <td style={{ padding: '16px', fontWeight: '600' }}>{p.overallRating} OVR</td>
                  <td style={{ padding: '16px' }}>₹{p.basePrice.toLocaleString()}</td>
                  <td style={{ padding: '16px' }}>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: '600',
                      background: p.status === 'SOLD' ? 'rgba(16, 185, 129, 0.1)' : p.status === 'UNSOLD' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                      color: p.status === 'SOLD' ? '#10b981' : p.status === 'UNSOLD' ? '#ef4444' : '#f59e0b'
                    }}>
                      {p.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      <button onClick={() => handleOpenEdit(p)} className="btn-secondary" style={{ padding: '6px 10px' }}>
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => handleDelete(p._id)} className="btn-secondary" style={{ padding: '6px 10px', color: '#ef4444' }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
            No players found. Add your first tournament candidate player profile!
          </div>
        )}
      </div>

      {/* Editor Modal */}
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
          zIndex: 1000,
          padding: '20px'
        }}>
          <div className="glass-card" style={{
            width: '100%',
            maxWidth: '750px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '30px',
            position: 'relative'
          }}>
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

            <h3 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px', color: '#f59e0b' }}>
              {editingId ? `Edit Player Profile: #${formData.serialNumber}` : 'Add New Volleyball Candidate'}
            </h3>

            {error && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#fca5a5', padding: '12px', borderRadius: '6px', marginBottom: '16px' }}>
                {error}
              </div>
            )}
            {successMsg && (
              <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid #10b981', color: '#a7f3d0', padding: '12px', borderRadius: '6px', marginBottom: '16px' }}>
                {successMsg}
              </div>
            )}

            <form onSubmit={handleFormSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>Serial Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 027"
                  value={formData.serialNumber}
                  onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                  className="input-field"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>Player Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Rahul Kumar"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                />
              </div>

              {/* Photo Upload system */}
              <div style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>Profile Photo</label>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <div style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '8px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden'
                  }}>
                    {formData.photo ? (
                      <img src={`http://localhost:5000${formData.photo}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <span style={{ fontSize: '10px', color: '#64748b' }}>No image</span>
                    )}
                  </div>
                  <label className="btn-secondary" style={{ fontSize: '13px', cursor: 'pointer', padding: '8px 12px' }}>
                    <Upload size={14} />
                    <span>Upload Picture</span>
                    <input type="file" onChange={handleFileUpload} accept="image/*" style={{ display: 'none' }} />
                  </label>
                  {formData.photo && (
                    <button type="button" onClick={() => setFormData({ ...formData, photo: '' })} style={{ background: 'transparent', border: 'none', color: '#ef4444', fontSize: '12px', cursor: 'pointer' }}>
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>Age</label>
                <input
                  type="number"
                  required
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
                  className="input-field"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>Playing Position</label>
                <select
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  className="input-field"
                >
                  <option value="Setter">Setter</option>
                  <option value="Outside Hitter">Outside Hitter</option>
                  <option value="Opposite">Opposite</option>
                  <option value="Middle Blocker">Middle Blocker</option>
                  <option value="Libero">Libero</option>
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>Height</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 6ft 1in"
                  value={formData.height}
                  onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                  className="input-field"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>Weight</label>
                <input
                  type="text"
                  placeholder="e.g. 78 kg"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                  className="input-field"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>Jersey Number</label>
                <input
                  type="number"
                  required
                  placeholder="10"
                  value={formData.jerseyNumber}
                  onChange={(e) => setFormData({ ...formData, jerseyNumber: Number(e.target.value) })}
                  className="input-field"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>Base Price (₹)</label>
                <input
                  type="number"
                  required
                  value={formData.basePrice}
                  onChange={(e) => setFormData({ ...formData, basePrice: Number(e.target.value) })}
                  className="input-field"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>College / Team Name</label>
                <input
                  type="text"
                  placeholder="ABC College"
                  value={formData.college}
                  onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                  className="input-field"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>Playing Experience</label>
                <input
                  type="text"
                  placeholder="e.g. 3 Years"
                  value={formData.experience}
                  onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                  className="input-field"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>District</label>
                <input
                  type="text"
                  placeholder="Udupi"
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  className="input-field"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>State</label>
                <input
                  type="text"
                  placeholder="Karnataka"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="input-field"
                />
              </div>

              <div style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>Achievements</label>
                <textarea
                  placeholder="Represented University team in Nationals"
                  value={formData.achievements}
                  onChange={(e) => setFormData({ ...formData, achievements: e.target.value })}
                  className="input-field"
                  style={{ minHeight: '60px', fontFamily: 'inherit' }}
                />
              </div>

              {/* Ratings Segment */}
              <div style={{ gridColumn: 'span 2', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '15px' }}>
                <h4 style={{ fontSize: '14px', color: '#f59e0b', marginBottom: '14px' }}>Volleyball Skill Ratings (Out of 100)</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '12px', color: '#94a3b8' }}>Attack: {formData.attackRating}</label>
                    <input type="range" min="1" max="100" value={formData.attackRating} onChange={(e) => setFormData({...formData, attackRating: Number(e.target.value)})} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '12px', color: '#94a3b8' }}>Defense: {formData.defenseRating}</label>
                    <input type="range" min="1" max="100" value={formData.defenseRating} onChange={(e) => setFormData({...formData, defenseRating: Number(e.target.value)})} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '12px', color: '#94a3b8' }}>Blocking: {formData.blockingRating}</label>
                    <input type="range" min="1" max="100" value={formData.blockingRating} onChange={(e) => setFormData({...formData, blockingRating: Number(e.target.value)})} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '12px', color: '#94a3b8' }}>Serving: {formData.servingRating}</label>
                    <input type="range" min="1" max="100" value={formData.servingRating} onChange={(e) => setFormData({...formData, servingRating: Number(e.target.value)})} />
                  </div>
                </div>
              </div>

              <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '10px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Profile
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminPlayers;
