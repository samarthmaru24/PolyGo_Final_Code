import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { Car, MapPin, User, LayoutDashboard, ClipboardList, Shield, LogOut, Bell, ShieldAlert } from 'lucide-react';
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

function Navigation() {
  const { user, logout } = useAuth();
  const location = useLocation();
  
  if (!user) return null; // Don't show nav if not logged in

  return (
    <nav className="glass-panel nav-bar animate-fade-in">
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'var(--primary)' }}>
          <Car size={24} color="white" />
        </div>
        <h2 className="text-gradient font-bold text-2xl" style={{ margin: 0 }}>PolyGo</h2>
      </div>
      
      <div className="nav-links">
        {user.role !== 'Driver' && (
          <Link to="/" className={`nav-link flex items-center gap-2 ${location.pathname === '/' ? 'active' : ''}`}>
            <LayoutDashboard size={18} /> Dashboard
          </Link>
        )}
        
        {/* Only show 'Book Trip' for regular employees or admins */}
        {(user.role === 'Employee' || user.role === 'Admin') && (
          <Link to="/new" className={`nav-link flex items-center gap-2 ${location.pathname === '/new' ? 'active' : ''}`}>
            <ClipboardList size={18} /> Book Trip
          </Link>
        )}

        {/* Live Map accessible by Employee, Supervisor, and Admin */}
        {(user.role === 'Employee' || user.role === 'Supervisor' || user.role === 'Admin') && (
          <Link to="/tracking" className={`nav-link flex items-center gap-2 ${location.pathname === '/tracking' ? 'active' : ''}`}>
            <MapPin size={18} /> Live Map
          </Link>
        )}

        {/* Supervisor Access Only */}
        {(user.role === 'Supervisor') && (
          <Link to="/supervisor" className={`nav-link flex items-center gap-2 ${location.pathname === '/supervisor' ? 'active' : ''}`}>
            <User size={18} /> Supervisor
          </Link>
        )}

        {/* Security Access Only */}
        {(user.role === 'Security') && (
          <Link to="/security" className={`nav-link flex items-center gap-2 ${location.pathname === '/security' ? 'active' : ''}`}>
            <Shield size={18} /> Security
          </Link>
        )}

        {/* Driver Access Only */}
        {(user.role === 'Driver') && (
          <Link to="/driver" className={`nav-link flex items-center gap-2 ${location.pathname === '/driver' ? 'active' : ''}`}>
            <Car size={18} /> Driver App
          </Link>
        )}

        {/* Admin Access Only */}
        {(user.role === 'Admin') && (
          <Link to="/admin" className={`nav-link flex items-center gap-2 ${location.pathname === '/admin' ? 'active' : ''}`}>
            <ShieldAlert size={18} /> Admin Panel
          </Link>
        )}
      </div>
      
      <div className="flex items-center gap-4">
        <div className="text-right hidden md:block">
          <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{user.fullName || user.name} ({user.role})</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user.department}</div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200 text-slate-500 relative cursor-pointer">
            {user.profilePhoto ? (
              <img src={user.profilePhoto} alt="Profile" className="w-full h-full rounded-full object-cover" />
            ) : (
              <User size={20} />
            )}
          </div>
          <button 
            onClick={logout}
            className="btn btn-outline p-2 ml-2 text-slate-400 hover:text-red-600 hover:border-red-600/50"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </nav>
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
      <div className="app-container">
        <Toaster position="top-right" />
        <Navigation />
        <main className="flex-col gap-6 flex">
          <Routes>
            <Route path="/login" element={<Login />} />
            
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
