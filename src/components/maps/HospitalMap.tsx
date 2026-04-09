import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Clock, Search, Map as MapIcon } from 'lucide-react';
import { Hospital } from '@/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface HospitalMapProps {
  hospitals: Hospital[];
  onSelectHospital: (h: Hospital) => void;
}

const mockUserLocation = { lat: 28.6139, lng: 77.2090 }; // Mock Delhi center

const HospitalMap: React.FC<HospitalMapProps> = ({ hospitals, onSelectHospital }) => {
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [searchPin, setSearchPin] = useState('');
  const [distances, setDistances] = useState<Record<string, { distanceKm: number, timeMins: number }>>({});
  const [zoom, setZoom] = useState(1);

  const [errorMsg, setErrorMsg] = useState('');

  const handleLocateMe = () => {
    setErrorMsg('');
    if (!navigator.geolocation) {
      setErrorMsg('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const newLoc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(newLoc);
        calculateDistances(newLoc);
      },
      (err) => {
        setErrorMsg('Unable to retrieve location. Please allow permissions.');
        console.error(err);
      }
    );
  };

  const handleSearchPin = async () => {
    if (!searchPin) return;
    setErrorMsg('');
    try {
      // True Geocoding via Nominatim
      const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${searchPin}&countryCodes=in&format=json`);
      const data = await res.json();
      if (data && data.length > 0) {
        const newLoc = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
        setUserLocation(newLoc);
        calculateDistances(newLoc);
      } else {
        setErrorMsg('Could not resolve location from provided input.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to resolve location API.');
    }
  };

  const calculateDistances = (origin: {lat: number, lng: number}) => {
    const distMap: Record<string, { distanceKm: number, timeMins: number }> = {};
    hospitals.forEach(h => {
      // Very rough euclidean distance to km conversion (1 deg ~ 111km)
      const dx = h.location.lat - origin.lat;
      const dy = h.location.lng - origin.lng;
      const distDeg = Math.sqrt(dx * dx + dy * dy);
      const distanceKm = Math.max(0.5, distDeg * 111); // min 0.5km
      // Assume Avg speed 30km/h in city -> 2 min per km
      const timeMins = Math.ceil(distanceKm * 2) + Math.floor(Math.random() * 5); // add random traffic
      
      distMap[h.id] = {
        distanceKm: Number(distanceKm.toFixed(1)),
        timeMins,
      };
    });
    setDistances(distMap);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border overflow-hidden flex flex-col h-full w-full">
      {/* Header controls */}
      <div className="p-4 border-b bg-slate-50 flex gap-2 flex-wrap items-center">
        <MapIcon className="text-primary w-5 h-5 mr-2" />
        <h3 className="font-semibold text-slate-800 mr-auto">Nearby Hospitals Map</h3>
        
        <div className="flex gap-2 w-full md:w-auto">
          <Input 
            placeholder="Enter Pincode or City..." 
            value={searchPin}
            onChange={(e) => setSearchPin(e.target.value)}
            className="w-full md:w-48"
          />
          <Button variant="secondary" onClick={handleSearchPin}>
            <Search className="w-4 h-4 mr-2" /> Find
          </Button>
          <Button onClick={handleLocateMe}>
            <Navigation className="w-4 h-4 mr-2" /> Locate Me
          </Button>
          <div className="flex items-center gap-1 border rounded-md px-1 bg-white">
            <Button variant="ghost" size="sm" onClick={() => setZoom(z => Math.max(0.5, z - 0.2))} className="px-2 h-8">-</Button>
            <span className="text-xs font-mono w-8 text-center">{Math.round(zoom * 100)}%</span>
            <Button variant="ghost" size="sm" onClick={() => setZoom(z => Math.min(3, z + 0.2))} className="px-2 h-8">+</Button>
          </div>
        </div>
        {errorMsg && <p className="text-xs text-destructive w-full mt-2 font-medium">{errorMsg}</p>}
      </div>

      <div className="flex flex-1 overflow-hidden relative">
        {/* The visual "Map" representation overlay */}
        <div className="flex-1 bg-slate-100 relative overflow-hidden" 
             style={{ backgroundImage: `radial-gradient(#cbd5e1 ${Math.max(1, zoom)}px, transparent ${Math.max(1, zoom)}px)`, backgroundSize: `${20 * zoom}px ${20 * zoom}px` }}>
          
          <div className="absolute inset-0">
            {/* Mock roads SVG lines scaled by zoom */}
          <svg className="absolute inset-0 w-full h-full opacity-20 pointer-events-none" style={{ transform: `scale(${zoom})`, transformOrigin: 'center' }}>
            <path d="M0,100 Q300,200 500,50 T700,300" stroke="#64748b" strokeWidth="8" fill="none" />
            <path d="M100,0 V500 M300,0 V500 M500,0 V500" stroke="#64748b" strokeWidth="4" fill="none" />
          </svg>

          {userLocation ? (
            <div className="absolute inset-0 p-4 transition-all">
              {/* User point */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center">
                <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg animate-pulse" />
                <span className="text-xs font-bold text-blue-700 bg-white/80 px-1 rounded mt-1 shadow-sm">You are here</span>
              </div>

              {/* Hospital points (simulated clustered around center) */}
              {hospitals.map((h, idx) => {
                const distInfo = distances[h.id];
                // Pseudo-random screen placement based on lat/lng differences from origin
                // If dx is positive, move right. If dy is positive, move up.
                const dx = (h.location.lat - userLocation.lat) * 2000 * zoom; // scale factor
                const dy = (h.location.lng - userLocation.lng) * 2000 * zoom;
                
                // Keep strictly bound visually without cutting off bounds
                const left = Math.min(Math.max(50 + dx, 5), 95);
                const top = Math.min(Math.max(50 - dy, 5), 95);

                return (
                  <div key={h.id} 
                    className="absolute group flex flex-col items-center hover:z-20 transition-all cursor-pointer"
                    style={{ left: `${left}%`, top: `${top}%` }}
                    onClick={() => onSelectHospital(h)}
                  >
                    <div className="bg-red-500 text-white p-1.5 rounded-full shadow-md group-hover:scale-110 transition-transform hidden md:flex items-center justify-center">
                      <MapPin className="w-5 h-5" />
                    </div>
                    
                    <div className="bg-white border shadow-xl rounded-lg p-2 mt-2 hidden group-hover:block absolute top-8 w-48 z-30">
                      <p className="font-semibold text-sm truncate">{h.name}</p>
                      {distInfo && (
                        <div className="text-xs text-slate-600 mt-1 flex flex-col gap-1">
                          <span className="flex items-center"><Navigation className="w-3 h-3 mr-1 inline" /> {distInfo.distanceKm} km away</span>
                          <span className="flex items-center text-orange-600 font-medium"><Clock className="w-3 h-3 mr-1 inline" /> {distInfo.timeMins} min travel time</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-white/50 backdrop-blur-sm">
              <div className="text-center">
                <MapIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500">Provide location to view map radar</p>
              </div>
            </div>
          )}
          </div>
        </div>

        {/* Sidebar list */}
        <div className="w-72 bg-white border-l overflow-y-auto">
          <div className="p-3 text-xs font-semibold text-slate-500 uppercase tracking-wider sticky top-0 bg-white border-b">
            Available Hospitals
          </div>
          <div className="divide-y">
            {hospitals.map(h => (
              <div 
                key={h.id} 
                className="p-3 hover:bg-slate-50 cursor-pointer transition-colors"
                onClick={() => onSelectHospital(h)}
              >
                <p className="font-semibold text-slate-800 text-sm">{h.name}</p>
                <p className="text-xs text-slate-500 mt-0.5 truncate">{h.address}, {h.city}</p>
                
                {distances[h.id] && (
                  <div className="mt-2 text-xs flex gap-3 text-slate-600">
                    <span className="bg-slate-100 px-1.5 py-0.5 rounded">{distances[h.id].distanceKm} km</span>
                    <span className="bg-orange-50 text-orange-700 px-1.5 py-0.5 rounded flex items-center">
                      <Clock className="w-3 h-3 mr-1" /> {distances[h.id].timeMins} mins
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HospitalMap;
