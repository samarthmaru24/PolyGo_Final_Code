import { MapPin, Navigation2, Star, Calculator, CreditCard, Clock, CheckCircle } from 'lucide-react';
import { useState, useEffect, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';

const defaultCenter = {
  lat: 28.6139,
  lng: 77.2090
};

// Geocoding helper using Nominatim with instant offline/fallback coordinates for demo addresses
const geocodeAddress = async (address) => {
  if (!address) return defaultCenter;
  
  const query = address.toLowerCase();
  
  // Instant hardcoded local fallbacks to guarantee absolute robustness and zero-lag rendering
  if (query.includes('connaught')) return { lat: 28.6304, lng: 77.2177 };
  if (query.includes('gurgaon') || query.includes('haryana')) return { lat: 28.4595, lng: 77.0266 };
  if (query.includes('airport') || query.includes('delhi airport')) return { lat: 28.5562, lng: 77.1000 };
  if (query.includes('noida')) return { lat: 28.5355, lng: 77.3910 };

  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=jsonv2&limit=1`, {
      headers: { 'User-Agent': 'PolyGo-Client/1.0' }
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.length > 0) {
        return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
      }
    }
  } catch (e) {
    console.error("Geocoding failed, using default center:", e);
  }
  return defaultCenter;
};

// Free OSRM routing API to fetch high-fidelity street-by-street geometry
const getRouteGeometry = async (origin, dest) => {
  try {
    const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${dest.lng},${dest.lat}?overview=full&geometries=geojson`);
    if (res.ok) {
      const data = await res.json();
      const coordinates = data.routes[0]?.geometry?.coordinates;
      const duration = data.routes[0]?.duration;
      if (coordinates) {
        return {
          coords: coordinates.map(coord => [coord[1], coord[0]]), // convert [lng, lat] to [lat, lng]
          durationText: duration ? `${Math.ceil(duration / 60)} mins` : null
        };
      }
    }
  } catch (e) {
    console.error("OSRM Routing failed:", e);
  }
  // Straight line fallback if OSRM fails
  return {
    coords: [[origin.lat, origin.lng], [dest.lat, dest.lng]],
    durationText: '15 mins'
  };
};

