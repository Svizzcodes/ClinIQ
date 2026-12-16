import React, { useState, useEffect, useRef, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MapPin,
  Navigation,
  Clock,
  Search,
  Map as MapIcon,
  Loader2,
  ExternalLink,
  AlertCircle,
  Plus,
  Minus,
  Crosshair,
} from 'lucide-react';
import { Hospital } from '@/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export interface HospitalWithDistance extends Hospital {
  distanceKm?: number;
  timeMins?: number;
  isLiveOSM?: boolean;
}

interface HospitalMapProps {
  hospitals: Hospital[];
  onSelectHospital: (h: HospitalWithDistance) => void;
  selectedHospitalId?: string;
  autoLocate?: boolean;
  fetchLiveNearby?: boolean;
  onHospitalsLoaded?: (list: HospitalWithDistance[], origin: { lat: number; lng: number } | null) => void;
}

const haversineKm = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const estimateDriveMinutes = (distanceKm: number): number => {
  // Realistic urban emergency / city speed (~28 km/h average)
  return Math.max(2, Math.round((distanceKm / 28) * 60));
};

const createUserIcon = () =>
  L.divIcon({
    className: 'cliniq-user-marker',
    html: `
      <div style="position:relative;width:24px;height:24px;display:flex;align-items:center;justify-content:center;">
        <span style="position:absolute;inset:-6px;border-radius:9999px;background:rgba(14,165,233,0.28);animation:ping 1.8s cubic-bezier(0,0,0.2,1) infinite;"></span>
        <span style="width:16px;height:16px;border-radius:9999px;background:#0284c7;border:3px solid #ffffff;box-shadow:0 2px 10px rgba(2,132,199,0.7);"></span>
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

const createHospitalIcon = (isSelected: boolean, type: 'hospital' | 'clinic') => {
  const bg = isSelected ? '#dc2626' : type === 'hospital' ? '#ef4444' : '#0d9488';
  const scale = isSelected ? 'transform:scale(1.18);' : '';
  return L.divIcon({
    className: 'cliniq-hospital-marker',
    html: `
      <div style="width:32px;height:32px;border-radius:9999px;background:${bg};border:2.5px solid #ffffff;box-shadow:0 4px 12px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:16px;line-height:1;${scale}">
        ${type === 'hospital' ? '+' : 'C'}
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  });
};

