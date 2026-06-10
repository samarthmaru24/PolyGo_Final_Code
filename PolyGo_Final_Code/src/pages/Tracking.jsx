import { MapPin, Navigation2, Star, Calculator, CreditCard, Clock, CheckCircle } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { GoogleMap, useJsApiLoader, Marker, DirectionsRenderer } from '@react-google-maps/api';

const mapContainerStyle = {
  width: '100%',
  height: '400px',
  borderRadius: '12px'
};

const defaultCenter = {
  lat: 28.6139, // Default to New Delhi or roughly center
  lng: 77.2090
};

// Using a placeholder key for development. 
// In a real app, use an environment variable (import.meta.env.VITE_GOOGLE_MAPS_API_KEY)
const GOOGLE_MAPS_API_KEY = ''; 

export default function Tracking({ trips, setTrips }) {
  const [selectedTripId, setSelectedTripId] = useState(trips[0]?.id || null);
  const activeTrip = trips.find(t => t.id === selectedTripId);
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [skill, setSkill] = useState('Good');
  const [comments, setComments] = useState('');

  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: GOOGLE_MAPS_API_KEY
  });

  const [directionsResponse, setDirectionsResponse] = useState(null);
  const [liveEta, setLiveEta] = useState(null);

  const calculateRoute = useCallback(async () => {
    if (!activeTrip || !activeTrip.pickup || !activeTrip.drop) return;
    
    // Only calculate route if Google Maps is loaded
    if (isLoaded && window.google) {
      try {
        const directionsService = new window.google.maps.DirectionsService();
        
        let origin = activeTrip.pickup;
        let destination = activeTrip.drop;

        // Dynamic routing like Uber
        if (activeTrip.driverLocation) {
           if (activeTrip.status === 'Assigned') {
             origin = activeTrip.driverLocation;
             destination = activeTrip.pickup; // En route to pickup
           } else if (activeTrip.status === 'In Progress') {
             origin = activeTrip.driverLocation;
             destination = activeTrip.drop; // En route to drop
           }
        }

        const results = await directionsService.route({
          origin: origin,
          destination: destination,
          travelMode: window.google.maps.TravelMode.DRIVING,
        });
        
        setDirectionsResponse(results);
        
        // Extract the live ETA
        const durationText = results.routes[0]?.legs[0]?.duration?.text;
        if (durationText) {
          setLiveEta(durationText);
          
          // Sync with global trip ETA so the Supervisor sees it update live too!
          setTrips(prev => prev.map(t => {
            if (t.id === activeTrip.id && t.eta !== durationText) {
              return { ...t, eta: durationText };
            }
            return t;
          }));
        }
        
      } catch (error) {
        console.error("Error fetching directions:", error);
      }
    }
  }, [activeTrip?.driverLocation, activeTrip?.status, activeTrip?.pickup, activeTrip?.drop, isLoaded, setTrips, activeTrip?.id]);

  useEffect(() => {
    setDirectionsResponse(null); // Reset when trip changes
    setFeedbackSubmitted(false);
    setRating(0);
    setSkill('Good');
    setComments('');
    setLiveEta(null);
    calculateRoute();
  }, [selectedTripId, calculateRoute]);

  const handleSubmitFeedback = () => {
    if (rating === 0) {
      toast.error('Please select a star rating first.');
      return;
    }
    
    setTrips(prev => prev.map(trip => {
      if (trip.id === activeTrip.id) {
        return {
          ...trip,
          feedback: {
            rating,
            skill,
            comments
          }
        };
      }
      return trip;
    }));

    toast.success('Thank you for your feedback!');
    setFeedbackSubmitted(true);
  };

  const renderStatus = () => {
    if (!activeTrip) return null;
    
    if (activeTrip.status === 'Pending Assignment' || activeTrip.status === 'Assigned') {
      return (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3 p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-600">
            <Navigation2 className="animate-pulse" />
            <span>Vehicle not yet dispatched. Waiting for security clearance.</span>
          </div>
          {(liveEta || activeTrip.eta) && (
            <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-100 rounded-lg text-blue-700 font-medium">
              <Clock size={18} />
              <span>Live ETA to Pickup: {liveEta || activeTrip.eta}</span>
            </div>
          )}
        </div>
      );
    }
    
    if (activeTrip.status === 'In Progress') {
      return (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg text-blue-600">
            <Navigation2 className="animate-pulse" />
            <span>En Route - Live tracking active</span>
          </div>
          {(liveEta || activeTrip.eta) && (
            <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-100 rounded-lg text-blue-700 font-medium">
              <Clock size={18} />
              <span>Live ETA to Destination: {liveEta || activeTrip.eta}</span>
            </div>
          )}
        </div>
      );
    }
    
    return (
      <div className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400">
        <MapPin />
        <span>Trip Completed Successfully</span>
      </div>
    );
  };

  return (
    <div className="animate-fade-in flex-col gap-6 flex">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Live Tracking & Details</h1>
          <p style={{ color: 'var(--text-muted)' }}>Real-time location, costing, and feedback.</p>
        </div>
        
        {trips.length > 0 && (
          <select 
            className="glass-input bg-white text-slate-800" 
            style={{ width: 'auto' }}
            value={selectedTripId}
            onChange={(e) => setSelectedTripId(e.target.value)}
          >
            {trips.map(t => (
              <option key={t.id} value={t.id}>{t.id} - {t.pickup} to {t.drop}</option>
            ))}
          </select>
        )}
      </div>

      {!activeTrip ? (
        <div className="glass-panel p-8 text-center text-slate-400">
          No trip selected or available.
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 flex flex-col gap-6">
            <div className="glass-panel p-2 relative">
              {loadError ? (
                <div className="h-[400px] flex items-center justify-center text-red-500 bg-slate-100 rounded-xl">
                  Map could not load.
                </div>
              ) : !isLoaded ? (
                <div className="h-[400px] flex items-center justify-center text-slate-400 bg-slate-100 rounded-xl">
                  Loading Google Maps...
                </div>
              ) : (
                <div className="rounded-xl overflow-hidden border border-slate-200 shadow-sm relative">
                  {/* Google Maps Component */}
                  <GoogleMap
                    mapContainerStyle={mapContainerStyle}
                    zoom={12}
                    center={defaultCenter}
                    options={{
                      disableDefaultUI: true,
                      zoomControl: true,
                    }}
                  >
                    {directionsResponse && (
                      <DirectionsRenderer 
                        directions={directionsResponse} 
                        options={{
                          polylineOptions: {
                            strokeColor: '#1e3a8a', // Dark blue route
                            strokeWeight: 4,
                          }
                        }}
                      />
                    )}
                    {activeTrip.driverLocation && (
                      <Marker 
                        position={activeTrip.driverLocation} 
                        icon={{
                          url: 'https://cdn-icons-png.flaticon.com/512/3202/3202926.png',
                          scaledSize: new window.google.maps.Size(40, 40)
                        }}
                        title="Driver Live Location"
                        animation={window.google.maps.Animation.DROP}
                      />
                    )}
                  </GoogleMap>
                  
                  {!GOOGLE_MAPS_API_KEY && (
                    <div className="absolute top-2 left-2 bg-red-100 text-red-600 text-xs px-2 py-1 rounded shadow border border-red-200">
                      Development Mode: Provide API Key in Tracking.jsx for full functionality.
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="glass-panel p-6">
              <h3 className="mb-4 border-b border-slate-200 pb-2">Trip Timeline</h3>
              {renderStatus()}
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="glass-panel p-6">
              <h3 className="mb-4 flex items-center gap-2"><Calculator size={18}/> Trip Costing</h3>
              {activeTrip.status === 'Completed' ? (
                <div className="flex flex-col gap-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Initial KM:</span>
                    <span className="font-medium">{activeTrip.kmOut} km</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Return KM:</span>
                    <span className="font-medium">{activeTrip.kmIn} km</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold border-t border-slate-200 pt-2 mt-1">
                    <span className="text-slate-600">Total KM Used:</span>
                    <span className="text-emerald-600">{activeTrip.kmUsed} km</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold mt-2 bg-slate-50 p-3 rounded border border-slate-200">
                    <span className="text-slate-700 flex items-center gap-2"><CreditCard size={14}/> Operational Cost:</span>
                    <span className="text-blue-600 font-mono">₹{(activeTrip.kmUsed * 12).toFixed(2)}</span>
                  </div>
                  <div className="text-xs text-slate-400 text-center mt-2">Calculated at ₹12/km average</div>
                </div>
              ) : (
                <div className="text-sm text-slate-500 text-center py-4 bg-slate-50 rounded-lg border border-slate-100">
                  Costing will be generated after trip completion.
                </div>
              )}
            </div>

            {activeTrip.status === 'Completed' && (
              <div className="glass-panel p-6 animate-fade-in" style={{ animationDelay: '0.2s' }}>
                <h3 className="mb-4 flex items-center gap-2"><Star size={18} className="text-amber-500"/> Rate Driver</h3>
                {feedbackSubmitted ? (
                  <div className="bg-emerald-50 text-emerald-600 p-4 rounded-xl border border-emerald-100 flex flex-col items-center gap-2 text-center animate-fade-in">
                    <CheckCircle size={32} className="text-emerald-500" />
                    <span className="font-medium">Feedback submitted successfully. Thank you!</span>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    <div className="flex gap-2 justify-center" onMouseLeave={() => setHoveredRating(0)}>
                      {[1,2,3,4,5].map(star => (
                        <Star 
                          key={star} 
                          size={32} 
                          className={`cursor-pointer transition-colors ${
                            star <= (hoveredRating || rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-200 hover:text-amber-200'
                          }`}
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoveredRating(star)}
                        />
                      ))}
                    </div>
                    <div className="form-group mb-0">
                      <label className="form-label text-xs">Driving Skill</label>
                      <select 
                        className="glass-input text-sm bg-white text-slate-800"
                        value={skill}
                        onChange={(e) => setSkill(e.target.value)}
                      >
                        <option value="Good">Good</option>
                        <option value="Average">Average</option>
                        <option value="Poor">Poor</option>
                      </select>
                    </div>
                    <textarea 
                      className="glass-input text-sm min-h-[80px] bg-white text-slate-800" 
                      placeholder="Provide comments (optional)..."
                      value={comments}
                      onChange={(e) => setComments(e.target.value)}
                    ></textarea>
                    <button onClick={handleSubmitFeedback} className="btn btn-primary w-full py-2 text-sm">Submit Feedback</button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