export default function Tracking({ trips, setTrips }) {
  const [selectedTripId, setSelectedTripId] = useState(trips[0]?.id || null);
  const activeTrip = trips.find(t => t.id === selectedTripId);
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [skill, setSkill] = useState('Good');
  const [comments, setComments] = useState('');
  const [liveEta, setLiveEta] = useState(null);

  // Map markers coordinates state
  const [pickupCoords, setPickupCoords] = useState(null);
  const [dropCoords, setDropCoords] = useState(null);

  // Simulation state
  const [simulationIndex, setSimulationIndex] = useState(0);
  const [simulationCoords, setSimulationCoords] = useState([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationSpeed, setSimulationSpeed] = useState(2);
  const [originalDurationMinutes, setOriginalDurationMinutes] = useState(15);

  // Leaflet refs
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const pickupMarkerRef = useRef(null);
  const dropMarkerRef = useRef(null);
  const driverMarkerRef = useRef(null);
  const routePolylineRef = useRef(null);

  // 1. Initialize map container once
  useEffect(() => {
    if (!window.L || !mapContainerRef.current) return;
    const L = window.L;

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapContainerRef.current, {
        zoomControl: true,
        scrollWheelZoom: true
      }).setView([defaultCenter.lat, defaultCenter.lng], 12);

      // Render Carto Voyager tiles that match the emerald theme
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
      }).addTo(mapInstanceRef.current);
    }

    return () => {
      if (mapInstanceRef.current) {
        if (routePolylineRef.current) {
          routePolylineRef.current.remove();
          routePolylineRef.current = null;
        }
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        pickupMarkerRef.current = null;
        dropMarkerRef.current = null;
        driverMarkerRef.current = null;
      }
    };
  }, []);

  // 2. Resolve coordinates, update static markers, and set up simulation coordinates
  useEffect(() => {
    // Reset feedback and simulation states on trip change
    setFeedbackSubmitted(false);
    setRating(0);
    setSkill('Good');
    setComments('');
    setLiveEta(null);
    setIsSimulating(false);
    setSimulationIndex(0);
    setSimulationCoords([]);

    if (!activeTrip || !mapInstanceRef.current) return;
    const L = window.L;
    const map = mapInstanceRef.current;

    let isSubscribed = true;

    const setupTripLayout = async () => {
      // Clear existing static markers
      if (pickupMarkerRef.current) {
        pickupMarkerRef.current.remove();
        pickupMarkerRef.current = null;
      }
      if (dropMarkerRef.current) {
        dropMarkerRef.current.remove();
        dropMarkerRef.current = null;
      }
      if (driverMarkerRef.current) {
        driverMarkerRef.current.remove();
        driverMarkerRef.current = null;
      }
      if (routePolylineRef.current) {
        routePolylineRef.current.remove();
        routePolylineRef.current = null;
      }

      // Resolve address coordinates
      const p = await geocodeAddress(activeTrip.pickup);
      const d = await geocodeAddress(activeTrip.drop);

      if (!isSubscribed) return;

      setPickupCoords(p);
      setDropCoords(d);

      // Draw custom static markers
      const pickupIcon = L.icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
      });

      const dropIcon = L.icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
      });

      pickupMarkerRef.current = L.marker([p.lat, p.lng], { icon: pickupIcon })
        .addTo(map)
        .bindPopup(`<b>Pickup Location</b><br/>${activeTrip.pickup}`);

      dropMarkerRef.current = L.marker([d.lat, d.lng], { icon: dropIcon })
        .addTo(map)
        .bindPopup(`<b>Drop Location</b><br/>${activeTrip.drop}`);

      // Set initial zoom/fit bounds before driver location is active
      if (!activeTrip.driverLocation) {
        const bounds = L.latLngBounds([[p.lat, p.lng], [d.lat, d.lng]]);
        map.fitBounds(bounds, { padding: [50, 50] });
      }

      // Prepare simulation path based on status
      let start = p;
      let end = d;

      if (activeTrip.status === 'Assigned') {
        start = { lat: p.lat + 0.008, lng: p.lng - 0.008 };
        end = p;
      } else if (activeTrip.status === 'In Progress') {
        start = p;
        end = d;
      } else {
        // Pending Assignment or Completed -> no active simulation coords needed
        return;
      }

      // Fetch street-by-street coordinates from OSRM
      const { coords, durationText } = await getRouteGeometry(start, end);
      if (!isSubscribed) return;

      if (coords && coords.length > 0) {
        setSimulationCoords(coords);
        
        let initialDuration = 15;
        if (durationText) {
          const match = durationText.match(/(\d+)\s*mins?/);
          if (match) {
            initialDuration = parseInt(match[1]);
          }
        }
        setOriginalDurationMinutes(initialDuration);
        setLiveEta(durationText || `${initialDuration} mins`);

        // Initialize driverLocation if missing
        if (!activeTrip.driverLocation) {
          setTimeout(() => {
            setTrips(prev => prev.map(t => {
              if (t.id === activeTrip.id) {
                return {
                  ...t,
                  driverLocation: { lat: start.lat, lng: start.lng },
                  eta: durationText || `${initialDuration} mins`
                };
              }
              return t;
            }));
          }, 0);
        } else {
          // Align simulationIndex to current location
          let closestIdx = 0;
          let minDistance = Infinity;
          coords.forEach((c, idx) => {
            const dist = Math.hypot(c[0] - activeTrip.driverLocation.lat, c[1] - activeTrip.driverLocation.lng);
            if (dist < minDistance) {
              minDistance = dist;
              closestIdx = idx;
            }
          });
          setSimulationIndex(closestIdx);
        }
      }
    };

    setupTripLayout();

    return () => {
      isSubscribed = false;
    };
  }, [selectedTripId, activeTrip?.pickup, activeTrip?.drop, activeTrip?.status]);

  // 3. Draw, update, and pan to driver marker
  useEffect(() => {
    if (!activeTrip || !mapInstanceRef.current) return;
    const L = window.L;
    const map = mapInstanceRef.current;

    if (activeTrip.driverLocation) {
      const { lat, lng } = activeTrip.driverLocation;

      const carIcon = L.icon({
        iconUrl: 'https://cdn-icons-png.flaticon.com/512/3202/3202926.png',
        iconSize: [40, 40],
        iconAnchor: [20, 20],
        popupAnchor: [0, -20]
      });

      if (driverMarkerRef.current) {
        driverMarkerRef.current.setLatLng([lat, lng]);
      } else {
        driverMarkerRef.current = L.marker([lat, lng], { icon: carIcon })
          .addTo(map)
          .bindPopup(`<b>Driver Live Location</b><br/>Status: ${activeTrip.status}`);
      }

      // Dynamic close-up panning: track car marker close-up at zoom 16
      map.setView([lat, lng], 16, { animate: true });
    } else {
      if (driverMarkerRef.current) {
        driverMarkerRef.current.remove();
        driverMarkerRef.current = null;
      }
    }
  }, [activeTrip?.driverLocation, activeTrip?.status]);

  // 3b. Draw and update dynamic route polyline starting from driver's location to destination
  useEffect(() => {
    if (!mapInstanceRef.current || !window.L || simulationCoords.length === 0) {
      if (routePolylineRef.current) {
        routePolylineRef.current.remove();
        routePolylineRef.current = null;
      }
      return;
    }

    const L = window.L;
    const map = mapInstanceRef.current;
    
    // Slice coordinates array to only draw from the car's current position onwards
    const remainingCoords = simulationCoords.slice(simulationIndex);

    if (remainingCoords.length > 0) {
      if (routePolylineRef.current) {
        routePolylineRef.current.setLatLngs(remainingCoords);
      } else {
        routePolylineRef.current = L.polyline(remainingCoords, {
          color: '#10b981', // Emerald green matching our premium design system
          weight: 4,
          opacity: 0.8,
          dashArray: '8, 8' // Dotted line style that looks clean and modern
        }).addTo(map);
      }
    } else {
      if (routePolylineRef.current) {
        routePolylineRef.current.remove();
        routePolylineRef.current = null;
      }
    }
  }, [simulationCoords, simulationIndex]);

  // 4. Simulator ticking interval
  useEffect(() => {
    if (!isSimulating || simulationCoords.length === 0 || !activeTrip) return;

    const interval = setInterval(() => {
      setSimulationIndex(prevIndex => {
        const nextIndex = prevIndex + simulationSpeed;
        
        if (nextIndex >= simulationCoords.length - 1) {
          clearInterval(interval);
          setIsSimulating(false);
          const finalCoord = simulationCoords[simulationCoords.length - 1];

          const isAssigned = activeTrip.status === 'Assigned';
          const nextStatus = isAssigned ? 'Driver Arrived' : activeTrip.status;
          const finalEta = isAssigned ? 'Arrived at Pickup' : 'Arrived at Destination';

          setTrips(prev => prev.map(t => {
            if (t.id === activeTrip.id) {
              return {
                ...t,
                driverLocation: { lat: finalCoord[0], lng: finalCoord[1] },
                status: nextStatus,
                eta: finalEta
              };
            }
            return t;
          }));

          setLiveEta(finalEta);
          toast.success(isAssigned ? 'Driver has arrived at your pickup!' : 'Cab reached drop-off destination!');

          return simulationCoords.length - 1;
        }

        const nextCoord = simulationCoords[nextIndex];
        const remainingRatio = 1 - (nextIndex / (simulationCoords.length - 1));
        const remainingMinutes = Math.max(1, Math.ceil(originalDurationMinutes * remainingRatio));
        const updatedEta = `${remainingMinutes} mins away`;

        setLiveEta(updatedEta);

        setTrips(prev => prev.map(t => {
          if (t.id === activeTrip.id) {
            return {
              ...t,
              driverLocation: { lat: nextCoord[0], lng: nextCoord[1] },
              eta: updatedEta
            };
          }
          return t;
        }));

        return nextIndex;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isSimulating, simulationCoords, simulationSpeed, originalDurationMinutes, activeTrip?.id, activeTrip?.status]);

  // 5. Throttled dynamic ETA resolver in case the driver marker is updated externally
  useEffect(() => {
    if (!activeTrip || isSimulating || !activeTrip.driverLocation) return;

    let isSubscribed = true;

    const fetchCurrentEta = async () => {
      let destination = dropCoords;
      if (activeTrip.status === 'Assigned') {
        destination = pickupCoords;
      }
      if (!destination) return;

      const { durationText } = await getRouteGeometry(activeTrip.driverLocation, destination);
      if (isSubscribed && durationText) {
        setLiveEta(durationText);
        setTrips(prev => prev.map(t => {
          if (t.id === activeTrip.id && t.eta !== durationText) {
            return { ...t, eta: durationText };
          }
          return t;
        }));
      }
    };

    const timeout = setTimeout(fetchCurrentEta, 500);

    return () => {
      isSubscribed = false;
      clearTimeout(timeout);
    };
  }, [activeTrip?.driverLocation, activeTrip?.status, activeTrip?.id, pickupCoords, dropCoords, isSimulating]);

  const handleSetDemoStatus = async (newStatus) => {
    if (!activeTrip) return;

    setIsSimulating(false);
    setSimulationIndex(0);
    setSimulationCoords([]);

    const pCoords = await geocodeAddress(activeTrip.pickup);
    
    let initialLocation = pCoords;
    if (newStatus === 'Assigned') {
      initialLocation = { lat: pCoords.lat + 0.008, lng: pCoords.lng - 0.008 };
    }

    setTrips(prev => prev.map(t => {
      if (t.id === activeTrip.id) {
        return {
          ...t,
          status: newStatus,
          driverLocation: initialLocation,
          driver: t.driver || 'Ramesh Kumar (9876543210)',
          vehicle: t.vehicle || 'MH 12 AB 1234 (Sedan)',
          eta: newStatus === 'Assigned' ? '15 mins away (Approaching Pickup)' : 'En route to destination'
        };
      }
      return t;
    }));

    toast.success(`Demo status changed to '${newStatus}'!`);
  };

  const toggleSimulation = () => {
    if (simulationCoords.length === 0) {
      toast.error('Simulation path is loading, please wait...');
      return;
    }
    setIsSimulating(!isSimulating);
  };

  const resetSimulation = async () => {
    if (!activeTrip) return;

    setIsSimulating(false);
    setSimulationIndex(0);

    const pickupC = await geocodeAddress(activeTrip.pickup);
    let startCoords = pickupC;

    if (activeTrip.status === 'Assigned') {
      startCoords = { lat: pickupC.lat + 0.008, lng: pickupC.lng - 0.008 };
    }

    setTrips(prev => prev.map(t => {
      if (t.id === activeTrip.id) {
        return {
          ...t,
          driverLocation: startCoords,
          eta: activeTrip.status === 'Assigned' ? '15 mins away (Approaching Pickup)' : 'En route to destination'
        };
      }
      return t;
    }));

    setLiveEta(activeTrip.status === 'Assigned' ? '15 mins' : '25 mins');
    toast.success('Simulation path reset to start.');
  };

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
            <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-100 rounded-lg text-blue-700 font-medium animate-fade-in">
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
            <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-100 rounded-lg text-blue-700 font-medium animate-fade-in">
              <Clock size={18} />
              <span>Live ETA to Destination: {liveEta || activeTrip.eta}</span>
            </div>
          )}
        </div>
      );
    }

    if (activeTrip.status === 'Driver Arrived') {
      return (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-600 animate-fade-in">
            <CheckCircle className="animate-bounce" />
            <span>Driver Arrived at Pickup Location</span>
          </div>
          <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-700 font-medium">
            <Clock size={18} />
            <span>Status: Ready to start trip</span>
          </div>
        </div>
      );
    }
    
    return (
      <div className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 animate-fade-in">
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
          <p style={{ color: 'var(--text-muted)' }}>Real-time location, costing, and feedback (OpenStreetMap Voyager Integration).</p>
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
              <div 
                ref={mapContainerRef} 
                className="shadow-inner"
                style={{ 
                  width: '100%', 
                  height: '450px', 
                  borderRadius: '12px',
                  border: '1px solid var(--border-light, #e2e8f0)',
                  overflow: 'hidden',
                  zIndex: 1
                }}
              />
            </div>

            <div className="glass-panel p-6">
              <h3 className="mb-4 border-b border-slate-200 pb-2">Trip Timeline</h3>
              {renderStatus()}
            </div>
          </div>

          <div className="flex flex-col gap-6">
            {/* Live Simulation Sandbox */}
            <div className="glass-panel p-6 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20">
              <h3 className="mb-3 flex items-center gap-2 text-emerald-700 font-extrabold text-lg">
                <Navigation2 className="text-emerald-600 animate-pulse" size={20}/> 🎛️ Live Simulation Sandbox
              </h3>
              
              <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                Test real-time GPS tracking and dynamic ETA calculations. Simulate the driver approaching pickup or drop-off in Delhi/NCR.
              </p>

              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Set Demo Status</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button 
                      onClick={() => handleSetDemoStatus('Assigned')}
                      className={`btn text-xs py-2 font-bold transition-all border rounded-lg ${
                        activeTrip.status === 'Assigned' 
                          ? 'bg-emerald-600 border-emerald-700 text-white shadow-sm' 
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Assigned (Approach)
                    </button>
                    <button 
                      onClick={() => handleSetDemoStatus('In Progress')}
                      className={`btn text-xs py-2 font-bold transition-all border rounded-lg ${
                        activeTrip.status === 'In Progress' 
                          ? 'bg-emerald-600 border-emerald-700 text-white shadow-sm' 
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      In Progress (Trip)
                    </button>
                  </div>
                </div>

                {(activeTrip.status === 'Assigned' || activeTrip.status === 'In Progress') && (
                  <div className="bg-white/80 p-4 rounded-xl border border-emerald-100 flex flex-col gap-3 shadow-inner">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-600">Auto-Drive Simulation</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-extrabold uppercase ${
                        isSimulating ? 'bg-emerald-100 text-emerald-800 animate-pulse' : 'bg-slate-200 text-slate-600'
                      }`}>
                        {isSimulating ? 'Active' : 'Paused'}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={toggleSimulation}
                        className={`flex-1 btn py-2 text-xs font-bold rounded-lg transition-all text-white flex justify-center items-center gap-1.5 ${
                          isSimulating ? 'bg-amber-500 hover:bg-amber-600 shadow-sm' : 'bg-emerald-600 hover:bg-emerald-700 shadow-md'
                        }`}
                        disabled={simulationCoords.length === 0}
                      >
                        {isSimulating ? 'Pause' : 'Start'} Simulation
                      </button>
                      
                      <button 
                        onClick={resetSimulation}
                        className="btn py-2 px-3 text-xs font-bold rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      >
                        Reset
                      </button>
                    </div>


                    {simulationCoords.length > 0 && (
                      <div className="flex flex-col gap-1 mt-1">
                        <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                          <span>Route Progress</span>
                          <span>{Math.round((simulationIndex / (simulationCoords.length - 1)) * 100)}%</span>
                        </div>
                        <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                            style={{ width: `${(simulationIndex / (simulationCoords.length - 1)) * 100}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTrip.status !== 'Assigned' && activeTrip.status !== 'In Progress' && (
                  <div className="text-center py-4 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-400 font-medium">
                    Please set demo status to Assigned or In Progress to simulate the live ride.
                  </div>
                )}
              </div>
            </div>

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