const HospitalMap: React.FC<HospitalMapProps> = ({
  hospitals,
  onSelectHospital,
  selectedHospitalId,
  autoLocate = true,
  fetchLiveNearby = true,
  onHospitalsLoaded,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markerByIdRef = useRef<Record<string, L.Marker>>({});
  const locationReqIdRef = useRef<number>(0);

  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number; accuracy?: number } | null>(null);
  const [locationLabel, setLocationLabel] = useState<string>('');
  const [searchPin, setSearchPin] = useState('');
  const [locating, setLocating] = useState(false);
  const [searching, setSearching] = useState(false);
  const [loadingHospitals, setLoadingHospitals] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [displayedHospitals, setDisplayedHospitals] = useState<HospitalWithDistance[]>(hospitals);

  const enrichWithDistances = useCallback(
    (list: Hospital[], origin: { lat: number; lng: number } | null): HospitalWithDistance[] => {
      if (!origin) return list.map((h) => ({ ...h }));
      return list
        .map((h) => {
          const km = Number(haversineKm(origin.lat, origin.lng, h.location.lat, h.location.lng).toFixed(2));
          return {
            ...h,
            distanceKm: km,
            timeMins: estimateDriveMinutes(km),
          };
        })
        .sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
    },
    []
  );

  // Query real nearby hospitals/clinics from OpenStreetMap Overpass API with Nominatim bounded fallback
  const loadNearbyFromOSM = useCallback(
    async (origin: { lat: number; lng: number }) => {
      if (!fetchLiveNearby) {
        const enriched = enrichWithDistances(hospitals, origin);
        setDisplayedHospitals(enriched);
        onHospitalsLoaded?.(enriched, origin);
        return;
      }

      setLoadingHospitals(true);
      const query = `[out:json][timeout:8];(node["amenity"~"hospital|clinic"](around:5000,${origin.lat},${origin.lng});way["amenity"~"hospital|clinic"](around:5000,${origin.lat},${origin.lng});node["healthcare"~"hospital|clinic"](around:5000,${origin.lat},${origin.lng}););out center 20;`;

      const endpoints = [
        'https://overpass.kumi.systems/api/interpreter',
        'https://overpass-api.de/api/interpreter',
      ];

      let osmHospitals: HospitalWithDistance[] = [];
      const seenNames = new Set<string>();

      for (const endpoint of endpoints) {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 5000);
        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
            body: `data=${encodeURIComponent(query)}`,
            signal: controller.signal,
          });
          window.clearTimeout(timeoutId);
          if (!res.ok) continue;

          const data = await res.json();
          const elements = Array.isArray(data?.elements) ? data.elements : [];

          for (const el of elements) {
            const tags = el.tags || {};
            const name: string | undefined = tags.name || tags['name:en'];
            const lat = el.lat ?? el.center?.lat;
            const lng = el.lon ?? el.center?.lon;
            if (!name || typeof lat !== 'number' || typeof lng !== 'number') continue;
            const norm = name.trim().toLowerCase();
            if (seenNames.has(norm)) continue;
            seenNames.add(norm);

            const isClinic = tags.amenity === 'clinic' || tags.healthcare === 'clinic';
            const addrParts = [
              tags['addr:housenumber'],
              tags['addr:street'],
              tags['addr:suburb'] || tags['addr:neighbourhood'],
            ].filter(Boolean);

            osmHospitals.push({
              id: `osm_${el.type}_${el.id}`,
              name: name.trim(),
              address: addrParts.join(' ') || tags['addr:full'] || 'Nearby medical facility',
              city: tags['addr:city'] || tags['addr:district'] || '',
              pincode: tags['addr:postcode'] || '',
              phone: tags.phone || tags['contact:phone'] || '102',
              location: { lat, lng },
              type: isClinic ? 'clinic' : 'hospital',
              isLiveOSM: true,
            });
          }

          if (osmHospitals.length > 0) break;
        } catch {
          window.clearTimeout(timeoutId);
        }
      }

      // Fast, reliable Nominatim bounded hospital search fallback if Overpass returned nothing
      if (osmHospitals.length === 0) {
        try {
          const delta = 0.08; // ~9 km bounding box
          const viewbox = `${origin.lng - delta},${origin.lat + delta},${origin.lng + delta},${origin.lat - delta}`;
          const nomRes = await fetch(
            `https://nominatim.openstreetmap.org/search?q=hospital&format=json&viewbox=${viewbox}&bounded=1&limit=20&addressdetails=1`
          );
          if (nomRes.ok) {
            const nomData = await nomRes.json();
            if (Array.isArray(nomData)) {
              for (const item of nomData) {
                const lat = parseFloat(item.lat);
                const lng = parseFloat(item.lon);
                const rawName = item.name || item.display_name?.split(',')[0];
                if (!rawName || Number.isNaN(lat) || Number.isNaN(lng)) continue;

                // Filter out stray road/street matches that are not medical facilities
                const isMedicalClass = item.class === 'amenity' || item.class === 'healthcare';
                const isMedicalName = /hospital|clinic|medical|nursing|care|aiims|health|dispensary|infirmary|poly/i.test(rawName);
                if (!isMedicalClass && !isMedicalName) continue;

                const norm = rawName.trim().toLowerCase();
                if (seenNames.has(norm)) continue;
                seenNames.add(norm);

                const addr = item.address || {};
                const addrParts = [addr.road, addr.suburb || addr.neighbourhood].filter(Boolean);
                osmHospitals.push({
                  id: `nom_${item.place_id}`,
                  name: rawName.trim(),
                  address: addrParts.join(', ') || item.display_name?.split(',').slice(1, 3).join(', ') || 'Nearby medical facility',
                  city: addr.city || addr.town || addr.state_district || '',
                  pincode: addr.postcode || '',
                  phone: '102',
                  location: { lat, lng },
                  type: item.type === 'clinic' ? 'clinic' : 'hospital',
                  isLiveOSM: true,
                });
              }
            }
          }
        } catch {
          // Non-critical fallback
        }
      }

      const sourceList = osmHospitals.length > 0 ? osmHospitals : hospitals;
      const enriched = enrichWithDistances(sourceList, origin);
      setDisplayedHospitals(enriched);
      onHospitalsLoaded?.(enriched, origin);
      setLoadingHospitals(false);
    },
    [fetchLiveNearby, hospitals, enrichWithDistances, onHospitalsLoaded]
  );

  // Reverse geocode coordinates to a readable place name
  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
      );
      if (!res.ok) return;
      const data = await res.json();
      const addr = data?.address || {};
      const label = [
        addr.suburb || addr.neighbourhood || addr.road,
        addr.city || addr.town || addr.village || addr.state_district,
        addr.postcode,
      ]
        .filter(Boolean)
        .join(', ');
      if (label) setLocationLabel(label);
    } catch {
      // Non-critical
    }
  };

  // IP-based network geolocation fallback when browser GPS is blocked or unavailable on desktop
  const resolveIpLocation = async (): Promise<{ lat: number; lng: number; label: string } | null> => {
    const providers = [
      async () => {
        const r = await fetch('https://ipwho.is/');
        if (!r.ok) return null;
        const d = await r.json();
        if (d?.success === false || typeof d?.latitude !== 'number' || typeof d?.longitude !== 'number') return null;
        return {
          lat: d.latitude,
          lng: d.longitude,
          label: [d.city, d.region, d.postal].filter(Boolean).join(', '),
        };
      },
      async () => {
        const r = await fetch('https://ipapi.co/json/');
        if (!r.ok) return null;
        const d = await r.json();
        if (typeof d?.latitude !== 'number' || typeof d?.longitude !== 'number') return null;
        return {
          lat: d.latitude,
          lng: d.longitude,
          label: [d.city, d.region, d.postal].filter(Boolean).join(', '),
        };
      },
    ];

    for (const fetchIp of providers) {
      try {
        const res = await fetchIp();
        if (res) return res;
      } catch {
        // Try next provider
      }
    }
    return null;
  };

  const handleLocateMe = useCallback(() => {
    const reqId = ++locationReqIdRef.current;
    setErrorMsg('');

    const applyGpsSuccess = (pos: GeolocationPosition) => {
      if (reqId !== locationReqIdRef.current) return;
      const origin = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
      };
      setUserLocation(origin);
      setLocationLabel(`${origin.lat.toFixed(4)}, ${origin.lng.toFixed(4)}`);
      setLocating(false);
      reverseGeocode(origin.lat, origin.lng);
      loadNearbyFromOSM(origin);
    };

    const fallbackToIpOrError = async (denied: boolean) => {
      if (reqId !== locationReqIdRef.current) return;
      const ipLoc = await resolveIpLocation();
      if (reqId !== locationReqIdRef.current) return;
      setLocating(false);

      if (ipLoc) {
        const origin = { lat: ipLoc.lat, lng: ipLoc.lng };
        setUserLocation(origin);
        setLocationLabel(ipLoc.label ? `${ipLoc.label} (approx. via network)` : `${ipLoc.lat.toFixed(4)}, ${ipLoc.lng.toFixed(4)}`);
        if (denied) {
          setErrorMsg('Browser GPS permission denied — centered on approximate network location. Enter your pincode for street-level accuracy.');
        }
        loadNearbyFromOSM(origin);
      } else {
        setErrorMsg(
          denied
            ? 'Location access was denied. Enable browser location permission or enter your pincode/city.'
            : 'Unable to acquire GPS signal right now. Enter your pincode or city to center the map.'
        );
      }
    };

    if (!navigator.geolocation) {
      setLocating(true);
      fallbackToIpOrError(false);
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      applyGpsSuccess,
      (err) => {
        if (reqId !== locationReqIdRef.current) return;
        if (err.code === err.PERMISSION_DENIED) {
          fallbackToIpOrError(true);
          return;
        }
        // Retry with low-accuracy Wi-Fi / OS positioning before falling back to IP
        navigator.geolocation.getCurrentPosition(
          applyGpsSuccess,
          () => fallbackToIpOrError(false),
          { enableHighAccuracy: false, timeout: 6000, maximumAge: 300000 }
        );
      },
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 60000 }
    );
  }, [loadNearbyFromOSM]);

  const handleSearchPin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = searchPin.trim();
    if (!query) return;

    const reqId = ++locationReqIdRef.current;
    setLocating(false);
    setErrorMsg('');
    setSearching(true);
    try {
      const isIndianPin = /^\d{6}$/.test(query);
      let data: any[] = [];

      if (isIndianPin) {
        const pinRes = await fetch(
          `https://nominatim.openstreetmap.org/search?postalcode=${encodeURIComponent(query)}&countrycodes=in&format=json&addressdetails=1&limit=1`
        );
        data = await pinRes.json();
      } else {
        const inRes = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&countrycodes=in&format=json&addressdetails=1&limit=1`
        );
        data = await inRes.json();
      }

      if (!Array.isArray(data) || data.length === 0) {
        const globalRes = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&addressdetails=1&limit=1`
        );
        data = await globalRes.json();
      }

      if (reqId !== locationReqIdRef.current) return;

      if (Array.isArray(data) && data.length > 0) {
        const origin = {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
        };
        setUserLocation(origin);
        setLocationLabel(data[0].display_name?.split(',').slice(0, 3).join(', ') || query);
        loadNearbyFromOSM(origin);
      } else {
        setErrorMsg(`No location found for "${query}". Try a city name or full postal code.`);
      }
    } catch {
      if (reqId === locationReqIdRef.current) {
        setErrorMsg('Geocoding request failed. Please check your internet connection.');
      }
    } finally {
      if (reqId === locationReqIdRef.current) {
        setSearching(false);
      }
    }
  };

  // Initialize real Leaflet street map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const initialCenter: [number, number] = userLocation
      ? [userLocation.lat, userLocation.lng]
      : [20.5937, 78.9629]; // Neutral India overview until GPS or search resolves

    const map = L.map(mapContainerRef.current, {
      center: initialCenter,
      zoom: userLocation ? 14 : 5,
      zoomControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    markersLayerRef.current = layerGroup;

    // Ensure proper dimensions if mounted inside animated containers
    const resizeTimer = window.setTimeout(() => map.invalidateSize(), 150);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Auto-request GPS on mount when enabled
  useEffect(() => {
    if (autoLocate) {
      handleLocateMe();
    }
  }, [autoLocate, handleLocateMe]);

  // Update map center & markers whenever userLocation, displayedHospitals, or selection changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    markerByIdRef.current = {};

    if (userLocation) {
      if (userLocation.accuracy && userLocation.accuracy < 5000) {
        L.circle([userLocation.lat, userLocation.lng], {
          radius: Math.min(userLocation.accuracy, 800),
          color: '#0284c7',
          fillColor: '#38bdf8',
          fillOpacity: 0.14,
          weight: 1.5,
        }).addTo(layer);
      }

      L.marker([userLocation.lat, userLocation.lng], { icon: createUserIcon(), zIndexOffset: 500 })
        .bindPopup(
          `<div style="min-width:160px;">
            <strong style="font-size:13px;">Your Location</strong>
            ${locationLabel ? `<div style="font-size:11px;opacity:0.8;margin-top:2px;">${locationLabel}</div>` : ''}
          </div>`
        )
        .addTo(layer);
    }

    displayedHospitals.forEach((h) => {
      const isSelected = selectedHospitalId === h.id;
      const directionsUrl = userLocation
        ? `https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${h.location.lat},${h.location.lng}`
        : `https://www.google.com/maps/search/?api=1&query=${h.location.lat},${h.location.lng}`;

      const marker = L.marker([h.location.lat, h.location.lng], {
        icon: createHospitalIcon(isSelected, h.type),
        zIndexOffset: isSelected ? 400 : 100,
      })
        .bindPopup(
          `<div style="min-width:190px;font-family:inherit;">
            <div style="font-weight:700;font-size:13px;margin-bottom:4px;">${h.name}</div>
            <div style="font-size:11px;opacity:0.8;margin-bottom:6px;">${[h.address, h.city].filter(Boolean).join(', ')}</div>
            ${
              h.distanceKm !== undefined
                ? `<div style="font-size:11px;font-weight:600;color:#059669;margin-bottom:6px;">${h.distanceKm} km • ~${h.timeMins} min drive</div>`
                : ''
            }
            <a href="${directionsUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;font-size:11px;font-weight:600;color:#0284c7;text-decoration:underline;">
              Open Directions ↗
            </a>
          </div>`
        )
        .on('click', () => onSelectHospital(h))
        .addTo(layer);

      markerByIdRef.current[h.id] = marker;
    });
  }, [userLocation, locationLabel, displayedHospitals, selectedHospitalId, onSelectHospital]);

  // Smoothly fly to userLocation when it changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !userLocation) return;
    map.flyTo([userLocation.lat, userLocation.lng], 13.5, { duration: 1.0 });
  }, [userLocation]);

  const focusHospitalOnMap = (h: HospitalWithDistance) => {
    onSelectHospital(h);
    const map = mapInstanceRef.current;
    if (map) {
      map.flyTo([h.location.lat, h.location.lng], 15, { duration: 0.7 });
      const marker = markerByIdRef.current[h.id];
      if (marker) {
        window.setTimeout(() => marker.openPopup(), 350);
      }
    }
  };

  return (
    <div className="bg-card/90 backdrop-blur-xl rounded-2xl shadow-lg border border-border overflow-hidden flex flex-col h-full w-full">
      {/* Header controls */}
      <div className="p-4 border-b border-border bg-muted/40 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2 justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary/15 flex items-center justify-center">
              <MapIcon className="text-primary w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground leading-tight">Live Nearby Hospitals Map</h3>
              <p className="text-xs text-muted-foreground">
                {locating
                  ? 'Acquiring live GPS coordinates...'
                  : userLocation
                  ? `Centered on ${locationLabel || `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}`}`
                  : 'Allow GPS or enter a pincode/city to locate nearby hospitals'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSearchPin} className="flex gap-2 flex-wrap w-full lg:w-auto items-center">
            <Input
              placeholder="Enter pincode, area, or city..."
              value={searchPin}
              onChange={(e) => setSearchPin(e.target.value)}
              className="w-full sm:w-56 bg-background/80"
            />
            <Button type="submit" variant="secondary" disabled={searching}>
              {searching ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Search className="w-4 h-4 mr-1.5" />}
              Find
            </Button>
            <Button type="button" onClick={handleLocateMe} disabled={locating}>
              {locating ? (
                <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
              ) : (
                <Crosshair className="w-4 h-4 mr-1.5" />
              )}
              {locating ? 'Locating...' : 'Use My GPS'}
            </Button>
          </form>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 text-xs text-destructive bg-destructive/10 border border-destructive/25 rounded-lg px-3 py-2 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Map + Sidebar */}
      <div className="flex flex-col md:flex-row flex-1 min-h-[380px] overflow-hidden relative">
        {/* Real Interactive OpenStreetMap Canvas */}
        <div className="flex-1 relative min-h-[300px]">
          <div ref={mapContainerRef} className="w-full h-full min-h-[300px]" />

          {/* Floating zoom controls */}
          <div className="absolute top-3 right-3 z-[400] flex flex-col gap-1 bg-card/90 backdrop-blur-md border border-border rounded-xl p-1 shadow-md">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => mapInstanceRef.current?.zoomIn()}
              aria-label="Zoom in map"
            >
              <Plus className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => mapInstanceRef.current?.zoomOut()}
              aria-label="Zoom out map"
            >
              <Minus className="h-4 w-4" />
            </Button>
          </div>

          {loadingHospitals && (
            <div className="absolute bottom-3 left-3 z-[400] flex items-center gap-2 bg-card/90 backdrop-blur-md border border-border rounded-full px-3 py-1.5 text-xs font-medium shadow-md">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
              <span>Finding real nearby hospitals...</span>
            </div>
          )}
        </div>

        {/* Sidebar list */}
        <div className="w-full md:w-80 bg-card/95 border-t md:border-t-0 md:border-l border-border overflow-y-auto max-h-[260px] md:max-h-none">
          <div className="p-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider sticky top-0 bg-card/95 backdrop-blur-md border-b border-border flex items-center justify-between">
            <span>{displayedHospitals.some((h) => h.isLiveOSM) ? 'Live Nearby Facilities' : 'Available Hospitals'}</span>
            <Badge variant="secondary" className="text-[11px] font-mono">
              {displayedHospitals.length}
            </Badge>
          </div>
          <div className="divide-y divide-border">
            {displayedHospitals.map((h) => {
              const isSelected = selectedHospitalId === h.id;
              const directionsUrl = userLocation
                ? `https://www.google.com/maps/dir/?api=1&origin=${userLocation.lat},${userLocation.lng}&destination=${h.location.lat},${h.location.lng}`
                : `https://www.google.com/maps/search/?api=1&query=${h.location.lat},${h.location.lng}`;

              return (
                <div
                  key={h.id}
                  className={`p-3.5 cursor-pointer transition-colors ${
                    isSelected ? 'bg-primary/10 border-l-4 border-l-primary' : 'hover:bg-muted/60'
                  }`}
                  onClick={() => focusHospitalOnMap(h)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-foreground text-sm leading-snug">{h.name}</p>
                    <Badge variant="outline" className="text-[10px] capitalize shrink-0">
                      {h.type}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 truncate">
                    {[h.address, h.city, h.pincode].filter(Boolean).join(', ')}
                  </p>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    {h.distanceKm !== undefined ? (
                      <div className="text-xs flex gap-2">
                        <span className="bg-muted text-foreground px-2 py-0.5 rounded-md font-medium flex items-center gap-1">
                          <Navigation className="w-3 h-3 text-primary" /> {h.distanceKm} km
                        </span>
                        <span className="bg-amber-500/15 text-amber-700 dark:text-amber-300 px-2 py-0.5 rounded-md font-medium flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {h.timeMins} min
                        </span>
                      </div>
                    ) : (
                      <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> Tap to focus
                      </span>
                    )}

                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
                    >
                      Route <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HospitalMap;
