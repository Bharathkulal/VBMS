import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { EventProvider } from './context/EventContext';

// Layouts
import AdminLayout from './layouts/AdminLayout';

// Pages
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import AdminImport from './pages/AdminImport';
import AdminPlayers from './pages/AdminPlayers';
import AdminTeams from './pages/AdminTeams';
import AdminEvents from './pages/AdminEvents';
import AdminAuctionHistory from './pages/AdminAuctionHistory';
import OperatorDashboard from './pages/OperatorDashboard';
import PresentationScreen from './pages/PresentationScreen';

// User side pages
import UserHome from './pages/UserHome';
import UserTeams from './pages/UserTeams';
import UserTeamDetail from './pages/UserTeamDetail';
import UserPlayers from './pages/UserPlayers';
import UserPlayerDetail from './pages/UserPlayerDetail';
import UserResults from './pages/UserResults';

// Shortcuts Dedicated View
const OperatorShortcuts = () => {
  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#030712',
      color: '#f8fafc',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '500px', padding: '30px' }}>
        <h2 style={{ fontSize: '22px', fontWeight: 'bold', color: '#f59e0b', marginBottom: '20px', textAlign: 'center' }}>
          Keyboard Operator Command Center Shortcuts
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '15px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
            <strong>ENTER</strong> <span>Load and Broadcast typed player serial number</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
            <strong>UP ARROW</strong> <span>Increment serial to previous candidate</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
            <strong>DOWN ARROW</strong> <span>Increment serial to next candidate</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
            <strong>ESC</strong> <span>Trigger HIDE SCREEN presentation state</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
            <strong>S</strong> <span>Open SOLD dialog box overlay</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
            <strong>U</strong> <span>Mark current player as UNSOLD</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
            <strong>R</strong> <span>Reset stage presentation screen to IDLE</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
            <strong>N</strong> <span>Direct focus cursor back into Serial Number input</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '8px' }}>
            <strong>F</strong> <span>Launch live stage presentation route</span>
          </div>
        </div>
        <button
          onClick={() => window.close()}
          className="btn-primary"
          style={{ width: '100%', marginTop: '30px', justifyContent: 'center' }}
        >
          Close Shortcuts Guide
        </button>
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <SocketProvider>
          <EventProvider>
            <Routes>
              {/* User Side Public Routes */}
              <Route path="/" element={<UserHome />} />
              <Route path="/public/teams" element={<UserTeams />} />
              <Route path="/public/teams/:id" element={<UserTeamDetail />} />
              <Route path="/public/players" element={<UserPlayers />} />
              <Route path="/public/players/:id" element={<UserPlayerDetail />} />
              <Route path="/public/results" element={<UserResults />} />

              {/* Public login bypass */}
              <Route path="/login" element={<Navigate to="/operator" replace />} />

              {/* Operator desks */}
              <Route path="/operator" element={<OperatorDashboard />} />
              <Route path="/operator/shortcuts" element={<OperatorShortcuts />} />

              {/* Live presentation channel */}
              <Route path="/presentation" element={<PresentationScreen />} />

              {/* Protected admin desks */}
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="import" element={<AdminImport />} />
                <Route path="players" element={<AdminPlayers />} />
                <Route path="players/new" element={<AdminPlayers />} /> {/* Modal will trigger easily */}
                <Route path="teams" element={<AdminTeams />} />
                <Route path="events" element={<AdminEvents />} />
                <Route path="auction-history" element={<AdminAuctionHistory />} />
              </Route>

              {/* Fallback routing */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </EventProvider>
        </SocketProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;

