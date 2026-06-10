import { Play, Square, MapPin, Navigation2, CheckCircle, Radio } from 'lucide-react';
import { useEffect } from 'react';
import toast from 'react-hot-toast';

export default function Driver({ trips, setTrips, user }) {
  // A driver should only see trips assigned to them.
  // For demo purposes, if logged in user is simply named 'Driver', show all active assigned trips.
  const myTrips = trips.filter(t => t.driver && (t.driver.includes(user.name) || user.name === 'Driver') && t.status !== 'Completed');
  const myCompletedTrips = trips.filter(t => t.driver && (t.driver.includes(user.name) || user.name === 'Driver') && t.status === 'Completed');

  const handleArrived = (tripId) => {
    setTrips(prev => prev.map(trip => {
      if (trip.id === tripId) {
        return { ...trip, status: 'Driver Arrived', eta: 'Arrived at Pickup' };
      }
      return trip;
    }));
    toast.success(`Marked as arrived. Passenger notified!`);
  };

  const handleStartTrip = (tripId) => {
    setTrips(prev => prev.map(trip => {
      if (trip.id === tripId) {
        return {
          ...trip,
          status: 'In Progress',
          kmOut: trip.kmOut || 12450, // mock initial KM if security didn't fill it
          eta: 'En route to destination'
        };
      }
      return trip;
    }));
    toast.success(`Trip ${tripId} started successfully.`);
  };

  const handleEndTrip = (tripId) => {
    const kmPrompt = prompt('Enter the total distance driven for this trip (in KM):');
    if (!kmPrompt) return;

    const kmUsed = parseFloat(kmPrompt);
    
    if (isNaN(kmUsed) || kmUsed <= 0) {
      alert('Please enter a valid distance.');
      return;
    }
    
    setTrips(prev => prev.map(trip => {
      if (trip.id === tripId) {
        return {
          ...trip,
          status: 'Completed',
          kmUsed: kmUsed
        };
      }
      return trip;
    }));
    toast.success(`Trip ${tripId} completed!`);
  };

  const inProgressTripId = myTrips.find(t => t.status === 'In Progress')?.id;

  // Watch Driver's Live Location
  useEffect(() => {
    let watchId;
    
    if (inProgressTripId && 'geolocation' in navigator) {
      toast.success('Live location sharing activated', { icon: '📍' });
      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setTrips(prev => prev.map(trip => {
            if (trip.id === inProgressTripId) {
              // Avoid redundant state updates
              if (trip.driverLocation?.lat === latitude && trip.driverLocation?.lng === longitude) {
                return trip;
              }
              return {
                ...trip,
                driverLocation: { lat: latitude, lng: longitude }
              };
            }
            return trip;
          }));
        },
        (error) => {
          console.error("Error watching position", error);
          toast.error("Failed to access GPS location.");
        },
        { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
      );
    }

    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
    };
  }, [inProgressTripId, setTrips]);

  return (
    <div className="animate-fade-in flex-col gap-6 flex pb-12">
      <div className="flex justify-between items-center mb-2">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-slate-800">Driver Portal</h1>
          <p className="text-slate-500 text-lg">Manage your assigned rides, start and end trips.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="flex flex-col gap-6">
          <h2 className="text-2xl font-bold border-b border-slate-200 pb-4 flex items-center gap-2">
            <Navigation2 className="text-blue-600" /> Active & Assigned Rides
          </h2>
          
          {myTrips.length === 0 ? (
            <div className="glass-panel p-12 text-center text-slate-500 text-lg border-2 border-dashed border-slate-200">
              No active assignments. Waiting for new dispatch...
            </div>
          ) : (
            myTrips.map(trip => (
              <div key={trip.id} className="glass-panel p-6 flex flex-col gap-5 border-l-8 border-l-blue-500 shadow-lg">
                <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-2xl font-bold mb-1 text-slate-800">{trip.id}</h3>
                    <div className="text-sm text-slate-500 font-medium bg-slate-100 px-3 py-1 rounded-full inline-block">
                      {trip.date} at {trip.time}
                    </div>
                  </div>
                  <div className={`badge px-4 py-2 shadow-sm font-bold ${trip.status === 'In Progress' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'}`}>
                    {trip.status}
                  </div>
                </div>

                <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
                  <div className="flex flex-col gap-4">
                    <div className="flex items-start gap-3">
                      <div className="w-4 h-4 rounded-full bg-blue-500 mt-1 shadow-sm"></div>
                      <div>
                        <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Pickup</div>
                        <div className="font-semibold text-slate-700">{trip.pickup}</div>
                      </div>
                    </div>
                    
                    {trip.stops && trip.stops.length > 0 && trip.stops.map((stop, i) => (
                      <div key={i} className="flex items-start gap-3 relative">
                        <div className="absolute -top-6 left-1.5 w-0.5 h-6 bg-slate-200"></div>
                        <div className="w-3 h-3 rounded-full bg-slate-300 mt-1.5 ml-0.5 shadow-sm border border-slate-400 z-10"></div>
                        <div>
                          <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Stop {i + 1}</div>
                          <div className="font-semibold text-slate-600">{stop}</div>
                        </div>
                      </div>
                    ))}
                    
                    {trip.stops && trip.stops.length > 0 && (
                      <div className="absolute ml-1.5 w-0.5 bg-slate-200" style={{ height: 'calc(100% - 3rem)', top: '1.5rem', left: '1.25rem' }}></div>
                    )}
                    <div className="flex items-start gap-3 relative">
                      {!(trip.stops?.length) && <div className="absolute -top-6 left-1.5 w-0.5 h-6 bg-slate-200"></div>}
                      <div className="w-4 h-4 rounded-full bg-emerald-500 mt-1 shadow-sm"></div>
                      <div>
                        <div className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-1">Drop-off</div>
                        <div className="font-semibold text-slate-700">{trip.drop}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-100 rounded-lg p-3 text-sm text-slate-600 flex justify-between px-4">
                  <span><strong>Passenger:</strong> {trip.user}</span>
                  <span><strong>Persons:</strong> {trip.persons}</span>
                </div>

                <div className="mt-2 flex flex-col gap-3">
                  {trip.status === 'Assigned' && (
                    <button onClick={() => handleArrived(trip.id)} className="btn btn-outline py-3 text-lg w-full shadow-sm flex justify-center gap-2 items-center bg-white border-2 border-blue-600 text-blue-700 hover:bg-blue-50">
                      <MapPin fill="currentColor" size={20} /> Arrived at Pickup
                    </button>
                  )}
                  {trip.status === 'Driver Arrived' && (
                    <button onClick={() => handleStartTrip(trip.id)} className="btn btn-primary py-4 text-lg w-full shadow-md flex justify-center gap-2 items-center">
                      <Play fill="currentColor" size={20} /> Swipe to Start Trip
                    </button>
                  )}
                  {trip.status === 'In Progress' && (
                    <>
                      <div className="flex items-center justify-center gap-2 text-emerald-600 bg-emerald-50 py-2 rounded-lg font-medium border border-emerald-100 mb-2">
                        <Radio className="animate-pulse" size={18} /> Live Location Sharing Active
                      </div>
                      <button onClick={() => handleEndTrip(trip.id)} className="btn btn-danger py-4 text-lg w-full shadow-md flex justify-center gap-2 items-center bg-red-600 hover:bg-red-700">
                        <Square fill="currentColor" size={20} /> End Trip & Log KM
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="flex flex-col gap-6">
          <h2 className="text-2xl font-bold border-b border-slate-200 pb-4 flex items-center gap-2">
            <CheckCircle className="text-emerald-500" /> Completed Rides
          </h2>
          
          {myCompletedTrips.length === 0 ? (
            <div className="glass-panel p-8 text-center text-slate-400">
              No completed trips yet today.
            </div>
          ) : (
            myCompletedTrips.map(trip => (
              <div key={trip.id} className="glass-panel p-5 border-l-4 border-l-emerald-500 opacity-80 hover:opacity-100 transition-opacity">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-lg font-bold text-slate-700">{trip.id}</h3>
                  <div className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">Completed</div>
                </div>
                <div className="text-sm text-slate-500 mb-2">
                  <MapPin size={14} className="inline mr-1" /> {trip.pickup} to {trip.drop}
                </div>
                <div className="text-xs text-slate-400 border-t border-slate-100 pt-2 mt-2">
                  Passenger: {trip.user} • Total Distance: {trip.kmUsed} km
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
