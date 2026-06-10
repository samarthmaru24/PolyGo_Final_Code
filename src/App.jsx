import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { Car, MapPin, User, LayoutDashboard, ClipboardList, Shield, LogOut, Bell, ShieldAlert, Search } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { useAuth } from './context/AuthContext';

// Pages
import Dashboard from './pages/Dashboard';
import NewTrip from './pages/NewTrip';
import Supervisor from './pages/Supervisor';
import Tracking from './pages/Tracking';
import Security from './pages/Security';
import Driver from './pages/Driver';
import Login from './pages/Login';
import Admin from './pages/Admin';
import ResetPassword from './pages/ResetPassword';
import SsoCallback from './pages/SsoCallback';

function Navigation() {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return null; // Don't show nav if not logged in

  const navStyles = `
    .enterprise-nav {
      height: 72px;
      background: var(--nav-bg, #ffffff);
      border-bottom: 1px solid var(--nav-border, #e2e8f0);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 2rem;
      position: sticky;
      top: 0;
      z-index: 1000;
      box-shadow: 0 1px 2px rgba(0,0,0,0.03);
    }

    .nav-center {
      display: flex;
      height: 100%;
      gap: 2rem;
    }

    .nav-item {
      display: flex;
      align-items: center;
      color: var(--nav-text, #475569);
      font-weight: 600;
      font-size: 0.9rem;
      text-decoration: none;
      position: relative;
      height: 100%;
      transition: color 0.2s ease;
      gap: 0.4rem;
    }

    .nav-item:hover {
      color: #10b981;
    }

    .nav-item::after {
      content: '';
      position: absolute;
      bottom: -1px;
      left: 0;
      right: 0;
      height: 3px;
      background: #10b981;
      transform: scaleX(0);
      transition: transform 0.2s ease;
      border-top-left-radius: 3px;
      border-top-right-radius: 3px;
    }

    .nav-item:hover::after,
    .nav-item.active::after {
      transform: scaleX(1);
    }

    .nav-item.active {
      color: #10b981;
    }

    .nav-right {
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }

    .nav-icon-btn {
      color: var(--nav-icon-color, #64748b);
      background: none;
      border: none;
      cursor: pointer;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: color 0.2s;
    }

    .nav-icon-btn:hover {
      color: var(--nav-icon-hover, #1e293b);
    }

    .nav-icon-dot {
      position: absolute;
      top: -2px;
      right: -2px;
      width: 8px;
      height: 8px;
      background: #ef4444;
      border-radius: 50%;
      border: 2px solid #ffffff;
    }

    .ent-profile-chip {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.35rem 0.75rem;
      border-radius: 99px;
      border: 1px solid transparent;
      cursor: pointer;
      transition: background 0.2s, border 0.2s;
    }

    .ent-profile-chip:hover {
      background: var(--nav-chip-hover, #f8fafc);
      border-color: var(--nav-border, #e2e8f0);
    }

    .ent-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: #10b981;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.8rem;
      font-weight: bold;
      position: relative;
    }

    .status-dot {
      position: absolute;
      bottom: 0;
      right: 0;
      width: 10px;
      height: 10px;
      background: #22c55e;
      border: 2px solid white;
      border-radius: 50%;
    }
  `;

  return (
    <>
      <style>{navStyles}</style>
      <nav className="enterprise-nav animate-fade-in">
        <div className="flex items-center gap-3 w-48">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-emerald-600">
            <Car size={18} color="white" />
          </div>
          <h2 className="font-bold text-xl" style={{ margin: 0, letterSpacing: '-0.02em', color: 'var(--text-light)' }}>PolyGo</h2>
        </div>

        <div className="nav-center hidden md:flex">
          {user.role !== 'Driver' && (
            <Link to="/" className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}>
              Dashboard
            </Link>
          )}

          {(user.role === 'Employee' || user.role === 'Admin') && (
            <Link to="/new" className={`nav-item ${location.pathname === '/new' ? 'active' : ''}`}>
              Trips
            </Link>
          )}

          {(user.role === 'Employee' || user.role === 'Supervisor' || user.role === 'Admin') && (
            <Link to="/tracking" className={`nav-item ${location.pathname === '/tracking' ? 'active' : ''}`}>
              Live Tracking
            </Link>
          )}

          {(user.role === 'Supervisor' || user.role === 'Admin') && (
            <Link to="/supervisor" className={`nav-item ${location.pathname === '/supervisor' ? 'active' : ''}`}>
              Fleet
            </Link>
          )}

          {(user.role === 'Admin' || user.role === 'Security') && (
            <Link to="/admin" className={`nav-item ${location.pathname === '/admin' ? 'active' : ''}`}>
              Administration
            </Link>
          )}
        </div>

        <div className="nav-right w-48 justify-end">
          <button className="nav-icon-btn">
            <Search size={18} />
          </button>
          <button className="nav-icon-btn">
            <Bell size={18} />
            <div className="nav-icon-dot"></div>
          </button>

          <div className="ent-profile-chip hidden lg:flex">
            <div className="flex flex-col items-end">
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-light)', lineHeight: '1.2' }}>
                {user.fullName || user.name}
              </span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{user.role}</span>
            </div>
            <div className="ent-avatar">
              {user.profilePhoto ? (
                <img src={user.profilePhoto} alt="Profile" className="w-full h-full rounded-full object-cover" />
              ) : (
                <User size={16} />
              )}
              <div className="status-dot"></div>
            </div>
          </div>
          <button
            onClick={logout}
            className="nav-icon-btn hover:text-red-600 ml-1"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </nav>
    </>
  );
}

