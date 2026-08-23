import React from 'react';
import { Link, useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEvent } from '../context/EventContext';
import { LayoutDashboard, Users, Trophy, CalendarDays, History, LogOut, Radio, HelpCircle, FileSpreadsheet } from 'lucide-react';

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const { activeEvent } = useEvent();
  const navigate = useNavigate();
  const location = useLocation();

  // Route protection
  React.useEffect(() => {
    if (!user) {
      navigate('/login');
    } else if (user.role !== 'ADMIN') {
      navigate('/operator');
    }
  }, [user, navigate]);

  if (!user || user.role !== 'ADMIN') {
    return <div style={{ padding: '20px', color: '#fff' }}>Loading Admin Workspace...</div>;
  }

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Import PPTX', path: '/admin/import', icon: FileSpreadsheet },
    { name: 'Players', path: '/admin/players', icon: Users },
    { name: 'Teams', path: '/admin/teams', icon: Trophy },
    { name: 'Events', path: '/admin/events', icon: CalendarDays },
    { name: 'Auction History', path: '/admin/auction-history', icon: History },
  ];


  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#030712' }}>
      {/* Sidebar */}
      <aside style={{
        width: '260px',
        backgroundColor: '#070a13',
        borderRight: '1px solid rgba(255, 255, 255, 0.05)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '24px 16px',
        position: 'fixed',
        height: '100vh'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0 8px' }}>
            <span style={{
              background: '#f59e0b',
              width: '32px',
              height: '32px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold',
              color: '#000'
            }}>VB</span>
            <span className="text-metallic" style={{ fontWeight: '800', letterSpacing: '1px', fontSize: '18px' }}>
              VOLLEYBID
            </span>
          </div>

          {/* Nav List */}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    color: isActive ? '#f59e0b' : '#94a3b8',
                    textDecoration: 'none',
                    fontWeight: isActive ? '600' : '400',
                    backgroundColor: isActive ? 'rgba(245, 158, 11, 0.08)' : 'transparent',
                    borderLeft: isActive ? '3px solid #f59e0b' : '3px solid transparent',
                    transition: 'all 0.2s'
                  }}
                >
                  <Icon size={18} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Footer / Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Active Event badge */}
          {activeEvent && (
            <div style={{
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid rgba(255, 255, 255, 0.05)',
              padding: '12px',
              borderRadius: '8px',
              fontSize: '12px'
            }}>
              <div style={{ color: '#64748b', fontSize: '11px', marginBottom: '4px' }}>ACTIVE EVENT</div>
              <div style={{ color: '#f59e0b', fontWeight: '600', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                {activeEvent.name}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button
              onClick={() => navigate('/operator')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                width: '100%',
                padding: '10px 14px',
                borderRadius: '6px',
                background: 'rgba(59, 130, 246, 0.1)',
                color: '#60a5fa',
                border: '1px solid rgba(59, 130, 246, 0.2)',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: '500'
              }}
            >
              <Radio size={16} />
              <span>Operator Panel</span>
            </button>

            <button
              onClick={logout}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                width: '100%',
                padding: '10px 14px',
                borderRadius: '6px',
                background: 'transparent',
                color: '#ef4444',
                border: '1px solid transparent',
                cursor: 'pointer',
                fontSize: '13px'
              }}
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main style={{ marginLeft: '260px', width: 'calc(100% - 260px)', minHeight: '100vh', padding: '40px' }}>
        <header style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '32px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
          paddingBottom: '20px'
        }}>
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: '700' }}>Admin Control Center</h2>
            <p style={{ color: '#64748b', fontSize: '14px' }}>Manage players, teams, and live presentation channels.</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <span style={{ fontSize: '13px', color: '#94a3b8' }}>Logged in as: <strong>{user.name}</strong></span>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.05)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold',
              color: '#f59e0b',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              {user.name.charAt(0)}
            </div>
          </div>
        </header>

        {/* Content Outlet */}
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
