import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { Send, ArrowLeft, ArrowLeftRight, Plus, Trash2, MapPin, Calendar, Clock, Briefcase, Navigation2, Car, Users, Shield, CheckCircle2, Zap } from 'lucide-react';

export default function NewTrip({ setTrips, user }) {
  const navigate = useNavigate();
  const location = useLocation();
  const prefill = location.state?.retrp || null;

  const [formData, setFormData] = useState({
    purpose: prefill?.purpose || '',
    date: '',
    time: prefill?.time || '',
    pickup: prefill?.pickup || '',
    drop: prefill?.drop || '',
    persons: prefill?.persons || 1,
    luggage: prefill?.luggage || '',
    region: prefill?.region || 'North',
    returnRequired: prefill?.returnRequired || 'No'
  });

  const [stops, setStops] = useState(prefill?.stops || []);
  const [vehicleType, setVehicleType] = useState(prefill?.vehicleType || 'Sedan');
  const isReTrip = !!prefill;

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
      vehicleType,
      ...formData
    };
    
    setTrips(prev => [newTrip, ...prev]);
    navigate('/');
  };

  const handleReturnTrip = () => {
    setFormData(prev => ({
      ...prev,
      pickup: prev.drop,
      drop: prev.pickup,
    }));
    setStops([...stops].reverse());
  };

  const bookingStyles = `
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

    .trip-wizard {
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
      min-height: calc(100vh - 72px);
      background: var(--bg-muted-alt);
      padding: 2rem 3rem;
      position: relative;
      overflow: hidden;
    }

    /* Soft Animated Background */
    .bg-animation {
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      z-index: 0;
      pointer-events: none;
      overflow: hidden;
    }

    .bg-circle {
      position: absolute;
      border-radius: 50%;
      filter: blur(100px);
      opacity: 0.4;
      animation: drift 25s infinite alternate ease-in-out;
    }

    .bg-circle.green { background: #10b981; width: 500px; height: 500px; top: -100px; left: -100px; }
    .bg-circle.blue { background: #3b82f6; width: 600px; height: 600px; bottom: -200px; right: -100px; animation-delay: -5s; }

    @keyframes drift {
      0% { transform: translate(0, 0) scale(1); }
      100% { transform: translate(50px, 50px) scale(1.1); }
    }

    .header-bar {
      position: relative;
      z-index: 10;
      margin-bottom: 2rem;
      display: flex;
      align-items: center;
    }

    .back-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.6rem 1.4rem;
      border-radius: 999px;
      font-weight: 700;
      font-size: 0.9rem;
      background: var(--card-bg);
      color: #475569;
      border: none;
      box-shadow: 0 4px 15px var(--shadow-color-sm);
      cursor: pointer;
      transition: all 0.2s;
    }

    .back-btn:hover {
      background: var(--bg-muted);
      color: var(--text-strong);
      transform: translateY(-2px);
    }

    .form-container {
      position: relative;
      z-index: 10;
      max-width: 900px;
      margin: 0 auto;
    }

    .form-header-box {
      text-align: center;
      margin-bottom: 2.5rem;
    }
    
    .form-main-title {
      font-size: 2.5rem;
      font-weight: 800;
      color: var(--text-strong);
      letter-spacing: -0.02em;
      margin-bottom: 0.8rem;
    }
    
    .form-subtitle {
      color: var(--text-muted);
      font-size: 1.1rem;
      font-weight: 500;
      max-width: 600px;
      margin: 0 auto;
    }

    /* Form Content */
    .booking-form-wrapper {
      background: rgba(255, 255, 255, 0.9);
      backdrop-filter: blur(20px);
      border-radius: 30px;
      padding: 3.5rem;
      box-shadow: 0 10px 40px var(--shadow-color-sm);
      border: 1px solid rgba(255, 255, 255, 0.8);
    }

    .section-title {
      font-size: 1.25rem;
      font-weight: 800;
      color: var(--text-strong);
      margin-bottom: 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .section-title::before {
      content: '';
      display: block;
      width: 8px;
      height: 24px;
      background: #10b981;
      border-radius: 4px;
    }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
      margin-bottom: 2.5rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
    }

    .form-label {
      font-size: 0.9rem;
      font-weight: 700;
      color: var(--text-sec);
      display: flex;
      align-items: center;
      gap: 0.4rem;
    }

    .form-input, .form-select {
      width: 100%;
      padding: 1rem 1.4rem;
      border-radius: 16px;
      border: 1px solid var(--border-light);
      background: var(--bg-muted-alt);
      font-size: 0.95rem;
      font-weight: 600;
      color: var(--text-strong);
      transition: all 0.2s;
      outline: none;
      font-family: inherit;
    }

    .form-input:focus, .form-select:focus {
      background: var(--card-bg);
      border-color: #10b981;
      box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.1);
    }

    /* Vehicle Selection Cards */
    .vehicle-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem;
      margin-bottom: 3rem;
    }

    .vehicle-card {
      background: var(--bg-muted-alt);
      border: 2px solid var(--border-light);
      border-radius: 20px;
      padding: 1.5rem 1rem;
      text-align: center;
      cursor: pointer;
      transition: all 0.2s;
    }

    .vehicle-card:hover {
      border-color: #cbd5e1;
      background: var(--card-bg);
      transform: translateY(-2px);
    }

    .vehicle-card.active {
      border-color: #10b981;
      background: #ecfdf5;
      box-shadow: 0 8px 20px rgba(16, 185, 129, 0.15);
    }

    .vehicle-icon {
      width: 60px; height: 60px;
      background: var(--card-bg);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1rem auto;
      color: #475569;
      box-shadow: 0 4px 10px rgba(0,0,0,0.05);
      transition: all 0.2s;
    }

    .vehicle-card.active .vehicle-icon {
      background: #10b981;
      color: white;
    }

    .vehicle-name { font-weight: 800; color: var(--text-strong); font-size: 1rem; margin-bottom: 0.2rem; }
    .vehicle-desc { font-size: 0.8rem; color: var(--text-muted); font-weight: 600; }

    /* Route Box Enhancements */
    .route-wrapper {
      background: var(--card-bg);
      border: 1px solid var(--border-light);
      border-radius: 24px;
      padding: 2rem;
      margin-bottom: 3rem;
      position: relative;
    }

    .route-timeline {
      position: absolute;
      left: 3rem; top: 4.5rem; bottom: 4.5rem;
      width: 2px;
      background: var(--border-light);
      z-index: 0;
    }

    .route-row {
      display: flex;
      align-items: center;
      gap: 1.5rem;
      position: relative;
      z-index: 1;
      margin-bottom: 1.5rem;
    }

    .route-row:last-child { margin-bottom: 0; }

    .route-dot {
      width: 24px; height: 24px;
      border-radius: 50%;
      background: var(--card-bg);
      border: 6px solid;
      flex-shrink: 0;
      box-shadow: 0 0 0 4px var(--card-bg);
    }

    .route-dot.pickup { border-color: #10b981; }
    .route-dot.stop { border-color: #3b82f6; width: 20px; height: 20px; margin-left: 2px; border-width: 5px; }
    .route-dot.drop { border-color: #ef4444; }

    .route-input-group {
      flex: 1;
    }

    .add-stop-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.5rem 1rem;
      border-radius: 999px;
      font-size: 0.85rem;
      font-weight: 700;
      color: #3b82f6;
      background: #eff6ff;
      border: none;
      cursor: pointer;
      margin-left: 3rem;
      transition: all 0.2s;
    }

    .add-stop-btn:hover { background: #dbeafe; }

    .remove-stop-btn {
      color: #cbd5e1;
      background: transparent;
      border: none;
      cursor: pointer;
      padding: 0.5rem;
      transition: color 0.2s;
    }

    .remove-stop-btn:hover { color: #ef4444; }

    .return-trip-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.6rem 1.4rem;
      border-radius: 999px;
      font-size: 0.88rem;
      font-weight: 700;
      color: #7c3aed;
      background: #f5f3ff;
      border: 1.5px solid #ddd6fe;
      cursor: pointer;
      margin-left: 3rem;
      margin-top: 0.75rem;
      transition: all 0.2s;
    }

    .return-trip-btn:hover {
      background: #ede9fe;
      border-color: #c4b5fd;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(124, 58, 237, 0.15);
    }

    /* Submit Button */
    .submit-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.8rem;
      width: 100%;
      padding: 1.2rem;
      border-radius: 20px;
      background: #10b981;
      color: white;
      font-size: 1.1rem;
      font-weight: 800;
      border: none;
      box-shadow: 0 10px 25px rgba(16, 185, 129, 0.3);
      cursor: pointer;
      transition: all 0.2s;
    }

    .submit-btn:hover {
      background: #059669;
      transform: translateY(-2px);
      box-shadow: 0 15px 35px rgba(16, 185, 129, 0.4);
    }
  `;

  return (
    <div className="trip-wizard animate-fade-in">
      <style>{bookingStyles}</style>
      
      <div className="bg-animation">
        <div className="bg-circle green"></div>
        <div className="bg-circle blue"></div>
      </div>

      <div className="header-bar">
        <button onClick={() => navigate(-1)} className="back-btn">
          <ArrowLeft size={16} /> Back
        </button>
      </div>

      <div className="form-container">
        
        <div className="form-header-box">
          <h1 className="form-main-title">
            {isReTrip ? '🔁 Re-Book Trip' : 'Book Inter-Mobility Cab'}
          </h1>
          <p className="form-subtitle">
            {isReTrip
              ? 'Route and details have been pre-filled from your previous trip. Adjust the date/time and confirm to rebook.'
              : 'Admin approval is bypassed for this role. Your request will be instantly prioritized and sent to the Driver Supervisor for dispatch.'}
          </p>
        </div>

        {/* Booking Form */}
        <div className="booking-form-wrapper">
          <form onSubmit={handleSubmit}>
            
            <h3 className="section-title">Select Vehicle Class</h3>
            <div className="vehicle-grid">
              <div className={`vehicle-card ${vehicleType === 'Sedan' ? 'active' : ''}`} onClick={() => setVehicleType('Sedan')}>
                <div className="vehicle-icon"><Car size={24} /></div>
                <div className="vehicle-name">Sedan</div>
                <div className="vehicle-desc">1-3 Persons</div>
              </div>
              <div className={`vehicle-card ${vehicleType === 'SUV' ? 'active' : ''}`} onClick={() => setVehicleType('SUV')}>
                <div className="vehicle-icon"><Shield size={24} /></div>
                <div className="vehicle-name">SUV / MUV</div>
                <div className="vehicle-desc">4-6 Persons</div>
              </div>
              <div className={`vehicle-card ${vehicleType === 'Van' ? 'active' : ''}`} onClick={() => setVehicleType('Van')}>
                <div className="vehicle-icon"><Users size={24} /></div>
                <div className="vehicle-name">Mini Van</div>
                <div className="vehicle-desc">7-12 Persons</div>
              </div>
            </div>

            <h3 className="section-title">Schedule & Details</h3>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label"><Briefcase size={16} className="text-slate-400" /> Purpose</label>
                <input required type="text" name="purpose" value={formData.purpose} onChange={(e) => handleChange(e.target)} className="form-input" placeholder="e.g. Client Meeting" />
              </div>
              <div className="form-group">
                <label className="form-label"><MapPin size={16} className="text-slate-400" /> Region</label>
                <select name="region" value={formData.region} onChange={(e) => handleChange(e.target)} className="form-select">
                  <option value="North">North Region</option>
                  <option value="South">South Region</option>
                  <option value="East">East Region</option>
                  <option value="West">West Region</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label"><Calendar size={16} className="text-slate-400" /> Date</label>
                <input required type="date" name="date" value={formData.date} onChange={(e) => handleChange(e.target)} className="form-input" />
              </div>
              <div className="form-group">
                <label className="form-label"><Clock size={16} className="text-slate-400" /> Pickup Time</label>
                <input required type="time" name="time" value={formData.time} onChange={(e) => handleChange(e.target)} className="form-input" />
              </div>
            </div>

            <h3 className="section-title">Route Planner</h3>
            <div className="route-wrapper">
              <div className="route-timeline"></div>
              
              <div className="route-row">
                <div className="route-dot pickup"></div>
                <div className="route-input-group">
                  <input required type="text" name="pickup" value={formData.pickup} onChange={(e) => handleChange(e.target)} className="form-input" placeholder="Pickup Location" />
                </div>
              </div>

              {stops.map((stop, index) => (
                <div key={index} className="route-row">
                  <div className="route-dot stop"></div>
                  <div className="route-input-group">
                    <input required type="text" value={stop} onChange={(e) => handleStopChange(index, e.target.value)} className="form-input" placeholder={`Stop ${index + 1}`} />
                  </div>
                  <button type="button" onClick={() => removeStop(index)} className="remove-stop-btn"><Trash2 size={20} /></button>
                </div>
              ))}

              <div className="route-row" style={{ marginBottom: stops.length === 0 ? '1rem' : '0' }}>
                <div className="route-dot drop"></div>
                <div className="route-input-group">
                  <input required type="text" name="drop" value={formData.drop} onChange={(e) => handleChange(e.target)} className="form-input" placeholder="Final Destination" />
                </div>
              </div>
              
              <button type="button" onClick={addStop} className="add-stop-btn"><Plus size={16} /> Add Stop</button>
              <button type="button" onClick={handleReturnTrip} className="return-trip-btn">
                <ArrowLeftRight size={16} /> Set as Return Trip
              </button>
            </div>

            <div className="form-grid" style={{ gridTemplateColumns: '1fr 2fr' }}>
              <div className="form-group">
                <label className="form-label">Passengers</label>
                <input required type="number" min="1" max="12" name="persons" value={formData.persons} onChange={(e) => handleChange(e.target)} className="form-input" />
              </div>
              <div className="form-group">
                <label className="form-label">Luggage Details</label>
                <input type="text" name="luggage" value={formData.luggage} onChange={(e) => handleChange(e.target)} className="form-input" placeholder="Optional: e.g. 2 bags" />
              </div>
            </div>

            <button type="submit" className="submit-btn">
              <CheckCircle2 size={24} /> Confirm & Dispatch Vehicle
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
