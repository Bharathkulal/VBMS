import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useEvent } from '../context/EventContext';
import { Shield, Radio, Keyboard, Search, User, CheckCircle, AlertTriangle, Play, HelpCircle, Fullscreen } from 'lucide-react';

const OperatorDashboard = () => {
  const { user } = useAuth();
  const { socket, connected } = useSocket();
  const { activeEvent } = useEvent();
  const navigate = useNavigate();

  // State
  const [serialInput, setSerialInput] = useState('');
  const [currentPlayer, setCurrentPlayer] = useState(null);
  const [recentPlayers, setRecentPlayers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Sold Modal State
  const [isSoldModalOpen, setIsSoldModalOpen] = useState(false);
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [soldPrice, setSoldPrice] = useState('');
  const [soldError, setSoldError] = useState('');

  // Shortcuts Help Overlay Toggle
  const [showShortcutsHelp, setShowShortcutsHelp] = useState(false);

  // References
  const serialInputRef = useRef(null);
  const soldPriceInputRef = useRef(null);

  // Route protection
  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  // Load teams and initial states
  const fetchTeams = async () => {
    if (!activeEvent || !user) return;
    try {
      const res = await fetch(`http://localhost:5000/api/teams?eventId=${activeEvent._id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('vb_token')}` }
      });
      const data = await res.json();
      if (data.success) {
        setTeams(data.data);
        if (data.data.length > 0) {
          setSelectedTeamId(data.data[0]._id);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, [activeEvent, user]);

  // Join Room
  useEffect(() => {
    if (connected && socket && activeEvent) {
      socket.emit('JOIN_SESSION', activeEvent._id);
    }
  }, [connected, socket, activeEvent]);

  // Handle player fetch & show
  const showPlayerBySerial = async (serial) => {
    if (!activeEvent) return;
    setErrorMsg('');
    try {
      const res = await fetch(
        `http://localhost:5000/api/players/serial/${serial}?eventId=${activeEvent._id}`,
        {
          headers: { Authorization: `Bearer ${localStorage.getItem('vb_token')}` }
        }
      );
      const data = await res.json();
      if (data.success) {
        const player = data.data;
        setCurrentPlayer(player);

        // Add to recent queue
        setRecentPlayers((prev) => {
          const filtered = prev.filter((p) => p._id !== player._id);
          return [player, ...filtered].slice(0, 5);
        });

        // Broadcast to presentation
        if (socket && connected) {
          socket.emit('SHOW_PLAYER', { eventId: activeEvent._id, player });
        }
      } else {
        setErrorMsg(data.message || `Player #${serial} not found.`);
      }
    } catch (err) {
      setErrorMsg('Failed to query database.');
    }
  };

  // Keyboard Shortcuts Handler
  useEffect(() => {
    const handleKeyDown = (e) => {
      const isTyping =
        document.activeElement.tagName === 'INPUT' ||
        document.activeElement.tagName === 'TEXTAREA' ||
        document.activeElement.tagName === 'SELECT';

      // Shortcuts that work even when typing in serialInput
      if (e.key === 'Enter' && document.activeElement === serialInputRef.current) {
        e.preventDefault();
        if (serialInput.trim()) {
          showPlayerBySerial(serialInput.trim());
          setSerialInput('');
        }
        return;
      }

      // Shortcuts that work globally (e.g. Escape to close models or hide presentation)
      if (e.key === 'Escape') {
        e.preventDefault();
        if (isSoldModalOpen) {
          setIsSoldModalOpen(false);
          serialInputRef.current?.focus();
        } else {
          // Hide current presentation
          if (socket && connected && activeEvent) {
            socket.emit('HIDE_SCREEN', { eventId: activeEvent._id });
          }
        }
        return;
      }

      // Block normal shortcuts if user is typing in forms/inputs
      if (isTyping) return;

      const key = e.key.toLowerCase();

      switch (key) {
        case 'n': // Focus serial input
          e.preventDefault();
          serialInputRef.current?.focus();
          break;
        case 's': // Mark current player as SOLD
          e.preventDefault();
          if (currentPlayer) {
            setSoldError('');
            setSoldPrice(currentPlayer.basePrice || '');
            setIsSoldModalOpen(true);
            setTimeout(() => soldPriceInputRef.current?.focus(), 100);
          }
          break;
        case 'u': // Mark current player as UNSOLD
          e.preventDefault();
          if (currentPlayer) {
            handleMarkUnsold();
          }
          break;
        case 'r': // Reset presentation screen to idle
          e.preventDefault();
          handleResetPresentation();
          break;
        case 'arrowup': // Previous serial index
          e.preventDefault();
          cyclePlayer(-1);
          break;
        case 'arrowdown': // Next serial index
          e.preventDefault();
          cyclePlayer(1);
          break;
        case 'f': // Go fullscreen (for operator or presentations instructions)
          e.preventDefault();
          window.open('/presentation', '_blank');
          break;
        case 'h': // Toggle help
          e.preventDefault();
          setShowShortcutsHelp((prev) => !prev);
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [serialInput, currentPlayer, isSoldModalOpen, socket, connected, activeEvent]);

  // Next/Prev cycle helper
  const cyclePlayer = (direction) => {
    if (!currentPlayer) return;
    const currentNum = parseInt(currentPlayer.serialNumber, 10);
    if (isNaN(currentNum)) return;
    const nextNum = Math.max(1, currentNum + direction);
    showPlayerBySerial(nextNum.toString());
  };

  // Mark player sold API
  const handleMarkSoldSubmit = async (e) => {
    e.preventDefault();
    setSoldError('');

    if (!selectedTeamId || !soldPrice) {
      setSoldError('Team selection and sold price are required.');
      return;
    }

    const price = Number(soldPrice);
    if (price < 0) {
      setSoldError('Bid price cannot be negative.');
      return;
    }

    try {
      const res = await fetch('http://localhost:5000/api/auctions/sold', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('vb_token')}`,
        },
        body: JSON.stringify({
          playerId: currentPlayer._id,
          teamId: selectedTeamId,
          soldPrice: price,
        }),
      });

      const data = await res.json();

      if (data.success) {
        const teamObj = teams.find((t) => t._id === selectedTeamId);
        
        // Refresh player status locally
        setCurrentPlayer(data.data);

        // Update recently displayed log status
        setRecentPlayers((prev) =>
          prev.map((p) => (p._id === currentPlayer._id ? data.data : p))
        );

        // Broadcast sold status to presentation screen
        if (socket && connected && activeEvent) {
          socket.emit('PLAYER_SOLD', {
            eventId: activeEvent._id,
            player: data.data,
            team: teamObj,
            price: price,
          });
        }

        setIsSoldModalOpen(false);
        fetchTeams(); // Reload team remaining budgets
        serialInputRef.current?.focus();
      } else {
        setSoldError(data.message || 'Validation error failed.');
      }
    } catch (err) {
      setSoldError('Failed to process auction sale transaction.');
    }
  };

  // Mark player unsold API
  const handleMarkUnsold = async () => {
    if (!currentPlayer) return;
    try {
      const res = await fetch('http://localhost:5000/api/auctions/unsold', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('vb_token')}`,
        },
        body: JSON.stringify({ playerId: currentPlayer._id }),
      });

      const data = await res.json();
      if (data.success) {
        setCurrentPlayer(data.data);
        setRecentPlayers((prev) =>
          prev.map((p) => (p._id === currentPlayer._id ? data.data : p))
        );

        if (socket && connected && activeEvent) {
          socket.emit('PLAYER_UNSOLD', {
            eventId: activeEvent._id,
            player: data.data,
          });
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Hide Screen Socket Emit
  const handleHideScreen = () => {
    if (socket && connected && activeEvent) {
      socket.emit('HIDE_SCREEN', { eventId: activeEvent._id });
    }
  };

  // Reset presentation screen Socket Emit
  const handleResetPresentation = () => {
    if (socket && connected && activeEvent) {
      socket.emit('RESET_PRESENTATION', { eventId: activeEvent._id });
    }
  };

  // Demo mode simulation helper
  const [demoActive, setDemoActive] = useState(false);
  const demoIntervalRef = useRef(null);

  const startDemoMode = () => {
    if (!activeEvent) return;
    setDemoActive(true);
    let counter = 1;
    demoIntervalRef.current = setInterval(() => {
      showPlayerBySerial(counter.toString());
      counter = counter >= 50 ? 1 : counter + 1;
    }, 4500);
  };

  const stopDemoMode = () => {
    setDemoActive(false);
    if (demoIntervalRef.current) {
      clearInterval(demoIntervalRef.current);
    }
  };

  useEffect(() => {
    return () => {
      if (demoIntervalRef.current) clearInterval(demoIntervalRef.current);
    };
  }, []);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#030712', color: '#f8fafc', padding: '30px' }}>
      
      {/* Header */}
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingBottom: '20px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        marginBottom: '30px'
      }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: '800', letterSpacing: '0.5px' }}>STAGE OPERATOR CONSOLE</h2>
          <p style={{ fontSize: '13px', color: '#64748b' }}>
            Event: <strong style={{ color: '#f59e0b' }}>{activeEvent ? activeEvent.name : 'No Active Session'}</strong>
          </p>
        </div>

        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          {user?.role === 'ADMIN' && (
            <button onClick={() => navigate('/admin/dashboard')} className="btn-secondary" style={{ padding: '8px 12px', fontSize: '13px' }}>
              <Shield size={14} />
              <span>Admin Desk</span>
            </button>
          )}

          {/* Connection Badge */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: connected ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)',
            border: connected ? '1px solid rgba(16, 185, 129, 0.15)' : '1px solid rgba(239, 68, 68, 0.15)',
            padding: '8px 14px',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: '600',
            color: connected ? '#10b981' : '#ef4444'
          }}>
            <Radio size={14} className={connected ? 'glow-indicator' : ''} />
            <span>{connected ? '● LIVE CONNECTED' : '● OFFLINE'}</span>
          </div>

          <button onClick={() => setShowShortcutsHelp(true)} className="btn-secondary" style={{ padding: '8px 10px' }}>
            <Keyboard size={16} />
          </button>
        </div>
      </header>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '30px' }}>
        
        {/* Left Side: Serial entry & Display Control */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Direct Serial input */}
          <div className="glass-card" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '15px', color: '#94a3b8', fontWeight: '600' }}>SEARCH OR SELECT SERIAL NUMBER</h3>
            
            <div style={{ display: 'flex', gap: '16px' }}>
              <div style={{ position: 'relative', flex: 1 }}>
                <input
                  ref={serialInputRef}
                  type="text"
                  placeholder="Type Serial Number (e.g. 27)"
                  value={serialInput}
                  onChange={(e) => setSerialInput(e.target.value)}
                  className="input-field"
                  style={{ width: '100%', fontSize: '24px', padding: '16px 20px', fontWeight: 'bold', color: '#f59e0b' }}
                  autoFocus
                />
                <span style={{ position: 'absolute', right: '20px', top: '24px', fontSize: '12px', color: '#64748b' }}>
                  Press ENTER
                </span>
              </div>
              <button
                onClick={() => {
                  if (serialInput.trim()) {
                    showPlayerBySerial(serialInput.trim());
                    setSerialInput('');
                  }
                }}
                className="btn-primary"
                style={{ padding: '0 30px', fontSize: '18px' }}
              >
                SHOW PLAYER
              </button>
            </div>

            {errorMsg && (
              <div style={{ color: '#ef4444', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px' }}>
                <AlertTriangle size={14} />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          {/* Current Display Profile status */}
          <div className="glass-card" style={{ padding: '30px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '16px', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 'bold' }}>CURRENT ACTIVE SPOTLIGHT PLAYER</h3>
              {currentPlayer && (
                <span style={{
                  padding: '4px 10px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  fontWeight: '700',
                  background: currentPlayer.status === 'SOLD' ? 'rgba(16, 185, 129, 0.1)' : currentPlayer.status === 'UNSOLD' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                  color: currentPlayer.status === 'SOLD' ? '#10b981' : currentPlayer.status === 'UNSOLD' ? '#ef4444' : '#f59e0b'
                }}>
                  {currentPlayer.status}
                </span>
              )}
            </div>

            {currentPlayer ? (
              <div style={{ display: 'flex', gap: '24px' }}>
                
                {/* Photo */}
                <div style={{
                  width: '120px',
                  height: '140px',
                  borderRadius: '8px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden'
                }}>
                  {currentPlayer.photo ? (
                    <img src={`http://localhost:5000${currentPlayer.photo}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <User size={48} color="#64748b" />
                  )}
                </div>

                {/* Details */}
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '18px', color: '#f59e0b', fontWeight: 'bold' }}>PLAYER #{currentPlayer.serialNumber}</div>
                  <h4 style={{ fontSize: '28px', fontWeight: '800', marginTop: '4px' }}>{currentPlayer.name}</h4>
                  <p style={{ color: '#94a3b8', fontSize: '15px' }}>{currentPlayer.position} | Jersey #{currentPlayer.jerseyNumber}</p>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px', marginTop: '16px', fontSize: '13px', color: '#64748b' }}>
                    <div>College: <strong style={{ color: '#f8fafc' }}>{currentPlayer.college || '—'}</strong></div>
                    <div>OVR Rating: <strong style={{ color: '#f8fafc' }}>{currentPlayer.overallRating} OVR</strong></div>
                    <div>Base Price: <strong style={{ color: '#f8fafc' }}>₹{currentPlayer.basePrice.toLocaleString()}</strong></div>
                    {currentPlayer.status === 'SOLD' && (
                      <div style={{ gridColumn: 'span 2' }}>
                        Sold to: <strong style={{ color: '#10b981' }}>{currentPlayer.soldTeam?.name || '—'}</strong> for <strong style={{ color: '#10b981' }}>₹{currentPlayer.soldPrice.toLocaleString()}</strong>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            ) : (
              <div style={{ padding: '40px 0', textAlign: 'center', color: '#64748b' }}>
                No player currently on stage. Type a serial number and press enter.
              </div>
            )}

            {/* Action buttons */}
            {currentPlayer && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
                gap: '12px',
                marginTop: '30px',
                borderTop: '1px solid rgba(255,255,255,0.05)',
                paddingTop: '20px'
              }}>
                <button
                  onClick={() => {
                    setSoldError('');
                    setSoldPrice(currentPlayer.basePrice);
                    setIsSoldModalOpen(true);
                    setTimeout(() => soldPriceInputRef.current?.focus(), 100);
                  }}
                  className="btn-sold"
                  style={{ justifyContent: 'center' }}
                >
                  SOLD (S)
                </button>
                <button
                  onClick={handleMarkUnsold}
                  className="btn-unsold"
                  style={{ justifyContent: 'center' }}
                >
                  UNSOLD (U)
                </button>
                <button
                  onClick={handleHideScreen}
                  className="btn-secondary"
                  style={{ justifyContent: 'center' }}
                >
                  HIDE SCREEN (Esc)
                </button>
                <button
                  onClick={handleResetPresentation}
                  className="btn-secondary"
                  style={{ justifyContent: 'center' }}
                >
                  RESET (R)
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Live Projector Preview & Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Live Preview Monitor Screen */}
          <div className="glass-card" style={{ padding: '20px', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
            <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: '#f59e0b', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span>
              <span>LIVE PROJECTOR PREVIEW</span>
            </h4>
            
            {/* Projector mini view simulator */}
            <div style={{
              background: activeEvent?.primaryColor || '#0b0f19',
              aspectRatio: '16/9',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.05)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '12px',
              position: 'relative',
              overflow: 'hidden'
            }}>
              {currentPlayer ? (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: '10px', fontWeight: 'bold', color: '#f59e0b' }}>#{currentPlayer.serialNumber}</div>
                    <div style={{ fontSize: '9px', color: '#64748b' }}>{currentPlayer.position}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', margin: '8px 0' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '4px', background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                      {currentPlayer.photo && <img src={`http://localhost:5000${currentPlayer.photo}`} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                    </div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#f8fafc' }}>{currentPlayer.name}</div>
                      <div style={{ fontSize: '9px', color: '#94a3b8' }}>OVR: {currentPlayer.overallRating} | Base: ₹{currentPlayer.basePrice.toLocaleString()}</div>
                    </div>
                  </div>
                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '6px', display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: '#64748b' }}>
                    <span>{currentPlayer.college || 'No College'}</span>
                    <span style={{ color: currentPlayer.status === 'SOLD' ? '#10b981' : '#f59e0b', fontWeight: 'bold' }}>{currentPlayer.status}</span>
                  </div>
                </>
              ) : (
                <div style={{ margin: 'auto', textAlign: 'center', color: '#64748b', fontSize: '11px' }}>
                  Stage Projector is Idle
                </div>
              )}
            </div>
          </div>

          {/* Play screen quick link */}
          <div className="glass-card" style={{ padding: '24px', background: 'linear-gradient(135deg, rgba(59,130,246,0.1), rgba(139,92,246,0.05))', border: '1px solid rgba(59,130,246,0.2)' }}>
            <h4 style={{ fontSize: '15px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Play size={16} color="#60a5fa" />
              <span>LAUNCH PRESENTATION SCREEN</span>
            </h4>
            <p style={{ fontSize: '12px', color: '#94a3b8', margin: '8px 0 16px 0' }}>
              Open this route on the projector or secondary display monitor.
            </p>
            <button
              onClick={() => window.open('/presentation', '_blank')}
              className="btn-primary"
              style={{ width: '100%', background: 'linear-gradient(135deg, #3b82f6, #6366f1)', color: '#fff', justifyContent: 'center' }}
            >
              <Fullscreen size={16} />
              <span>Launch Display Channel (F)</span>
            </button>
          </div>

          {/* Recently Displayed queue */}
          <div className="glass-card" style={{ padding: '24px' }}>
            <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: '#94a3b8', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '10px', marginBottom: '12px' }}>
              RECENT STAGE CANDIDATES
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {recentPlayers.length > 0 ? (
                recentPlayers.map((p) => (
                  <div
                    key={p._id}
                    onClick={() => showPlayerBySerial(p.serialNumber)}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 12px',
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid rgba(255,255,255,0.04)',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      transition: 'background 0.1s'
                    }}
                  >
                    <div>
                      <span style={{ fontWeight: 'bold', color: '#f59e0b', marginRight: '8px' }}>#{p.serialNumber}</span>
                      <span style={{ fontSize: '13px' }}>{p.name}</span>
                    </div>
                    <span style={{
                      fontSize: '10px',
                      fontWeight: '700',
                      color: p.status === 'SOLD' ? '#10b981' : p.status === 'UNSOLD' ? '#ef4444' : '#f59e0b'
                    }}>
                      {p.status}
                    </span>
                  </div>
                ))
              ) : (
                <div style={{ fontSize: '12px', color: '#64748b', textAlign: 'center', padding: '10px 0' }}>
                  No recent selections.
                </div>
              )}
            </div>
          </div>

          {/* Demo Mode / Testing Mode */}
          <div className="glass-card" style={{ padding: '24px' }}>
            <h4 style={{ fontSize: '14px', fontWeight: 'bold', color: '#94a3b8', marginBottom: '10px' }}>
              PRESENTATION DRILL / TEST MODE
            </h4>
            <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '16px' }}>
              Simulates switching candidates to test transition animations before the event begins.
            </p>
            {demoActive ? (
              <button onClick={stopDemoMode} className="btn-unsold" style={{ width: '100%', justifyContent: 'center' }}>
                STOP PRESENTATION DEMO
              </button>
            ) : (
              <button onClick={startDemoMode} className="btn-secondary" style={{ width: '100%', justifyContent: 'center', color: '#f59e0b', borderColor: 'rgba(245, 158, 11, 0.2)' }}>
                START AUTOPILOT DEMO
              </button>
            )}
          </div>

        </div>

      </div>

      {/* SOLD Transaction Dialog/Modal */}
      {isSoldModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(3, 7, 18, 0.85)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '420px', padding: '30px', position: 'relative' }}>
            <button onClick={() => setIsSoldModalOpen(false)} style={{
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

            <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#10b981', marginBottom: '20px' }}>
              Finalize Bid: SOLD Player #{currentPlayer?.serialNumber}
            </h3>

            {soldError && (
              <div style={{
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid #ef4444',
                color: '#fca5a5',
                padding: '10px',
                borderRadius: '6px',
                fontSize: '13px',
                marginBottom: '16px'
              }}>
                {soldError}
              </div>
            )}

            <form onSubmit={handleMarkSoldSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>Acquiring Team</label>
                <select
                  value={selectedTeamId}
                  onChange={(e) => setSelectedTeamId(e.target.value)}
                  className="input-field"
                  required
                >
                  {teams.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.name} (Budget: ₹{t.remainingBudget.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '13px', color: '#94a3b8' }}>Sold Price (₹)</label>
                <input
                  ref={soldPriceInputRef}
                  type="number"
                  required
                  placeholder="Enter bidding price"
                  value={soldPrice}
                  onChange={(e) => setSoldPrice(e.target.value)}
                  className="input-field"
                  style={{ fontSize: '20px', fontWeight: 'bold' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '10px' }}>
                <button type="button" onClick={() => setIsSoldModalOpen(false)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-sold">
                  Confirm Sale (Enter)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Help Panel */}
      {showShortcutsHelp && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(3, 7, 18, 0.85)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '480px', padding: '30px', position: 'relative' }}>
            <button onClick={() => setShowShortcutsHelp(false)} style={{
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

            <h3 style={{ fontSize: '18px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px', color: '#f59e0b', marginBottom: '20px' }}>
              <Keyboard size={20} />
              <span>Keyboard Operator Shortcuts</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
                <strong>ENTER</strong>
                <span style={{ color: '#94a3b8' }}>Load and Broadcast Serial Input</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
                <strong>UP ARROW</strong>
                <span style={{ color: '#94a3b8' }}>Previous Player Profile</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
                <strong>DOWN ARROW</strong>
                <span style={{ color: '#94a3b8' }}>Next Player Profile</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
                <strong>ESC</strong>
                <span style={{ color: '#94a3b8' }}>Hide Presentation Screen Overlay</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
                <strong>S</strong>
                <span style={{ color: '#94a3b8' }}>Open SOLD Dialog</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
                <strong>U</strong>
                <span style={{ color: '#94a3b8' }}>Mark current player as UNSOLD</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
                <strong>R</strong>
                <span style={{ color: '#94a3b8' }}>Reset Presentation screen</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
                <strong>N</strong>
                <span style={{ color: '#94a3b8' }}>Focus Serial Number input</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
                <strong>F</strong>
                <span style={{ color: '#94a3b8' }}>Open live presentation route</span>
              </div>
            </div>

            <button onClick={() => setShowShortcutsHelp(false)} className="btn-primary" style={{ width: '100%', marginTop: '24px', justifyContent: 'center' }}>
              Dismiss Helper
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default OperatorDashboard;
