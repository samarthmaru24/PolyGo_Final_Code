import { Clock, MapPin, Navigation, CheckCircle2, BellRing } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function Dashboard({ trips, setTrips, user }) {
  const getStatusBadge = (status) => {
    switch(status) {
      case 'Pending Assignment': return <span className="badge badge-warning">Pending</span>;
      case 'Assigned': return <span className="badge badge-info bg-blue-100 text-blue-700">Assigned</span>;
      case 'In Progress': return <span className="badge badge-info bg-indigo-100 text-indigo-700">In Progress</span>;
      case 'Completed': return <span className="badge badge-success">Completed</span>;
      default: return <span className="badge badge-info">{status}</span>;
    }
  };

  const simulateUpdate = () => {
    setTrips(prev => {
      const activeTrip = prev.find(t => t.status === 'Assigned' && t.user === user?.name);
      if (activeTrip) {
        return prev.map(t => t.id === activeTrip.id ? { ...t, eta: '5 mins away (Arriving Soon)' } : t);
      }
      return prev;
    });
  };

  return (
    <div className="animate-fade-in flex-col gap-6 flex">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Welcome back, {user?.name || 'User'}</h1>
          <p style={{ color: 'var(--text-muted)' }}>Here's an overview of your inter-mobility trips.</p>
        </div>
        <div className="flex gap-4">
          {user?.role === 'Employee' && trips.some(t => t.status === 'Assigned' && t.user === user.name) && (
            <button onClick={simulateUpdate} className="btn btn-outline flex items-center gap-2">
              <BellRing size={16} className="text-amber-500" /> Simulate Live Push
            </button>
          )}
          <Link to="/new" className="btn btn-primary">
            <Navigation size={18} /> Book New Trip
          </Link>
        </div>
      </div>

      <div className="card-grid">
        <div className="glass-panel p-6 flex flex-col justify-center">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-12 rounded-full flex items-center justify-center bg-blue-50 text-blue-600">
              <Navigation size={24} />
            </div>
            <div>
              <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{trips.length}</div>
              <div style={{ color: 'var(--text-muted)' }}>Total Trips</div>
            </div>
          </div>
        </div>
        <div className="glass-panel p-6 flex flex-col justify-center">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-12 rounded-full flex items-center justify-center bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{trips.filter(t => t.status === 'Completed').length}</div>
              <div style={{ color: 'var(--text-muted)' }}>Completed Trips</div>
            </div>
          </div>
        </div>
        <div className="glass-panel p-6 flex flex-col justify-center">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-12 rounded-full flex items-center justify-center bg-amber-50 text-amber-600">
              <Clock size={24} />
            </div>
            <div>
              <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{trips.filter(t => t.status !== 'Completed').length}</div>
              <div style={{ color: 'var(--text-muted)' }}>Active / Pending</div>
            </div>
          </div>
        </div>
      </div>

      <h2 className="mt-6 mb-4">Recent Trips</h2>
      <div className="glass-panel flex-col flex" style={{ overflow: 'hidden' }}>
        {trips.length === 0 ? (
          <div className="p-6 text-center text-slate-400">No trips found. Book a new trip to get started.</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.02)' }}>
                <th className="p-4">Trip ID</th>
                <th className="p-4">Date & Time</th>
                <th className="p-4">Route & ETA</th>
                <th className="p-4">Status</th>
                <th className="p-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {trips.map(trip => (
                <tr key={trip.id} style={{ borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                  <td className="p-4 font-mono text-sm">{trip.id}</td>
                  <td className="p-4">
                    <div style={{ fontWeight: 600 }}>{trip.date}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{trip.time}</div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-2 h-2 rounded-full bg-blue-500"></div> {trip.pickup}
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500"></div> {trip.drop}
                    </div>
                    {trip.eta && trip.status !== 'Completed' && (
                      <div className="text-xs font-semibold text-blue-600 bg-blue-50 inline-block px-2 py-1 rounded border border-blue-100">
                        ⏳ ETA: {trip.eta}
                      </div>
                    )}
                  </td>
                  <td className="p-4">{getStatusBadge(trip.status)}</td>
                  <td className="p-4">
                    <Link to="/tracking" className="btn btn-outline" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                      <MapPin size={16} /> Track
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
