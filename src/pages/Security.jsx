import { useState } from 'react';
import { Shield, ArrowRight, ArrowLeft } from 'lucide-react';

export default function Security({ trips, setTrips }) {
  const [logs, setLogs] = useState({});

  const outTrips = trips.filter(t => t.status === 'Assigned');
  const returnTrips = trips.filter(t => t.status === 'In Progress');

  const handleOutEntry = (tripId) => {
    const data = logs[tripId] || {};
    if (!data.kmOut) {
      alert('Please enter Initial KM Reading.');
      return;
    }

    setTrips(prev => prev.map(trip => {
      if (trip.id === tripId) {
        return {
          ...trip,
          status: 'In Progress',
          kmOut: parseFloat(data.kmOut),
          fuelEntry: data.fuelEntry || 'Full'
        };
      }
      return trip;
    }));

    alert(`Vehicle dispatched. GPS tracking activated for trip ${tripId}.`);
  };

  const handleReturnEntry = (tripId) => {
    const trip = trips.find(t => t.id === tripId);
    const data = logs[tripId] || {};
    if (!data.kmIn) {
      alert('Please enter Return KM Reading.');
      return;
    }

    const kmIn = parseFloat(data.kmIn);
    if (kmIn < trip.kmOut) {
      alert('Return KM cannot be less than Initial KM.');
      return;
    }

    setTrips(prev => prev.map(trip => {
      if (trip.id === tripId) {
        return {
          ...trip,
          status: 'Completed',
          kmIn: kmIn,
          kmUsed: kmIn - trip.kmOut
        };
      }
      return trip;
    }));

    alert(`Vehicle returned. Trip ${tripId} marked as Complete.`);
  };

  const handleChange = (tripId, field, value) => {
    setLogs(prev => ({
      ...prev,
      [tripId]: {
        ...(prev[tripId] || {}),
        [field]: value
      }
    }));
  };

  return (
    <div className="animate-fade-in flex-col gap-6 flex">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Security Gate Station</h1>
          <p style={{ color: 'var(--text-muted)' }}>Log vehicle OUT and IN entries.</p>
        </div>
        <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
          <Shield className="text-slate-400" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Out Entry Column */}
        <div className="glass-panel p-6 flex flex-col gap-4">
          <h2 className="border-b border-slate-700 pb-2 mb-2 flex items-center gap-2">
            <ArrowRight className="text-amber-400" /> Out-Entry (Dispatch)
          </h2>
          
          {outTrips.length === 0 ? (
            <p className="text-slate-400 text-center py-4">No vehicles waiting for dispatch.</p>
          ) : (
            outTrips.map(trip => (
              <div key={trip.id} className="bg-slate-900/50 p-4 rounded-lg border border-slate-700/50">
                <div className="font-bold mb-1">{trip.vehicle}</div>
                <div className="text-sm text-slate-400 mb-3">Driver: {trip.driver} | ID: {trip.id}</div>
                
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <input 
                    type="number" 
                    placeholder="Initial KM" 
                    className="glass-input text-sm"
                    value={logs[trip.id]?.kmOut || ''}
                    onChange={(e) => handleChange(trip.id, 'kmOut', e.target.value)}
                  />
                  <input 
                    type="text" 
                    placeholder="Fuel Status" 
                    className="glass-input text-sm"
                    value={logs[trip.id]?.fuelEntry || ''}
                    onChange={(e) => handleChange(trip.id, 'fuelEntry', e.target.value)}
                  />
                </div>
                
                <button onClick={() => handleOutEntry(trip.id)} className="btn btn-primary w-full py-2">
                  Log Out-Entry & Activate GPS
                </button>
              </div>
            ))
          )}
        </div>

        {/* Return Entry Column */}
        <div className="glass-panel p-6 flex flex-col gap-4">
          <h2 className="border-b border-slate-700 pb-2 mb-2 flex items-center gap-2">
            <ArrowLeft className="text-emerald-400" /> Return Entry
          </h2>
          
          {returnTrips.length === 0 ? (
            <p className="text-slate-400 text-center py-4">No vehicles currently on active trips.</p>
          ) : (
            returnTrips.map(trip => (
              <div key={trip.id} className="bg-slate-900/50 p-4 rounded-lg border border-slate-700/50">
                <div className="font-bold mb-1">{trip.vehicle}</div>
                <div className="text-sm text-slate-400 mb-3">Driver: {trip.driver} | Out KM: {trip.kmOut}</div>
                
                <div className="mb-3">
                  <input 
                    type="number" 
                    placeholder="Return KM Reading" 
                    className="glass-input w-full"
                    value={logs[trip.id]?.kmIn || ''}
                    onChange={(e) => handleChange(trip.id, 'kmIn', e.target.value)}
                  />
                </div>
                
                <button onClick={() => handleReturnEntry(trip.id)} className="btn btn-success w-full py-2">
                  Log Return & Complete Trip
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
