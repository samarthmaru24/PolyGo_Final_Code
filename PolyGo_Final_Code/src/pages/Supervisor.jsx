import { useState } from 'react';
import { User, Car, Check, Clock, Plus, Trash2, Star } from 'lucide-react';

export default function Supervisor({ trips, setTrips, fleet, setFleet }) {
  const [assignmentData, setAssignmentData] = useState({});
  const [newVehicle, setNewVehicle] = useState('');
  const [newVehicleType, setNewVehicleType] = useState('Sedan');
  const [newDriver, setNewDriver] = useState('');

  const pendingTrips = trips.filter(t => t.status === 'Pending Assignment');
  const activeTrips = trips.filter(t => t.status === 'Assigned' || t.status === 'In Progress');
  const tripsWithFeedback = trips.filter(t => t.feedback);

  const handleAssign = (tripId) => {
    const data = assignmentData[tripId] || {};
    if (!data.driver || !data.vehicle) {
      alert('Please select both driver and vehicle');
      return;
    }

    setTrips(prev => prev.map(trip => {
      if (trip.id === tripId) {
        return {
          ...trip,
          status: 'Assigned',
          driver: data.driver,
          vehicle: data.vehicle,
          eta: '15 mins away (Approaching Pickup)'
        };
      }
      return trip;
    }));

    alert(`Trip ${tripId} assigned to ${data.driver}. SMS and Live Notification Sent to User.`);
  };

  const updateEta = (tripId) => {
    const newEta = prompt('Enter new ETA for the user (e.g., "10 mins away"):');
    if (newEta) {
      setTrips(prev => prev.map(trip => trip.id === tripId ? { ...trip, eta: newEta } : trip));
    }
  };

  const handleChange = (tripId, field, value) => {
    setAssignmentData(prev => ({
      ...prev,
      [tripId]: {
        ...(prev[tripId] || {}),
        [field]: value
      }
    }));
  };

  const addVehicle = (e) => {
    e.preventDefault();
    if (!newVehicle.trim()) return;
    setFleet(prev => ({
      ...prev,
      vehicles: [...prev.vehicles, { id: `V-${Date.now()}`, name: `${newVehicle} (${newVehicleType})` }]
    }));
    setNewVehicle('');
  };

  const removeVehicle = (id) => {
    setFleet(prev => ({
      ...prev,
      vehicles: prev.vehicles.filter(v => v.id !== id)
    }));
  };

  const addDriver = (e) => {
    e.preventDefault();
    if (!newDriver.trim()) return;
    setFleet(prev => ({
      ...prev,
      drivers: [...prev.drivers, { id: `D-${Date.now()}`, name: newDriver }]
    }));
    setNewDriver('');
  };

  const removeDriver = (id) => {
    setFleet(prev => ({
      ...prev,
      drivers: prev.drivers.filter(d => d.id !== id)
    }));
  };

  return (
    <div className="animate-fade-in flex-col gap-8 flex pb-12">
      <div className="flex justify-between items-center mb-2">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-slate-800">Driver Supervisor</h1>
          <p className="text-slate-500 text-lg">Manage fleet, assign vehicles, and monitor active trips.</p>
        </div>
      </div>

      <div className="glass-panel p-8">
        <h2 className="text-2xl font-bold border-b border-slate-200 pb-4 mb-6">Fleet Management</h2>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          
          {/* Manage Vehicles */}
          <div className="flex flex-col gap-4">
            <h3 className="text-xl font-bold flex items-center gap-2 text-slate-800">
              <Car className="text-blue-600" size={24} /> Manage Vehicles
            </h3>
            
            <form onSubmit={addVehicle} className="flex flex-col md:flex-row items-stretch md:items-center gap-5 mt-2">
              <input 
                type="text" 
                value={newVehicle}
                onChange={(e) => setNewVehicle(e.target.value)}
                placeholder="e.g., MH 14 XY 9876" 
                className="glass-input bg-white py-3 px-4 flex-1 text-slate-800 shadow-sm border border-slate-200 rounded-xl w-full"
              />
              <select 
                value={newVehicleType} 
                onChange={(e) => setNewVehicleType(e.target.value)}
                className="glass-input bg-white py-3 px-4 text-slate-800 shadow-sm border border-slate-200 w-full md:w-40 rounded-xl"
              >
                <option value="Sedan">Sedan</option>
                <option value="SUV">SUV</option>
                <option value="Hatchback">Hatchback</option>
              </select>
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl shadow-md font-bold whitespace-nowrap transition-transform w-full md:w-auto flex items-center justify-center">
                <Plus size={20} className="mr-2" /> Add
              </button>
            </form>

            <div className="mt-4 flex flex-col gap-4 max-h-[350px] overflow-y-auto pr-2">
              {fleet.vehicles.length === 0 ? (
                <div className="p-6 text-center text-slate-500 italic bg-slate-50 rounded-xl border border-slate-200">No vehicles added yet.</div>
              ) : (
                fleet.vehicles.map(v => (
                  <div key={v.id} className="flex justify-between items-center p-4 bg-slate-50 hover:bg-slate-100 rounded-xl shadow-sm border border-slate-200 transition-colors">
                    <span className="text-slate-800 font-semibold text-[1.05rem] break-all mr-4">{v.name}</span>
                    <button 
                      onClick={() => removeVehicle(v.id)} 
                      className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-colors flex items-center justify-center shrink-0"
                      title="Delete Vehicle"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Manage Drivers */}
          <div className="flex flex-col gap-4">
            <h3 className="text-xl font-bold flex items-center gap-2 text-slate-800">
              <User className="text-blue-600" size={24} /> Manage Drivers
            </h3>
            
            <form onSubmit={addDriver} className="flex flex-col md:flex-row items-stretch md:items-center gap-5 mt-2">
              <input 
                type="text" 
                value={newDriver}
                onChange={(e) => setNewDriver(e.target.value)}
                placeholder="e.g., Ramesh Kumar (9876543210)" 
                className="glass-input bg-white py-3 px-4 flex-1 text-slate-800 shadow-sm border border-slate-200 rounded-xl w-full"
              />
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl shadow-md font-bold whitespace-nowrap transition-transform w-full md:w-auto flex items-center justify-center">
                <Plus size={20} className="mr-2" /> Add
              </button>
            </form>

            <div className="mt-4 flex flex-col gap-4 max-h-[350px] overflow-y-auto pr-2">
              {fleet.drivers.length === 0 ? (
                <div className="p-6 text-center text-slate-500 italic bg-slate-50 rounded-xl border border-slate-200">No drivers added yet.</div>
              ) : (
                fleet.drivers.map(d => (
                  <div key={d.id} className="flex justify-between items-center p-4 bg-slate-50 hover:bg-slate-100 rounded-xl shadow-sm border border-slate-200 transition-colors">
                    <span className="text-slate-800 font-semibold text-[1.05rem] break-all mr-4">{d.name}</span>
                    <button 
                      onClick={() => removeDriver(d.id)} 
                      className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-colors flex items-center justify-center shrink-0"
                      title="Delete Driver"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>

      <div className="grid grid-cols-2 gap-8">
        <div className="flex flex-col gap-6">
          <h2 className="text-2xl font-bold border-b border-slate-200 pb-4">Pending Assignments</h2>
          {pendingTrips.length === 0 ? (
            <div className="glass-panel p-12 text-center text-slate-400 text-lg">
              No trips pending assignment.
            </div>
          ) : (
            pendingTrips.map(trip => (
              <div key={trip.id} className="glass-panel p-6 flex flex-col gap-5 border-l-8 border-l-amber-500 shadow-lg">
                <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-2xl font-bold mb-2 text-slate-800">{trip.id}</h3>
                    <div className="text-slate-500 font-medium">
                      <User size={16} className="inline mr-2" />
                      {trip.user}
                    </div>
                  </div>
                  <div className="badge badge-warning px-4 py-2 shadow-sm">Pending</div>
                </div>

                <div className="text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div className="mb-2 font-medium"><span className="text-slate-400 mr-2">Pickup:</span> {trip.pickup}</div>
                  <div className="font-medium"><span className="text-slate-400 mr-2">Drop:</span> {trip.drop}</div>
                </div>

                <div className="grid grid-cols-1 gap-4 mt-2 p-5 bg-blue-50/50 rounded-xl border border-blue-100">
                  <div className="form-group mb-0">
                    <label className="form-label flex items-center gap-2 text-blue-800"><Car size={18}/> Assign Vehicle</label>
                    <select 
                      className="glass-input bg-white py-3 shadow-sm" 
                      onChange={(e) => handleChange(trip.id, 'vehicle', e.target.value)}
                      value={assignmentData[trip.id]?.vehicle || ''}
                    >
                      <option value="">-- Choose Vehicle --</option>
                      {fleet.vehicles.map(v => (
                        <option key={v.id} value={v.name}>{v.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group mb-0 mt-2">
                    <label className="form-label flex items-center gap-2 text-blue-800"><User size={18}/> Assign Driver</label>
                    <select 
                      className="glass-input bg-white py-3 shadow-sm" 
                      onChange={(e) => handleChange(trip.id, 'driver', e.target.value)}
                      value={assignmentData[trip.id]?.driver || ''}
                    >
                      <option value="">-- Choose Driver --</option>
                      {fleet.drivers.map(d => (
                        <option key={d.id} value={d.name}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <button onClick={() => handleAssign(trip.id)} className="btn btn-success py-3 text-lg mt-2 shadow-md">
                  <Check size={20} /> Confirm Assignment
                </button>
              </div>
            ))
          )}
        </div>

        <div className="flex flex-col gap-6">
          <h2 className="text-2xl font-bold border-b border-slate-200 pb-4">Active Trips & ETA Updates</h2>
          {activeTrips.length === 0 ? (
            <div className="glass-panel p-12 text-center text-slate-400 text-lg">
              No active trips to monitor.
            </div>
          ) : (
            activeTrips.map(trip => (
              <div key={trip.id} className="glass-panel p-6 flex flex-col gap-4 border-l-8 border-l-blue-500 shadow-md hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-center mb-2 pb-3 border-b border-slate-100">
                  <h3 className="text-xl font-bold text-slate-800">{trip.id}</h3>
                  <div className="badge badge-info bg-blue-100 text-blue-800 px-4 py-1.5 font-bold shadow-sm">{trip.status}</div>
                </div>
                
                <div className="text-slate-600 mb-2 space-y-2">
                  <div className="flex justify-between"><strong className="text-slate-400">User:</strong> <span className="font-medium text-slate-700">{trip.user}</span></div>
                  <div className="flex justify-between"><strong className="text-slate-400">Driver:</strong> <span className="font-medium text-slate-700">{trip.driver}</span></div>
                  <div className="flex justify-between"><strong className="text-slate-400">Vehicle:</strong> <span className="font-medium text-slate-700">{trip.vehicle}</span></div>
                </div>

                <div className="bg-blue-50 p-4 rounded-xl border border-blue-200 flex justify-between items-center mt-2 shadow-sm">
                  <div className="flex items-center gap-3 text-blue-800 font-bold">
                    <Clock size={20} /> ETA: {trip.eta || 'Not set'}
                  </div>
                  <button onClick={() => updateEta(trip.id)} className="btn btn-outline bg-white hover:bg-blue-600 hover:text-white transition-colors" style={{ padding: '0.5rem 1rem' }}>
                    Update
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="flex flex-col gap-6 mt-6">
        <h2 className="text-2xl font-bold border-b border-slate-200 pb-4 flex items-center gap-2">
          <Star className="text-amber-500" /> Driver Feedback Analysis
        </h2>
        {tripsWithFeedback.length === 0 ? (
          <div className="glass-panel p-12 text-center text-slate-400 text-lg">
            No feedback has been submitted yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {tripsWithFeedback.map(trip => (
              <div key={trip.id} className="glass-panel p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="font-bold text-lg text-slate-800">{trip.driver}</h3>
                    <div className="text-sm text-slate-500 mt-1">Trip: <span className="font-medium text-slate-700">{trip.id}</span></div>
                  </div>
                  <div className="flex items-center bg-amber-50 px-3 py-1.5 rounded-full border border-amber-100 shadow-sm">
                    <Star size={16} className="text-amber-500 fill-amber-500 mr-1" />
                    <span className="font-bold text-amber-700">{trip.feedback.rating}/5</span>
                  </div>
                </div>
                
                <div className="flex flex-col gap-3 text-sm">
                  <div className="flex justify-between border-b border-slate-50 pb-2">
                    <span className="text-slate-500">Passenger:</span>
                    <span className="font-medium text-slate-700">{trip.user}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Driving Skill:</span>
                    <span className={`font-medium px-2 py-0.5 rounded ${
                      trip.feedback.skill === 'Good' ? 'bg-emerald-100 text-emerald-700' :
                      trip.feedback.skill === 'Average' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {trip.feedback.skill}
                    </span>
                  </div>
                  {trip.feedback.comments && (
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-slate-600 mt-2 italic shadow-inner">
                      "{trip.feedback.comments}"
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
