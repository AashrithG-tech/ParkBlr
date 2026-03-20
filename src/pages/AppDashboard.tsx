import React, { useState, useEffect } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Car, Bike, Navigation, Info, Search, Filter, ChevronUp, ChevronDown, Clock, CreditCard, X, CheckCircle2, Loader2 } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { cn } from '@/src/lib/utils';

// Fix Leaflet default icon issue
// @ts-ignore
import icon from 'leaflet/dist/images/marker-icon.png';
// @ts-ignore
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const createCustomIcon = (spot: ParkingSpot) => {
  const colorClass = spot.availableSlots > 10 
    ? 'bg-emerald-500' 
    : spot.availableSlots > 0 
      ? 'bg-amber-500' 
      : 'bg-rose-500';

  const iconMarkup = renderToStaticMarkup(
    <div className={`relative flex items-center justify-center w-10 h-10 rounded-2xl border-2 border-white shadow-xl ${colorClass} text-white transition-transform hover:scale-110`}>
      {spot.type === 'car' ? <Car size={20} strokeWidth={2.5} /> : <Bike size={20} strokeWidth={2.5} />}
      <div className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 ${colorClass} border-r-2 border-b-2 border-white`} />
      {spot.availableSlots === 0 && (
        <div className="absolute -top-2 -right-2 bg-rose-600 text-[8px] font-black px-1.5 py-0.5 rounded-full border border-white uppercase">
          Full
        </div>
      )}
    </div>
  );

  return L.divIcon({
    html: iconMarkup,
    className: 'custom-map-marker',
    iconSize: [40, 44],
    iconAnchor: [20, 44],
    popupAnchor: [0, -40],
  });
};

interface ParkingSpot {
  id: string;
  name: string;
  type: 'car' | 'bike';
  totalSlots: number;
  availableSlots: number;
  distance: string;
  price: string; // e.g., "₹40/hr"
  hourlyRate: number;
  lat: number;
  lng: number;
}

const INITIAL_SPOTS: ParkingSpot[] = [
  { id: '1', name: 'UB City Premium Parking', type: 'car', totalSlots: 200, availableSlots: 45, distance: '0.2 km', price: '₹100/hr', hourlyRate: 100, lat: 12.9716, lng: 77.5957 },
  { id: '2', name: 'Phoenix Marketcity Mall', type: 'car', totalSlots: 1500, availableSlots: 320, distance: '8.5 km', price: '₹40/hr', hourlyRate: 40, lat: 12.9958, lng: 77.6963 },
  { id: '3', name: 'Mantri Square Malleshwaram', type: 'car', totalSlots: 800, availableSlots: 112, distance: '4.2 km', price: '₹40/hr', hourlyRate: 40, lat: 12.9918, lng: 77.5710 },
  { id: '4', name: 'Garuda Mall Magrath Road', type: 'car', totalSlots: 400, availableSlots: 24, distance: '1.1 km', price: '₹50/hr', hourlyRate: 50, lat: 12.9701, lng: 77.6097 },
  { id: '5', name: 'Forum Mall Koramangala', type: 'car', totalSlots: 600, availableSlots: 56, distance: '5.4 km', price: '₹40/hr', hourlyRate: 40, lat: 12.9346, lng: 77.6113 },
  { id: '6', name: 'Lalbagh West Gate Parking', type: 'car', totalSlots: 100, availableSlots: 15, distance: '3.8 km', price: '₹30/hr', hourlyRate: 30, lat: 12.9507, lng: 77.5844 },
  { id: '7', name: 'Cubbon Park High Court Side', type: 'car', totalSlots: 150, availableSlots: 8, distance: '0.5 km', price: '₹30/hr', hourlyRate: 30, lat: 12.9779, lng: 77.5929 },
  { id: '8', name: 'Brigade Road BBMP Parking', type: 'car', totalSlots: 80, availableSlots: 0, distance: '0.9 km', price: '₹30/hr', hourlyRate: 30, lat: 12.9733, lng: 77.6075 },
  { id: '9', name: 'Commercial Street Bike Zone', type: 'bike', totalSlots: 200, availableSlots: 35, distance: '1.8 km', price: '₹15/hr', hourlyRate: 15, lat: 12.9822, lng: 77.6083 },
  { id: '10', name: 'Indiranagar 100ft Rd Bike', type: 'bike', totalSlots: 150, availableSlots: 62, distance: '6.2 km', price: '₹20/hr', hourlyRate: 20, lat: 12.9719, lng: 77.6412 },
  { id: '11', name: 'Jayanagar 4th Block Complex', type: 'car', totalSlots: 300, availableSlots: 42, distance: '7.1 km', price: '₹30/hr', hourlyRate: 30, lat: 12.9285, lng: 77.5832 },
  { id: '12', name: 'Malleshwaram 8th Main Bike', type: 'bike', totalSlots: 100, availableSlots: 18, distance: '4.5 km', price: '₹15/hr', hourlyRate: 15, lat: 12.9972, lng: 77.5711 },
];

// Component to handle map view changes
const MapViewHandler = ({ center, zoom }: { center: [number, number], zoom: number }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
};

export const AppDashboard = () => {
  const [spots, setSpots] = useState<ParkingSpot[]>(INITIAL_SPOTS);
  const [filter, setFilter] = useState<'all' | 'car' | 'bike'>('all');
  const [selectedSpot, setSelectedSpot] = useState<ParkingSpot | null>(null);
  const [isPanelExpanded, setIsPanelExpanded] = useState(true);
  const [isParking, setIsParking] = useState<string | null>(null);
  
  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [mapCenter, setMapCenter] = useState<[number, number]>([12.9716, 77.5946]);
  const [mapZoom, setMapZoom] = useState(13);

  // Timer & Fee State
  const [parkingStartTime, setParkingStartTime] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [lastSession, setLastSession] = useState<{ duration: string, fee: number, spotName: string } | null>(null);

  const timerRef = React.useRef<NodeJS.Timeout | null>(null);

  const filteredSpots = spots.filter(spot => 
    filter === 'all' ? true : spot.type === filter
  );

  useEffect(() => {
    if (isParking && parkingStartTime) {
      timerRef.current = setInterval(() => {
        setElapsedSeconds(Math.floor((Date.now() - parkingStartTime) / 1000));
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isParking, parkingStartTime]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery) return;
    
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery + ' Bengaluru')}`);
      const data = await response.json();
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        setMapCenter([parseFloat(lat), parseFloat(lon)]);
        setMapZoom(15);
      }
    } catch (error) {
      console.error('Search failed:', error);
    }
  };

  const handlePark = (id: string) => {
    const spot = spots.find(s => s.id === id);
    if (!spot || spot.availableSlots === 0) return;

    setSpots(prevSpots => prevSpots.map(s => {
      if (s.id === id) return { ...s, availableSlots: s.availableSlots - 1 };
      return s;
    }));
    
    setIsParking(id);
    setParkingStartTime(Date.now());
    setElapsedSeconds(0);
    setMapCenter([spot.lat, spot.lng]);
    setMapZoom(18); // Zoom in on park
    setSelectedSpot(spot);
  };

  const handleLeave = (id: string) => {
    const spot = spots.find(s => s.id === id);
    if (!spot) return;

    const durationInHours = elapsedSeconds / 3600;
    const finalFee = Math.max(spot.hourlyRate, Math.ceil(durationInHours * spot.hourlyRate));
    
    setLastSession({
      duration: formatTime(elapsedSeconds),
      fee: finalFee,
      spotName: spot.name
    });

    setIsProcessingPayment(true);
    
    // Simulate payment processing
    setTimeout(() => {
      setSpots(prevSpots => prevSpots.map(s => {
        if (s.id === id) return { ...s, availableSlots: s.availableSlots + 1 };
        return s;
      }));

      setIsParking(null);
      setParkingStartTime(null);
      setElapsedSeconds(0);
      setIsProcessingPayment(false);
      setShowSummary(true);
      setMapZoom(14);
    }, 3000);
  };

  const handleNavigate = (spot: ParkingSpot) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${spot.lat},${spot.lng}`;
    window.open(url, '_blank');
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h + 'h ' : ''}${m}m ${s}s`;
  };

  const currentSpot = spots.find(s => s.id === isParking);
  const currentFee = currentSpot ? Math.max(currentSpot.hourlyRate, Math.ceil((elapsedSeconds / 3600) * currentSpot.hourlyRate)) : 0;

  return (
    <div className="relative h-screen w-full bg-zinc-100 dark:bg-zinc-950 overflow-hidden">
      {/* Leaflet Map */}
      <div className="absolute inset-0 z-0">
        <MapContainer 
          center={mapCenter} 
          zoom={mapZoom} 
          style={{ height: '100%', width: '100%' }}
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapViewHandler center={mapCenter} zoom={mapZoom} />
          {filteredSpots.map(spot => (
            <Marker 
              key={spot.id} 
              position={[spot.lat, spot.lng]}
              icon={createCustomIcon(spot)}
              eventHandlers={{
                click: () => {
                  setSelectedSpot(spot);
                  setMapCenter([spot.lat, spot.lng]);
                },
              }}
            >
              <Popup>
                <div className="p-1">
                  <h5 className="font-bold">{spot.name}</h5>
                  <p className="text-xs">{spot.availableSlots} slots available</p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Top Controls */}
      <div className="absolute top-24 left-1/2 -translate-x-1/2 w-full max-w-md px-6 z-30">
        <form onSubmit={handleSearch} className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl p-2 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xl flex items-center gap-2">
          <div className="flex-1 flex items-center gap-2 px-3">
            <Search size={18} className="text-zinc-400" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search area in Bengaluru..." 
              className="bg-transparent border-none outline-none text-sm w-full text-zinc-900 dark:text-white"
            />
          </div>
          <button type="submit" className="hidden">Search</button>
          <div className="h-8 w-px bg-zinc-200 dark:bg-zinc-800 mx-1" />
          <div className="flex gap-1">
            <button 
              type="button"
              onClick={() => setFilter('car')}
              className={cn(
                "p-2 rounded-xl transition-all",
                filter === 'car' ? "bg-indigo-600 text-white" : "hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500"
              )}
            >
              <Car size={18} />
            </button>
            <button 
              type="button"
              onClick={() => setFilter('bike')}
              className={cn(
                "p-2 rounded-xl transition-all",
                filter === 'bike' ? "bg-indigo-600 text-white" : "hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500"
              )}
            >
              <Bike size={18} />
            </button>
            <button 
              type="button"
              onClick={() => setFilter('all')}
              className={cn(
                "p-2 rounded-xl transition-all",
                filter === 'all' ? "bg-indigo-600 text-white" : "hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500"
              )}
            >
              <Filter size={18} />
            </button>
          </div>
        </form>
      </div>

      {/* Active Parking Session Overlay */}
      <AnimatePresence>
        {isParking && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-44 left-1/2 -translate-x-1/2 w-full max-w-md px-6 z-30"
          >
            <div className="bg-indigo-600 text-white p-4 rounded-2xl shadow-2xl flex items-center justify-between border border-white/20">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center animate-pulse">
                  <Clock size={20} />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider font-bold opacity-70">Active Session</div>
                  <div className="text-lg font-black tabular-nums">{formatTime(elapsedSeconds)}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] uppercase tracking-wider font-bold opacity-70">Current Fee</div>
                <div className="text-lg font-black">₹{currentFee}</div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Panel */}
      <div className={cn(
        "absolute bottom-0 left-0 right-0 z-40 transition-all duration-500 ease-in-out",
        isPanelExpanded ? "h-[45vh]" : "h-20"
      )}>
        <div className="h-full bg-white dark:bg-zinc-900 rounded-t-[40px] shadow-[0_-20px_50px_rgba(0,0,0,0.1)] border-t border-zinc-200 dark:border-zinc-800 flex flex-col">
          {/* Handle */}
          <button 
            onClick={() => setIsPanelExpanded(!isPanelExpanded)}
            className="w-full flex justify-center py-4"
          >
            <div className="w-12 h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full" />
          </button>

          <div className="px-6 pb-4 flex items-center justify-between">
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Nearby Parking</h3>
            <span className="text-xs font-medium text-zinc-500">{filteredSpots.length} locations found</span>
          </div>

          <div className="flex-1 overflow-x-auto overflow-y-hidden flex gap-4 px-6 pb-8 no-scrollbar">
            {filteredSpots.map(spot => (
              <motion.div
                key={spot.id}
                layoutId={spot.id}
                onClick={() => {
                  setSelectedSpot(spot);
                  setMapCenter([spot.lat, spot.lng]);
                }}
                className={cn(
                  "min-w-[280px] h-full bg-zinc-50 dark:bg-zinc-800/50 rounded-3xl p-6 border transition-all cursor-pointer flex flex-col justify-between",
                  selectedSpot?.id === spot.id 
                    ? "border-indigo-600 ring-2 ring-indigo-600/20" 
                    : "border-zinc-100 dark:border-zinc-800"
                )}
              >
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center",
                      spot.availableSlots > 0 ? "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600" : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400"
                    )}>
                      {spot.type === 'car' ? <Car size={24} /> : <Bike size={24} />}
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-zinc-900 dark:text-white">{spot.price}</div>
                      <div className="text-xs text-zinc-500">{spot.distance}</div>
                    </div>
                  </div>
                  <h4 className="text-lg font-bold text-zinc-900 dark:text-white mb-1">{spot.name}</h4>
                  <div className="flex items-center gap-2">
                    <div className={cn(
                      "w-2 h-2 rounded-full",
                      spot.availableSlots > 10 ? "bg-emerald-500" : spot.availableSlots > 0 ? "bg-amber-500" : "bg-rose-500"
                    )} />
                    <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                      {spot.availableSlots} / {spot.totalSlots} slots available
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNavigate(spot);
                    }}
                    className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all"
                    title="Get Directions"
                  >
                    <Navigation size={20} />
                  </button>
                  <button 
                    disabled={(spot.availableSlots === 0 && isParking !== spot.id) || (isParking !== null && isParking !== spot.id) || isProcessingPayment}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isParking === spot.id) {
                        handleLeave(spot.id);
                      } else {
                        handlePark(spot.id);
                      }
                    }}
                    className={cn(
                      "flex-1 py-3 rounded-xl font-bold text-sm transition-all active:scale-95 flex items-center justify-center gap-2",
                      isParking === spot.id 
                        ? "bg-rose-600 text-white hover:bg-rose-700" 
                        : spot.availableSlots > 0 
                          ? "bg-indigo-600 text-white hover:bg-indigo-700" 
                          : "bg-zinc-200 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed"
                    )}
                  >
                    {isProcessingPayment && isParking === spot.id ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Processing...
                      </>
                    ) : (
                      isParking === spot.id ? "Leave & Pay" : "Park Here"
                    )}
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Payment Processing Modal */}
      <AnimatePresence>
        {isProcessingPayment && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 w-full max-w-sm rounded-[32px] p-10 text-center shadow-2xl border border-zinc-200 dark:border-zinc-800"
            >
              <div className="relative w-24 h-24 mx-auto mb-8">
                <div className="absolute inset-0 border-4 border-indigo-600/20 rounded-full" />
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 border-4 border-t-indigo-600 rounded-full"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <CreditCard size={32} className="text-indigo-600" />
                </div>
              </div>
              <h2 className="text-2xl font-black text-zinc-900 dark:text-white mb-2">Processing Payment</h2>
              <p className="text-zinc-500 text-sm">Please do not close the app while we secure your transaction.</p>
              
              <div className="mt-8 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-2xl border border-zinc-100 dark:border-zinc-800">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-zinc-500">Amount to pay</span>
                  <span className="font-bold text-zinc-900 dark:text-white">₹{lastSession?.fee}</span>
                </div>
                <div className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden mt-4">
                  <motion.div 
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 3 }}
                    className="h-full bg-indigo-600"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Summary Modal */}
      <AnimatePresence>
        {showSummary && lastSession && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 w-full max-w-sm rounded-[32px] overflow-hidden shadow-2xl border border-zinc-200 dark:border-zinc-800"
            >
              <div className="bg-indigo-600 p-8 text-white text-center">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 size={32} />
                </div>
                <h2 className="text-2xl font-black">Parking Summary</h2>
                <p className="opacity-70 text-sm">Payment Successful</p>
              </div>
              
              <div className="p-8 space-y-6">
                <div className="flex justify-between items-center pb-4 border-b border-zinc-100 dark:border-zinc-800">
                  <div className="flex items-center gap-3 text-zinc-500">
                    <MapPin size={18} />
                    <span className="text-sm font-medium">Location</span>
                  </div>
                  <span className="font-bold text-zinc-900 dark:text-white">{lastSession.spotName}</span>
                </div>
                
                <div className="flex justify-between items-center pb-4 border-b border-zinc-100 dark:border-zinc-800">
                  <div className="flex items-center gap-3 text-zinc-500">
                    <Clock size={18} />
                    <span className="text-sm font-medium">Duration</span>
                  </div>
                  <span className="font-bold text-zinc-900 dark:text-white">{lastSession.duration}</span>
                </div>
                
                <div className="flex justify-between items-center pt-2">
                  <div className="flex items-center gap-3 text-indigo-600">
                    <CreditCard size={18} />
                    <span className="text-sm font-bold">Total Paid</span>
                  </div>
                  <span className="text-2xl font-black text-zinc-900 dark:text-white">₹{lastSession.fee}</span>
                </div>

                <button 
                  onClick={() => setShowSummary(false)}
                  className="w-full py-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold rounded-2xl hover:scale-[1.02] transition-transform active:scale-95"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Action Buttons */}
      <div className="absolute right-6 bottom-[50vh] flex flex-col gap-3 z-30">
        <button 
          onClick={() => {
            setMapCenter([12.9716, 77.5946]);
            setMapZoom(13);
          }}
          className="w-12 h-12 bg-white dark:bg-zinc-900 rounded-2xl shadow-xl flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-indigo-600 transition-colors border border-zinc-200 dark:border-zinc-800"
        >
          <Navigation size={20} />
        </button>
        <button className="w-12 h-12 bg-white dark:bg-zinc-900 rounded-2xl shadow-xl flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-indigo-600 transition-colors border border-zinc-200 dark:border-zinc-800">
          <Info size={20} />
        </button>
      </div>
    </div>
  );
};
