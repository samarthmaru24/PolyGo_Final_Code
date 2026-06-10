import { useState } from 'react';
import { User, Car, Check, Clock, Plus, Trash2, Star, MapPin, Navigation, Calendar } from 'lucide-react';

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

  const fleetStyles = `
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

    .fleet-wrapper {
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      min-height: calc(100vh - 72px);
      padding: 2.5rem 3rem;
      position: relative;
      color: var(--text-main);
    }

    /* Animated Background */
    .fleet-bg {
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background: var(--bg-muted-alt);
      background-image: 
        radial-gradient(at 0% 0%, rgba(59, 130, 246, 0.08) 0px, transparent 50%),
        radial-gradient(at 100% 100%, var(--card-hover) 0px, transparent 50%);
      z-index: -2;
    }

    .fleet-particles {
      position: fixed;
      top: 0; left: 0; right: 0; bottom: 0;
      background-image: linear-gradient(rgba(59, 130, 246, 0.03) 1px, transparent 1px),
                        linear-gradient(90deg, rgba(59, 130, 246, 0.03) 1px, transparent 1px);
      background-size: 50px 50px;
      z-index: -1;
      animation: pan 40s linear infinite;
    }

    @keyframes pan {
      from { transform: translateY(0) translateX(0); }
      to { transform: translateY(-50px) translateX(-50px); }
    }

    /* Typography */
    .fleet-header {
      margin-bottom: 2.5rem;
    }

    .fleet-title {
      font-size: 2.2rem;
      font-weight: 800;
      color: var(--text-strong);
      letter-spacing: -0.02em;
      margin-bottom: 0.5rem;
    }

    .fleet-subtitle {
      color: var(--text-muted);
      font-size: 1.1rem;
      font-weight: 500;
    }

    /* Panels */
    .fleet-panel {
      background: rgba(255, 255, 255, 0.85);
      backdrop-filter: blur(20px);
      border-radius: 28px;
      padding: 2.5rem;
      box-shadow: 0 10px 40px var(--shadow-color-sm);
      margin-bottom: 2.5rem;
    }

    .panel-title {
      font-size: 1.4rem;
      font-weight: 800;
      color: var(--text-strong);
      margin-bottom: 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.8rem;
      border-bottom: 2px solid var(--bg-muted);
      padding-bottom: 1rem;
    }

    /* Form Elements */
    .fleet-input, .fleet-select {
      width: 100%;
      padding: 0.9rem 1.4rem;
      border-radius: 999px; /* Pill Shape */
      border: none;
      background: var(--bg-muted);
      font-size: 0.95rem;
      font-weight: 600;
      color: var(--text-main);
      transition: all 0.2s;
      outline: none;
      font-family: inherit;
    }

    .fleet-input:focus, .fleet-select:focus {
      background: var(--card-bg);
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
    }

    .fleet-input::placeholder { color: #94a3b8; }

    .btn-pill {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 0.9rem 2rem;
      border-radius: 999px; /* Pill Shape */
      font-weight: 700;
      font-size: 0.95rem;
      border: none;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }

    .btn-blue {
      background: #3b82f6;
      color: white;
      box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
    }
    .btn-blue:hover { background: #2563eb; transform: translateY(-2px); box-shadow: 0 8px 25px rgba(59, 130, 246, 0.4); }

    .btn-green {
      background: #10b981;
      color: white;
      box-shadow: 0 4px 15px rgba(16, 185, 129, 0.3);
    }
    .btn-green:hover { background: #059669; transform: translateY(-2px); box-shadow: 0 8px 25px rgba(16, 185, 129, 0.4); }

    .btn-outline {
      background: var(--card-bg);
      color: #475569;
      box-shadow: 0 2px 10px rgba(0,0,0,0.05);
    }
    .btn-outline:hover { background: var(--bg-muted-alt); color: var(--text-strong); transform: translateY(-2px); }

    /* List Items */
    .list-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem 1.5rem;
      background: var(--card-bg);
      border-radius: 16px;
      box-shadow: 0 2px 8px rgba(148, 163, 184, 0.05);
      margin-bottom: 0.8rem;
      transition: all 0.2s;
    }
    .list-item:hover {
      box-shadow: 0 6px 15px var(--shadow-color-sm);
      transform: translateX(4px);
    }

    .delete-btn {
      color: #cbd5e1;
      background: transparent;
      border: none;
      padding: 0.5rem;
      cursor: pointer;
      border-radius: 50%;
      transition: all 0.2s;
    }
    .delete-btn:hover { color: #ef4444; background: #fef2f2; }

    /* Assignment Cards */
    .assignment-card {
      background: var(--card-bg);
      border-radius: 24px;
      padding: 2rem;
      box-shadow: 0 10px 30px rgba(148, 163, 184, 0.08);
      border-left: 8px solid #f59e0b; /* Amber */
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      transition: all 0.2s;
    }
    
    .assignment-card:hover { 
      transform: translateY(-4px); 
      box-shadow: 0 15px 40px rgba(148, 163, 184, 0.12); 
    }
    
    .assignment-card.active { border-left-color: #3b82f6; /* Blue */ }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2px solid var(--bg-muted-alt);
      padding-bottom: 1.2rem;
    }

    .status-badge {
      padding: 0.5rem 1.2rem;
      border-radius: 999px; /* Pill */
      font-size: 0.85rem;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .status-badge.pending { background: #fffbeb; color: #d97706; }
    .status-badge.active { background: #eff6ff; color: #2563eb; }

    .route-display {
      background: var(--bg-muted-alt);
      padding: 1.2rem 1.5rem;
      border-radius: 16px;
      font-weight: 600;
      color: #475569;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .selector-box {
      background: #eff6ff;
      padding: 1.5rem;
      border-radius: 20px;
      display: flex;
      flex-direction: column;
      gap: 1.2rem;
    }

    .form-label {
      font-weight: 700;
      color: #1e40af;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.95rem;
    }

    .feedback-card {
      background: var(--card-bg);
      border-radius: 24px;
      padding: 2rem;
      box-shadow: 0 8px 25px rgba(148, 163, 184, 0.08);
      display: flex;
      flex-direction: column;
      gap: 1.2rem;
      transition: all 0.2s;
    }
    .feedback-card:hover {
      box-shadow: 0 12px 35px rgba(148, 163, 184, 0.12);
      transform: translateY(-4px);
    }
  `;

  return (
    <div className="fleet-wrapper animate-fade-in">
      <style>{fleetStyles}</style>
      
      {/* Background Animations */}
      <div className="fleet-bg"></div>
      <div className="fleet-particles"></div>

      <div className="fleet-header">
        <h1 className="fleet-title">Driver Supervisor</h1>
        <p className="fleet-subtitle">Manage fleet, assign vehicles, and monitor active operations in real-time.</p>
      </div>

      <div className="fleet-panel">
        <h2 className="panel-title"><Navigation size={24} className="text-blue-500" /> Fleet Management Directory</h2>
        
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
          
          {/* Manage Vehicles */}
          <div>
            <h3 className="font-bold text-lg mb-4 text-slate-700 flex items-center gap-2">
              <Car className="text-slate-400" size={20} /> Register New Vehicle
            </h3>
            <form onSubmit={addVehicle} className="flex flex-col md:flex-row gap-3 mb-6">
              <input 
                type="text" 
                value={newVehicle}
                onChange={(e) => setNewVehicle(e.target.value)}
                placeholder="e.g. MH 14 XY 9876" 
                className="fleet-input flex-1"
              />
              <select 
                value={newVehicleType} 
                onChange={(e) => setNewVehicleType(e.target.value)}
                className="fleet-select w-full md:w-40"
              >
                <option value="Sedan">Sedan</option>
                <option value="SUV">SUV</option>
                <option value="Hatchback">Hatchback</option>
              </select>
              <button type="submit" className="btn-pill btn-blue">
                <Plus size={18} /> Add
              </button>
            </form>

            <div className="max-h-[350px] overflow-y-auto pr-2">
              {fleet.vehicles.length === 0 ? (
                <div className="p-6 text-center text-slate-500 bg-slate-50 rounded-2xl">No vehicles registered yet.</div>
              ) : (
                fleet.vehicles.map(v => (
                  <div key={v.id} className="list-item">
                    <span className="font-bold text-slate-800">{v.name}</span>
                    <button onClick={() => removeVehicle(v.id)} className="delete-btn" title="Remove Vehicle">
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Manage Drivers */}
          <div>
            <h3 className="font-bold text-lg mb-4 text-slate-700 flex items-center gap-2">
              <User className="text-slate-400" size={20} /> Register New Driver
            </h3>
            <form onSubmit={addDriver} className="flex flex-col md:flex-row gap-3 mb-6">
              <input 
                type="text" 
                value={newDriver}
                onChange={(e) => setNewDriver(e.target.value)}
                placeholder="e.g. Ramesh Kumar (9876543210)" 
                className="fleet-input flex-1"
              />
              <button type="submit" className="btn-pill btn-blue">
                <Plus size={18} /> Add
              </button>
            </form>

            <div className="max-h-[350px] overflow-y-auto pr-2">
              {fleet.drivers.length === 0 ? (
                <div className="p-6 text-center text-slate-500 bg-slate-50 rounded-2xl">No drivers registered yet.</div>
              ) : (
                fleet.drivers.map(d => (
                  <div key={d.id} className="list-item">
                    <span className="font-bold text-slate-800">{d.name}</span>
                    <button onClick={() => removeDriver(d.id)} className="delete-btn" title="Remove Driver">
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-8">
        
        {/* Pending Assignments */}
        <div>
          <h2 className="panel-title"><Clock size={24} className="text-amber-500" /> Pending Assignments</h2>
          <div className="flex flex-col gap-6">
            {pendingTrips.length === 0 ? (
              <div className="fleet-panel text-center text-slate-400 p-12">All clear! No pending trips.</div>
            ) : (
              pendingTrips.map(trip => (
                <div key={trip.id} className="assignment-card">
                  <div className="card-header">
                    <div>
                      <h3 className="text-2xl font-bold text-slate-800">{trip.id}</h3>
                      <div className="text-slate-500 font-semibold mt-1">
                        <User size={16} className="inline mr-1" /> {trip.user}
                      </div>
                    </div>
                    <div className="status-badge pending">Pending</div>
                  </div>

                  <div className="route-display">
                    <div><span className="text-slate-400 mr-2 uppercase text-xs tracking-wider">Pickup</span> {trip.pickup}</div>
                    <div className="my-1 border-b border-slate-200"></div>
                    <div><span className="text-slate-400 mr-2 uppercase text-xs tracking-wider">Drop</span> {trip.drop}</div>
                  </div>

                  <div className="selector-box">
                    <div>
                      <label className="form-label"><Car size={16}/> Assign Vehicle</label>
                      <select 
                        className="fleet-select mt-2" 
                        onChange={(e) => handleChange(trip.id, 'vehicle', e.target.value)}
                        value={assignmentData[trip.id]?.vehicle || ''}
                      >
                        <option value="">-- Choose Vehicle --</option>
                        {fleet.vehicles.map(v => (
                          <option key={v.id} value={v.name}>{v.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="form-label"><User size={16}/> Assign Driver</label>
                      <select 
                        className="fleet-select mt-2" 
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

                  <button onClick={() => handleAssign(trip.id)} className="btn-pill btn-green w-full py-4 text-lg">
                    <Check size={20} /> Dispatch Now
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Active Trips */}
        <div>
          <h2 className="panel-title"><Navigation size={24} className="text-blue-500" /> Active Operations</h2>
          <div className="flex flex-col gap-6">
            {activeTrips.length === 0 ? (
              <div className="fleet-panel text-center text-slate-400 p-12">No active operations to monitor.</div>
            ) : (
              activeTrips.map(trip => (
                <div key={trip.id} className="assignment-card active">
                  <div className="card-header">
                    <h3 className="text-2xl font-bold text-slate-800">{trip.id}</h3>
                    <div className="status-badge active">{trip.status}</div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm bg-slate-50 p-4 rounded-2xl">
                    <div><strong className="text-slate-400 block mb-1">Passenger</strong> <span className="font-bold text-slate-700">{trip.user}</span></div>
                    <div><strong className="text-slate-400 block mb-1">Driver</strong> <span className="font-bold text-slate-700">{trip.driver}</span></div>
                    <div className="col-span-2"><strong className="text-slate-400 block mb-1">Vehicle</strong> <span className="font-bold text-slate-700">{trip.vehicle}</span></div>
                  </div>

                  <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex justify-between items-center">
                    <div className="flex items-center gap-2 text-blue-800 font-bold">
                      <Clock size={20} /> {trip.eta || 'ETA Not set'}
                    </div>
                    <button onClick={() => updateEta(trip.id)} className="btn-pill btn-outline">
                      Update ETA
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      <div className="mt-4">
        <h2 className="panel-title"><Star size={24} className="text-amber-500" /> Driver Performance & Feedback</h2>
        {tripsWithFeedback.length === 0 ? (
          <div className="fleet-panel text-center text-slate-400 p-12">No feedback has been submitted yet.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {tripsWithFeedback.map(trip => (
              <div key={trip.id} className="feedback-card">
                <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="font-bold text-xl text-slate-800">{trip.driver}</h3>
                    <div className="text-sm text-slate-500 font-semibold mt-1">Trip: {trip.id}</div>
                  </div>
                  <div className="flex items-center bg-amber-50 px-3 py-1.5 rounded-full">
                    <Star size={16} className="text-amber-500 fill-amber-500 mr-1" />
                    <span className="font-bold text-amber-700">{trip.feedback.rating}/5</span>
                  </div>
                </div>
                
                <div className="flex flex-col gap-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">Passenger</span>
                    <span className="font-bold text-slate-700">{trip.user}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-semibold">Driving Skill</span>
                    <span className={`font-bold px-3 py-1 rounded-full ${
                      trip.feedback.skill === 'Good' ? 'bg-emerald-100 text-emerald-700' :
                      trip.feedback.skill === 'Average' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {trip.feedback.skill}
                    </span>
                  </div>
                  {trip.feedback.comments && (
                    <div className="bg-slate-50 p-4 rounded-xl text-slate-600 mt-2 italic font-medium">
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
