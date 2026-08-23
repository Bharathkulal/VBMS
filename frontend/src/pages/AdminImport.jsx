import React, { useState } from 'react';
import { useEvent } from '../context/EventContext';
import { useAuth } from '../context/AuthContext';
import { Upload, Check, AlertCircle, Save, Edit, Trash2 } from 'lucide-react';

const AdminImport = () => {
  const { activeEvent } = useEvent();
  const { token } = useAuth();

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [extractedPlayers, setExtractedPlayers] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Editing state
  const [editIndex, setEditIndex] = useState(-1);
  const [editData, setEditData] = useState({});

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError('');
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a PPTX file.');
      return;
    }
    if (!activeEvent) {
      setError('No active event config selected. Set up an event first.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    const formData = new FormData();
    formData.append('pptx', file);

    try {
      const res = await fetch('http://localhost:5000/api/players/import-pptx', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await res.json();
      if (result.success) {
        setExtractedPlayers(result.data);
        setSuccess(`Successfully parsed ${result.count} player slides! Review them below.`);
      } else {
        setError(result.message || 'Error occurred while parsing the presentation.');
      }
    } catch (err) {
      setError('Could not connect to parsing server.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartEdit = (index, player) => {
    setEditIndex(index);
    setEditData({ ...player });
  };

  const handleSaveEdit = () => {
    const updated = [...extractedPlayers];
    updated[editIndex] = { ...editData };
    setExtractedPlayers(updated);
    setEditIndex(-1);
  };

  const handleDeleteItem = (index) => {
    setExtractedPlayers(extractedPlayers.filter((_, idx) => idx !== index));
  };

  const handleSaveToDatabase = async () => {
    if (!activeEvent) return;
    setError('');
    setSuccess('');

    try {
      const res = await fetch('http://localhost:5000/api/players/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          eventId: activeEvent._id,
          players: extractedPlayers,
        }),
      });

      const result = await res.json();
      if (result.success) {
        setSuccess(`Successfully imported and registered ${result.count} players into ${activeEvent.name}!`);
        setExtractedPlayers([]);
        setFile(null);
      } else {
        setError(result.message || 'Failed to save players to MongoDB.');
      }
    } catch (err) {
      setError('Database save failed.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="glass-card" style={{ padding: '30px' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#f59e0b', marginBottom: '10px' }}>
          Volleyball Player Presentation (.pptx) Upload
        </h3>
        <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '20px' }}>
          Upload the tournament team player showcase slide deck. The system will read slide segments, guess names, villages/colleges, positions, and extract player profile images.
        </p>

        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#fca5a5', padding: '12px', borderRadius: '6px', marginBottom: '16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid #10b981', color: '#a7f3d0', padding: '12px', borderRadius: '6px', marginBottom: '16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
            <Check size={16} />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleUpload} style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <input
            type="file"
            accept=".pptx"
            onChange={handleFileChange}
            className="input-field"
            style={{ padding: '8px' }}
          />
          <button type="submit" disabled={loading} className="btn-primary">
            <Upload size={18} />
            <span>{loading ? 'Processing deck...' : 'Upload & Read Slides'}</span>
          </button>
        </form>
      </div>

      {extractedPlayers.length > 0 && (
        <div className="glass-card" style={{ padding: '30px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold' }}>Import Verification & Review Panel</h3>
            <button onClick={handleSaveToDatabase} className="btn-sold">
              <Save size={18} />
              <span>Save {extractedPlayers.length} Players to Database</span>
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {extractedPlayers.map((player, idx) => (
              <div
                key={idx}
                style={{
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                  padding: '16px',
                  borderRadius: '8px',
                  display: 'flex',
                  gap: '20px',
                  alignItems: 'center',
                }}
              >
                {/* Extracted photo */}
                <div
                  style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '6px',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    overflow: 'hidden',
                  }}
                >
                  {player.photo ? (
                    <img
                      src={`http://localhost:5000${player.photo}`}
                      alt=""
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', color: '#64748b' }}>
                      ?
                    </div>
                  )}
                </div>

                {editIndex === idx ? (
                  /* Edit form */
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '12px', flex: 1 }}>
                    <input
                      type="text"
                      value={editData.serialNumber}
                      onChange={(e) => setEditData({ ...editData, serialNumber: e.target.value })}
                      className="input-field"
                      placeholder="Serial"
                    />
                    <input
                      type="text"
                      value={editData.name}
                      onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                      className="input-field"
                      placeholder="Name"
                    />
                    <input
                      type="text"
                      value={editData.college}
                      onChange={(e) => setEditData({ ...editData, college: e.target.value })}
                      className="input-field"
                      placeholder="Village/College"
                    />
                    <select
                      value={editData.position}
                      onChange={(e) => setEditData({ ...editData, position: e.target.value })}
                      className="input-field"
                    >
                      <option value="Setter">Setter</option>
                      <option value="Outside Hitter">Outside Hitter</option>
                      <option value="Opposite">Opposite</option>
                      <option value="Middle Blocker">Middle Blocker</option>
                      <option value="Libero">Libero</option>
                    </select>
                    <input
                      type="number"
                      value={editData.basePrice}
                      onChange={(e) => setEditData({ ...editData, basePrice: Number(e.target.value) })}
                      className="input-field"
                      placeholder="Base Price"
                    />
                  </div>
                ) : (
                  /* Details display */
                  <div style={{ display: 'flex', justifyContent: 'space-between', flex: 1, alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 'bold', color: '#f59e0b', fontSize: '15px' }}>
                        #{player.serialNumber} — {player.name}
                      </div>
                      <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
                        Village: {player.college} | Role: {player.position} | Price: ₹{player.basePrice.toLocaleString()}
                      </div>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div style={{ display: 'flex', gap: '8px' }}>
                  {editIndex === idx ? (
                    <button onClick={handleSaveEdit} className="btn-secondary" style={{ padding: '6px 12px' }}>
                      Save
                    </button>
                  ) : (
                    <button onClick={() => handleStartEdit(idx, player)} className="btn-secondary" style={{ padding: '6px 10px' }}>
                      <Edit size={14} />
                    </button>
                  )}
                  <button onClick={() => handleDeleteItem(idx)} className="btn-secondary" style={{ padding: '6px 10px', color: '#ef4444' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminImport;