// Protected Route Component
function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="p-12 text-center">Loading authentication...</div>;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="glass-panel p-8 text-center animate-fade-in">
        <Shield size={48} className="mx-auto mb-4 text-red-500" />
        <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
        <p className="text-slate-500">You do not have permission to view this page.</p>
        <Link to="/" className="btn btn-primary mt-6 inline-flex">Return to Dashboard</Link>
      </div>
    );
  }

  return children;
}

function App() {
  const { user } = useAuth();

  // Master Fleet Data
  const [fleet, setFleet] = useState({
    vehicles: [
      { id: 'V-1', name: 'MH 12 AB 1234 (Sedan)' },
      { id: 'V-2', name: 'MH 14 XY 9876 (SUV)' }
    ],
    drivers: [
      { id: 'D-1', name: 'Ramesh Kumar (9876543210)' },
      { id: 'D-2', name: 'Suresh Singh (8765432109)' }
    ]
  });

  const [employees, setEmployees] = useState([
    { id: 'E-1', name: 'Vishnu', email: 'vishnu@company.com', department: 'IT Department' },
    { id: 'E-2', name: 'Priya', email: 'priya@company.com', department: 'HR Department' },
    { id: 'E-3', name: 'Rahul', email: 'rahul@polygo.com', department: 'Sales' }
  ]);

  // Mock Global State
  const [trips, setTrips] = useState([
    {
      id: 'TRP-1042',
      user: 'Vishnu',
      purpose: 'Client Meeting',
      date: '2026-05-12',
      time: '10:00 AM',
      pickup: 'Connaught Place, New Delhi',
      drop: 'Gurgaon, Haryana',
      persons: 2,
      status: 'Pending Assignment',
      driver: null,
      vehicle: null,
      eta: '15 mins away (Approaching Pickup)'
    }
  ]);

  const prevTripsRef = useRef(trips);

  useEffect(() => {
    if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    if (!user) return;

    trips.forEach(trip => {
      const prevTrip = prevTripsRef.current.find(t => t.id === trip.id);
      if (prevTrip) {
        if (user.role === 'Employee' && (trip.user === user.name || trip.user === user.fullName)) {
          if (prevTrip.status !== trip.status || prevTrip.eta !== trip.eta) {

            let notifTitle = `PolyGo: Trip ${trip.id}`;
            let notifBody = '';

            if (trip.status === 'Assigned') notifBody = `Cab Assigned. ETA: ${trip.eta}`;
            else if (trip.status === 'Driver Arrived') notifBody = 'Your cab has arrived at the pickup location!';
            else if (trip.status === 'In Progress') notifBody = `Trip started! ETA to destination: ${trip.eta}`;
            else if (trip.status === 'Completed') notifBody = 'Trip completed successfully!';
            else notifBody = `Status changed to ${trip.status}`;

            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification(notifTitle, { body: notifBody });
            }
            toast.custom((t) => (
              <div className={`max-w-md w-full bg-white shadow-lg rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5 ${t.visible ? 'animate-fade-in' : 'opacity-0'}`}>
                <div className="flex-1 w-0 p-4">
                  <div className="flex items-start">
                    <div className="flex-shrink-0 pt-0.5">
                      <Car className="h-10 w-10 text-blue-500 p-2 bg-blue-50 rounded-full" />
                    </div>
                    <div className="ml-3 flex-1">
                      <p className="text-sm font-medium text-gray-900">Live Update: {trip.id}</p>
                      <p className="mt-1 text-sm text-gray-500">{notifBody}</p>
                    </div>
                  </div>
                </div>
              </div>
            ), { duration: 5000 });
          }
        }
      }
    });

    prevTripsRef.current = trips;
  }, [trips, user]);

  return (
    <Router>
      <div className="app-container" style={{ maxWidth: '100%', padding: '0', background: 'var(--body-bg, #f8fafc)' }}>
        <Toaster position="top-right" />
        <Navigation />
        <main className="flex-col flex">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/sso/callback" element={<SsoCallback />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            <Route path="/" element={
              <ProtectedRoute allowedRoles={['Admin', 'Employee', 'Supervisor', 'Security']}>
                <Dashboard trips={trips} setTrips={setTrips} user={user} />
              </ProtectedRoute>
            } />

            <Route path="/driver" element={
              <ProtectedRoute allowedRoles={['Driver']}>
                <Driver trips={trips} setTrips={setTrips} user={user} />
              </ProtectedRoute>
            } />

            <Route path="/new" element={
              <ProtectedRoute allowedRoles={['Employee', 'Admin']}>
                <NewTrip setTrips={setTrips} user={user} />
              </ProtectedRoute>
            } />

            <Route path="/supervisor" element={
              <ProtectedRoute allowedRoles={['Supervisor', 'Admin']}>
                <Supervisor
                  trips={trips}
                  setTrips={setTrips}
                  fleet={fleet}
                  setFleet={setFleet}
                  employees={employees}
                  setEmployees={setEmployees}
                />
              </ProtectedRoute>
            } />

            <Route path="/security" element={
              <ProtectedRoute allowedRoles={['Security', 'Admin']}>
                <Security trips={trips} setTrips={setTrips} />
              </ProtectedRoute>
            } />

            <Route path="/tracking" element={
              <ProtectedRoute allowedRoles={['Employee', 'Supervisor', 'Admin']}>
                <Tracking trips={trips} setTrips={setTrips} user={user} />
              </ProtectedRoute>
            } />

            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <Admin />
              </ProtectedRoute>
            } />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
