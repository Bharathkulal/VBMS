import React, { useState, useEffect } from 'react';
import { useEvent } from '../context/EventContext';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit2, Trash2, X, Play, ShieldAlert } from 'lucide-react';

const AdminEvents = () => {
  const { activeEvent, refreshActiveEvent } = useEvent();
  const { token } = useAuth();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    logo: '',
    primaryColor: '#0b0f19',
    secondaryColor: '#f59e0b',
    venue: '',
    description: '',
    startingBudget: 100000,
    status: 'DRAFT',
  });

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:5000/api/events', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setEvents(data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [token]);

  const handleOpenNew = () => {
    setEditingId(null);
    setFormData({
      name: '',
      logo: '',
      primaryColor: '#0b0f19',
      secondaryColor: '#f59e0b',
      venue: '',
      description: '',
      startingBudget: 100000,
      status: 'DRAFT',
    });
    setError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (eventItem) => {
    setEditingId(eventItem._id);
    setFormData({
      name: eventItem.name,
      logo: eventItem.logo || '',
      primaryColor: eventItem.primaryColor || '#0b0f19',
      secondaryColor: eventItem.secondaryColor || '#f59e0b',
      venue: eventItem.venue || '',
      description: eventItem.description || '',
      startingBudget: eventItem.startingBudget,
      status: eventItem.status,
    });
    setError('');
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const method = editingId ? 'PUT' : 'POST';
      const endpoint = editingId
        ? `http://localhost:5000/api/events/${editingId}`
        : 'http://localhost:5000/api/events';

      const res = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        fetchEvents();
        refreshActiveEvent();
      } else {
        setError(data.message || 'Saving event failed');
      }
    } catch (err) {
      setError('Server request failed.');
    }
  };

  const handleActivate = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/events/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: 'LIVE' }),
      });
      const data = await res.json();
      if (data.success) {
        fetchEvents();
        refreshActiveEvent();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event? This deletes all associated data.')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/events/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        fetchEvents();
        refreshActiveEvent();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '18px', fontWeight: 'bold' }}>Tournaments & Events</h3>
        <button onClick={handleOpenNew} className="btn-primary">
          <Plus size={18} />
          <span>New Event</span>
        </button>
      </div>

      {loading ? (
        <div style={{ color: '#94a3b8' }}>Loading events list...</div>
      ) : events.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {events.map((ev) => (
            <div key={ev._id} className="glass-card" style={{
              padding: '24px',
              borderLeft: ev.status === 'LIVE' ? '6px solid #10b981' : '6px solid rgba(255,255,255,0.1)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '20px'
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <h4 style={{ fontSize: '18px', fontWeight: 'bold' }}>{ev.name}</h4>
                  <span style={{
                    fontSize: '11px',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    fontWeight: '600',
                    background: ev.status === 'LIVE' ? 'rgba(16, 185, 129, 0.1)' : ev.status === 'READY' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255,255,255,0.05)',
                    color: ev.status === 'LIVE' ? '#10b981' : ev.status === 'READY' ? '#3b82f6' : '#94a3b8'
                  }}>
                    {ev.status}
                  </span>
                </div>
                <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '6px' }}>Venue: {ev.venue || 'TBD'} | Date: {new Date(ev.date).toLocaleDateString()}</p>
                <p style={{ color: '#64748b', fontSize: '13px', marginTop: '4px' }}>{ev.description || 'No description provided.'}</p>
              </div>

              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                {ev.status !== 'LIVE' && (
                  <button onClick={() => handleActivate(ev._id)} className="btn-secondary" style={{
                    background: 'rgba(16, 185, 129, 0.1)',
                    color: '#10b981',
                    border: '1px solid rgba(16, 185, 129, 0.2)'
                  }}>
                    <Play size={14} />
                    <span>Go Live</span>
                  </button>
                )}
                <button onClick={() => handleOpenEdit(ev)} className="btn-secondary">
                  <Edit2 size={14} />
                </button>
                <button onClick={() => handleDelete(ev._id)} className="btn-secondary" style={{ color: '#ef4444' }}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-card" style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
          No tournament configurations found. Create an event to run the presentation display.
        </div>
      )}

      {/* Event Form Modal */}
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
          <div className="glass-card" style={{ width: '100%', maxWidth: '500px', padding: '30px', position: 'relative' }}>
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
              {editingId ? 'Edit Event Config' : 'Create New Event'}
            </h3>

            {error && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#fca5a5', padding: '10px', borderRadius: '6px', marginBottom: '16px' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>Event Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. VolleyBid Championship 2026"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>Venue Location</label>
                <input
                  type="text"
                  placeholder="Kanteerava Arena, Bangalore"
                  value={formData.venue}
                  onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                  className="input-field"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>Team Starting Budget (₹)</label>
                <input
                  type="number"
                  required
                  value={formData.startingBudget}
                  onChange={(e) => setFormData({ ...formData, startingBudget: Number(e.target.value) })}
                  className="input-field"
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>Description</label>
                <textarea
                  placeholder="Event details..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input-field"
                  style={{ minHeight: '60px', fontFamily: 'inherit' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="input-field"
                >
                  <option value="DRAFT">DRAFT</option>
                  <option value="READY">READY</option>
                  <option value="LIVE">LIVE</option>
                  <option value="COMPLETED">COMPLETED</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '10px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Event
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};

export default AdminEvents;
