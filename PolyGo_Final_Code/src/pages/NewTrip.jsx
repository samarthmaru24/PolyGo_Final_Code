import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, ArrowLeft, Plus, Trash2, MapPin } from 'lucide-react';

export default function NewTrip({ setTrips, user }) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    purpose: '',
    date: '',
    time: '',
    pickup: '',
    drop: '',
    persons: 1,
    luggage: '',
    region: 'North',
    returnRequired: 'No'
  });

  const [stops, setStops] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const addStop = () => setStops([...stops, '']);
  
  const removeStop = (index) => setStops(stops.filter((_, i) => i !== index));
  
  const handleStopChange = (index, value) => {
    const newStops = [...stops];
    newStops[index] = value;
    setStops(newStops);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newId = `TRP-${Math.floor(Math.random() * 9000) + 1000}`;
    const newTrip = {
      id: newId,
      user: user?.name || 'Unknown',
      status: 'Pending Assignment',
      driver: null,
      vehicle: null,
      stops: stops.filter(s => s.trim() !== ''),
      ...formData
    };
    
    setTrips(prev => [newTrip, ...prev]);
    navigate('/');
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto', width: '100%' }}>
      <button onClick={() => navigate(-1)} className="btn btn-outline mb-6" style={{ padding: '0.5rem 1rem' }}>
        <ArrowLeft size={16} /> Back
      </button>

      <div className="glass-panel p-6">
        <h2 className="mb-2">Book Inter-Mobility Cab</h2>
        <p className="text-muted mb-6" style={{ color: 'var(--text-muted)' }}>
          Admin approval is bypassed. Your request will go directly to the Driver Supervisor.
        </p>

        <form onSubmit={handleSubmit} className="flex-col flex gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Purpose of Trip</label>
              <input 
                required 
                type="text" 
                name="purpose" 
                value={formData.purpose} 
                onChange={(e) => handleChange(e.target)} 
                className="glass-input bg-white text-slate-800" 
                placeholder="e.g., Client Meeting"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Region</label>
              <select 
                name="region" 
                value={formData.region} 
                onChange={(e) => handleChange(e.target)} 
                className="glass-input bg-white text-slate-800"
              >
                <option value="North">North Region</option>
                <option value="South">South Region</option>
                <option value="East">East Region</option>
                <option value="West">West Region</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Date</label>
              <input 
                required 
                type="date" 
                name="date" 
                value={formData.date} 
                onChange={(e) => handleChange(e.target)} 
                className="glass-input bg-white text-slate-800" 
              />
            </div>
            <div className="form-group">
              <label className="form-label">Pickup Time</label>
              <input 
                required 
                type="time" 
                name="time" 
                value={formData.time} 
                onChange={(e) => handleChange(e.target)} 
                className="glass-input bg-white text-slate-800" 
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <h3 className="text-sm font-bold text-slate-600 uppercase tracking-wider mb-2">Route Details</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="form-group mb-0">
                <label className="form-label flex items-center gap-2 text-slate-700">
                  <MapPin size={16} className="text-emerald-500" /> Pickup Location
                </label>
                <input 
                  required 
                  type="text" 
                  name="pickup" 
                  value={formData.pickup} 
                  onChange={(e) => handleChange(e.target)} 
                  className="glass-input bg-white text-slate-800" 
                  placeholder="Enter pickup location"
                />
              </div>
              <div className="form-group mb-0">
                <label className="form-label flex items-center gap-2 text-slate-700">
                  <MapPin size={16} className="text-red-500" /> Final Drop Location
                </label>
                <input 
                  required 
                  type="text" 
                  name="drop" 
                  value={formData.drop} 
                  onChange={(e) => handleChange(e.target)} 
                  className="glass-input bg-white text-slate-800" 
                  placeholder="Enter drop location"
                />
              </div>
            </div>

            {/* Dynamic Stops */}
            {stops.length > 0 && (
              <div className="flex flex-col gap-3 mt-2">
                {stops.map((stop, index) => (
                  <div key={index} className="flex items-end gap-3 bg-white p-3 rounded-lg border border-blue-100 shadow-sm animate-fade-in relative">
                    <div className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-3 h-3 bg-blue-500 rounded-full border-2 border-white shadow-sm"></div>
                    <div className="form-group mb-0 flex-1 pl-4">
                      <label className="form-label text-xs font-bold text-blue-600">Stop {index + 1}</label>
                      <input 
                        required 
                        type="text" 
                        value={stop} 
                        onChange={(e) => handleStopChange(index, e.target.value)} 
                        className="glass-input bg-slate-50 text-slate-800" 
                        placeholder="Enter stop location"
                      />
                    </div>
                    <button 
                      type="button" 
                      onClick={() => removeStop(index)} 
                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', outline: 'none', padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      className="text-red-500 hover:bg-red-50 hover:text-red-700 rounded-lg transition-colors shrink-0"
                      title="Remove Stop"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button 
              type="button" 
              onClick={addStop} 
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', outline: 'none' }}
              className="text-sm font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 self-start mt-1 py-2 px-3 hover:bg-blue-100/50 rounded-lg transition-colors"
            >
              <Plus size={16} /> Add a Stop
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="form-group">
              <label className="form-label">No. of Persons</label>
              <input 
                required 
                type="number" 
                min="1" 
                max="8" 
                name="persons" 
                value={formData.persons} 
                onChange={(e) => handleChange(e.target)} 
                className="glass-input bg-white text-slate-800" 
              />
            </div>
            <div className="form-group">
              <label className="form-label">Luggage Description</label>
              <input 
                type="text" 
                name="luggage" 
                value={formData.luggage} 
                onChange={(e) => handleChange(e.target)} 
                className="glass-input bg-white text-slate-800" 
                placeholder="e.g., 2 Laptops, 1 Bag"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Return Required?</label>
              <select 
                name="returnRequired" 
                value={formData.returnRequired} 
                onChange={(e) => handleChange(e.target)} 
                className="glass-input bg-white text-slate-800"
              >
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 2rem' }}>
              <Send size={18} /> Submit Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
