import React, { useState, useEffect } from 'react';
import { useSocket } from '../context/SocketContext';
import { useEvent } from '../context/EventContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Gavel, Sparkles, HelpCircle, Monitor } from 'lucide-react';

const PresentationScreen = () => {
  const { socket, connected } = useSocket();
  const { activeEvent } = useEvent();

  // Screen States: 'IDLE', 'PLAYER', 'SOLD', 'UNSOLD', 'HIDDEN'
  const [screenState, setScreenState] = useState('IDLE');
  const [player, setPlayer] = useState(null);
  
  // Sold metadata
  const [soldTeam, setSoldTeam] = useState(null);
  const [soldPrice, setSoldPrice] = useState(0);

  // Fullscreen helper state
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!socket || !activeEvent) return;

    // Join room
    socket.emit('JOIN_SESSION', activeEvent._id);

    // Socket listeners
    socket.on('RECEIVE_SHOW_PLAYER', (playerData) => {
      setPlayer(playerData);
      setScreenState('PLAYER');
    });

    socket.on('RECEIVE_PLAYER_SOLD', (data) => {
      setPlayer(data.player);
      setSoldTeam(data.team);
      setSoldPrice(data.price);
      setScreenState('SOLD');
    });

    socket.on('RECEIVE_PLAYER_UNSOLD', (data) => {
      setPlayer(data.player);
      setScreenState('UNSOLD');
    });

    socket.on('RECEIVE_HIDE_SCREEN', () => {
      setScreenState('HIDDEN');
    });

    socket.on('RECEIVE_RESET_PRESENTATION', () => {
      setPlayer(null);
      setScreenState('IDLE');
    });

    return () => {
      socket.off('RECEIVE_SHOW_PLAYER');
      socket.off('RECEIVE_PLAYER_SOLD');
      socket.off('RECEIVE_PLAYER_UNSOLD');
      socket.off('RECEIVE_HIDE_SCREEN');
      socket.off('RECEIVE_RESET_PRESENTATION');
    };
  }, [socket, activeEvent]);

  // Request fullscreen browser hook
  const toggleFullscreen = () => {
    const element = document.documentElement;
    if (!document.fullscreenElement) {
      element.requestFullscreen().then(() => setIsFullscreen(true)).catch(err => console.error(err));
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false));
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  if (!activeEvent) {
    return (
      <div style={{
        height: '100vh',
        backgroundColor: '#030712',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#94a3b8'
      }}>
        Waiting for active auction event session config...
      </div>
    );
  }

  // Render different states
  return (
    <div className="presentation-container" style={{
      backgroundColor: activeEvent.primaryColor || '#030712',
    }}>
      
      {/* Floating control helper for setup */}
      <div className="no-print" style={{
        position: 'absolute',
        top: '20px',
        right: '20px',
        zIndex: 100,
        display: 'flex',
        gap: '10px'
      }}>
        <button
          onClick={toggleFullscreen}
          style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            color: '#94a3b8',
            padding: '8px 12px',
            borderRadius: '6px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '12px'
          }}
        >
          <Monitor size={14} />
          <span>{isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}</span>
        </button>
      </div>

      {/* HEADER: Event Branding bar */}
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '2px solid rgba(255,255,255,0.03)',
        paddingBottom: '20px',
        zIndex: 10
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
            width: '38px',
            height: '38px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 10px rgba(245, 158, 11, 0.2)'
          }}>
            <Trophy size={20} color="#000" />
          </div>
          <div>
            <h1 className="text-metallic" style={{ fontSize: '20px', fontWeight: '800', letterSpacing: '1px' }}>
              {activeEvent.name}
            </h1>
            <p style={{ color: '#64748b', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '2px' }}>
              {activeEvent.venue}
            </p>
          </div>
        </div>

        {/* Live indicator (subtle stage design, no red alert lights) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#94a3b8' }}>
          <span style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: connected ? '#10b981' : '#64748b',
            boxShadow: connected ? '0 0 10px #10b981' : 'none'
          }} />
          <span style={{ fontWeight: '600', letterSpacing: '1px' }}>LIVE BROADCAST</span>
        </div>
      </header>

      {/* CORE DISPLAY WORKSPACE AREA */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        zIndex: 5
      }}>
        <AnimatePresence mode="wait">
          
          {/* IDLE STATE */}
          {screenState === 'IDLE' && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.5 }}
              style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}
            >
              <div style={{
                background: 'radial-gradient(circle, rgba(245, 158, 11, 0.1) 0%, transparent 70%)',
                width: '180px',
                height: '180px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                animation: 'pulse-glow 2.5s infinite ease-in-out'
              }}>
                <Trophy size={80} color="#f59e0b" style={{ filter: 'drop-shadow(0 0 15px rgba(245, 158, 11, 0.3))' }} />
              </div>
              <h2 className="text-gold-metallic" style={{ fontSize: '32px', fontWeight: '800', letterSpacing: '2px' }}>
                VOLLEYBID PLAYER AUCTION
              </h2>
              <p style={{
                color: '#94a3b8',
                fontSize: '18px',
                letterSpacing: '4px',
                animation: 'pulse-glow 2s infinite ease-in-out'
              }}>
                WAITING FOR NEXT CANDIDATE...
              </p>
            </motion.div>
          )}

          {/* HIDDEN STATE */}
          {screenState === 'HIDDEN' && (
            <motion.div
              key="hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ textAlign: 'center' }}
            >
              <h2 className="text-metallic" style={{ fontSize: '36px', fontWeight: '800', letterSpacing: '3px', opacity: 0.3 }}>
                {activeEvent.name}
              </h2>
            </motion.div>
          )}

          {/* PLAYER DISPLAY STATE */}
          {screenState === 'PLAYER' && player && (
            <motion.div
              key={`player-${player.serialNumber}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              style={{
                width: '100%',
                maxWidth: '1100px',
                display: 'grid',
                gridTemplateColumns: '1fr 1.6fr',
                gap: '40px',
                alignItems: 'center'
              }}
            >
              
              {/* Left Column: Player Photo Profile Box */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.15 }}
                className="glass-card"
                style={{
                  height: '460px',
                  borderRadius: '16px',
                  border: '1px solid rgba(255,255,255,0.06)',
                  overflow: 'hidden',
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(2, 6, 23, 0.4)'
                }}
              >
                {/* Big serial overlay badge */}
                <div style={{
                  position: 'absolute',
                  top: '20px',
                  left: '20px',
                  background: 'rgba(0,0,0,0.6)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  padding: '6px 16px',
                  borderRadius: '30px',
                  color: '#f59e0b',
                  fontWeight: '800',
                  fontSize: '18px',
                  boxShadow: '0 4px 15px rgba(0,0,0,0.5)',
                  letterSpacing: '1px'
                }}>
                  NO. {player.serialNumber}
                </div>

                {player.photo ? (
                  <img
                    src={`http://localhost:5000${player.photo}`}
                    alt={player.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '100px',
                      height: '100px',
                      borderRadius: '50%',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '36px',
                      fontWeight: 'bold',
                      color: '#f59e0b'
                    }}>
                      {player.name.charAt(0)}
                    </div>
                  </div>
                )}

                {/* Status bottom bar */}
                {player.status !== 'AVAILABLE' && (
                  <div style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    padding: '12px',
                    textAlign: 'center',
                    background: player.status === 'SOLD' ? 'rgba(16, 185, 129, 0.9)' : 'rgba(239, 68, 68, 0.9)',
                    fontWeight: 'bold',
                    letterSpacing: '2px',
                    fontSize: '16px'
                  }}>
                    {player.status}
                  </div>
                )}
              </motion.div>

              {/* Right Column: Player Stats & Details */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    style={{
                      color: '#f59e0b',
                      fontSize: '18px',
                      fontWeight: '800',
                      letterSpacing: '3px',
                      textTransform: 'uppercase'
                    }}
                  >
                    {player.position}
                  </motion.div>

                  <motion.h2
                    initial={{ opacity: 0, x: -25 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-metallic"
                    style={{ fontSize: '54px', fontWeight: '800', lineHeight: 1.1, marginTop: '4px' }}
                  >
                    {player.name}
                  </motion.h2>
                </div>

                {/* Primary specs row */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  style={{
                    display: 'flex',
                    gap: '24px',
                    borderTop: '1px solid rgba(255,255,255,0.06)',
                    borderBottom: '1px solid rgba(255,255,255,0.06)',
                    padding: '16px 0'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>HEIGHT</div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#f8fafc' }}>{player.height}</div>
                  </div>
                  <div style={{ width: '1px', backgroundColor: 'rgba(255,255,255,0.05)' }} />
                  <div>
                    <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>AGE</div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#f8fafc' }}>{player.age} Yrs</div>
                  </div>
                  <div style={{ width: '1px', backgroundColor: 'rgba(255,255,255,0.05)' }} />
                  <div>
                    <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>JERSEY NO.</div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#f8fafc' }}>#{player.jerseyNumber}</div>
                  </div>
                  <div style={{ width: '1px', backgroundColor: 'rgba(255,255,255,0.05)' }} />
                  <div>
                    <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase' }}>COLLEGE / TEAM</div>
                    <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#fbbf24' }}>{player.college || 'No Varsity'}</div>
                  </div>
                </motion.div>

                {/* Overall Rating & Skill Progress bars */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '30px', alignItems: 'center' }}>
                  {/* Rating Circle */}
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.35 }}
                    style={{
                      height: '140px',
                      background: 'radial-gradient(circle, rgba(245, 158, 11, 0.08) 0%, rgba(0,0,0,0.3) 100%)',
                      border: '2px solid rgba(245, 158, 11, 0.25)',
                      borderRadius: '12px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 8px 30px rgba(0,0,0,0.3)'
                    }}
                  >
                    <div style={{ fontSize: '46px', fontWeight: '900', color: '#f59e0b', lineHeight: 1 }}>
                      {player.overallRating}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b', fontWeight: '800', letterSpacing: '2px', marginTop: '4px' }}>
                      OVERALL RATING
                    </div>
                  </motion.div>

                  {/* Skill Progress Stats */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
                  >
                    {[
                      { label: 'ATTACK', value: player.attackRating },
                      { label: 'DEFENSE', value: player.defenseRating },
                      { label: 'BLOCKING', value: player.blockingRating },
                      { label: 'SERVING', value: player.servingRating }
                    ].map((stat) => (
                      <div key={stat.label}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94a3b8', marginBottom: '2px' }}>
                          <span style={{ fontWeight: 'bold' }}>{stat.label}</span>
                          <span style={{ fontWeight: 'bold' }}>{stat.value}/100</span>
                        </div>
                        <div style={{ height: '6px', background: 'rgba(255,255,255,0.03)', borderRadius: '3px', overflow: 'hidden' }}>
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${stat.value}%` }}
                            transition={{ duration: 0.6, delay: 0.5 }}
                            style={{ height: '100%', background: 'linear-gradient(90deg, #f59e0b, #fbbf24)', borderRadius: '3px' }}
                          />
                        </div>
                      </div>
                    ))}
                  </motion.div>
                </div>

                {/* Base price footer */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45 }}
                  style={{
                    marginTop: '10px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'rgba(255,255,255,0.02)',
                    padding: '14px 20px',
                    borderRadius: '8px',
                    border: '1px solid rgba(255,255,255,0.04)'
                  }}
                >
                  <span style={{ fontSize: '13px', color: '#64748b' }}>BASE PRICE</span>
                  <span style={{ fontSize: '22px', fontWeight: 'bold', color: '#f8fafc' }}>
                    ₹{player.basePrice.toLocaleString()}
                  </span>
                </motion.div>

              </div>
            </motion.div>
          )}

          {/* SOLD ANNOUNCEMENT OVERLAY STATE */}
          {screenState === 'SOLD' && player && (
            <motion.div
              key="sold-overlay"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.5, type: 'spring' }}
              style={{
                width: '100%',
                maxWidth: '750px',
                textAlign: 'center',
                zIndex: 50,
                position: 'relative'
              }}
            >
              <div className="glass-card" style={{
                padding: '40px',
                border: '2px solid rgba(16, 185, 129, 0.4)',
                boxShadow: 'var(--shadow-sold)',
                position: 'relative',
                overflow: 'hidden',
                background: 'rgba(3, 20, 10, 0.8)'
              }}>
                {/* Visual sparkles/gavel background reflections */}
                <div style={{
                  position: 'absolute',
                  top: '-40px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '200px',
                  height: '200px',
                  background: 'radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)',
                  pointerEvents: 'none'
                }} />

                {/* Hammer/Auction visual */}
                <div className="animate-hammer" style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: '#10b981',
                  color: '#fff',
                  width: '80px',
                  height: '80px',
                  borderRadius: '50%',
                  marginBottom: '20px',
                  boxShadow: '0 0 25px rgba(16, 185, 129, 0.5)'
                }}>
                  <Gavel size={40} />
                </div>

                <h1 style={{
                  fontSize: '72px',
                  fontWeight: '900',
                  color: '#10b981',
                  letterSpacing: '6px',
                  lineHeight: 1
                }}>
                  SOLD!
                </h1>

                <h3 className="text-metallic" style={{ fontSize: '32px', fontWeight: '800', marginTop: '20px' }}>
                  {player.name}
                </h3>
                <p style={{ color: '#94a3b8', fontSize: '16px', letterSpacing: '1px' }}>
                  PLAYER #{player.serialNumber} | {player.position}
                </p>

                <div style={{
                  margin: '30px auto 0 auto',
                  maxWidth: '450px',
                  borderTop: '1px solid rgba(255,255,255,0.06)',
                  paddingTop: '24px'
                }}>
                  <div style={{ fontSize: '12px', color: '#64748b', letterSpacing: '2px', marginBottom: '8px' }}>
                    ACQUIRED BY
                  </div>
                  <h2 style={{
                    fontSize: '36px',
                    fontWeight: '800',
                    color: soldTeam?.colorCode || '#fff'
                  }}>
                    {soldTeam?.name || 'TBD'}
                  </h2>
                  <div style={{
                    fontSize: '40px',
                    fontWeight: 'bold',
                    color: '#fbbf24',
                    marginTop: '10px'
                  }}>
                    ₹{soldPrice.toLocaleString()}
                  </div>
                </div>

              </div>
            </motion.div>
          )}

          {/* UNSOLD STATE */}
          {screenState === 'UNSOLD' && player && (
            <motion.div
              key="unsold-overlay"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              transition={{ duration: 0.4 }}
              style={{
                width: '100%',
                maxWidth: '650px',
                textAlign: 'center',
                zIndex: 50
              }}
            >
              <div className="glass-card" style={{
                padding: '40px',
                border: '2px solid rgba(239, 68, 68, 0.4)',
                boxShadow: 'var(--shadow-unsold)',
                background: 'rgba(24, 4, 4, 0.8)'
              }}>
                <h1 style={{
                  fontSize: '56px',
                  fontWeight: '900',
                  color: '#ef4444',
                  letterSpacing: '4px'
                }}>
                  UNSOLD
                </h1>

                <h3 className="text-metallic" style={{ fontSize: '28px', fontWeight: '800', marginTop: '16px' }}>
                  {player.name}
                </h3>
                <p style={{ color: '#94a3b8', fontSize: '14px', letterSpacing: '1px', marginBottom: '20px' }}>
                  PLAYER #{player.serialNumber} | {player.position}
                </p>

                <div style={{
                  borderTop: '1px solid rgba(255,255,255,0.06)',
                  paddingTop: '20px',
                  color: '#64748b',
                  fontSize: '14px'
                }}>
                  This candidate remains available for review in secondary bid phases.
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* FOOTER: Event Branding & Venue */}
      <footer style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTop: '2px solid rgba(255,255,255,0.03)',
        paddingTop: '20px',
        fontSize: '12px',
        color: '#64748b',
        zIndex: 10
      }}>
        <div>
          <span>VolleyBid Stage Presentation Engine v1.0.0</span>
        </div>
        <div>
          <span>Powered by Socket.IO Real-time Sync</span>
        </div>
      </footer>

    </div>
  );
};

export default PresentationScreen;
