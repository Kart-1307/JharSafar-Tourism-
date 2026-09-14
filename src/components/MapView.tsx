import React, { useEffect, useRef, useState } from 'react';
import { Destination, Vehicle, DriverBid } from '../types';
import { JHARKHAND_DESTINATIONS } from '../lib/geoData';
import { MapPin, Navigation, Car, CheckCircle2 } from 'lucide-react';

interface MapViewProps {
  destinations?: Destination[];
  onBookRide?: (ride: { driver: string; type: string; price: number; eta: string; route: string }) => void;
}

export const MapView: React.FC<MapViewProps> = ({ destinations = JHARKHAND_DESTINATIONS, onBookRide }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const routeControlRef = useRef<any>(null);
  const vehicleLayerRef = useRef<any>(null);
  const vehicleTimerRef = useRef<any>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [fromInput, setFromInput] = useState('Ranchi Railway Station');
  const [toInput, setToInput] = useState('Netarhat Sunrise Point');
  const [routeStats, setRouteStats] = useState<{ distanceKm: string; travelTime: string; fare: number } | null>(null);
  const [proposedFare, setProposedFare] = useState<string>('1850');
  const [driverBids, setDriverBids] = useState<DriverBid[]>([]);
  const [bookedRide, setBookedRide] = useState<{ driver: string; price: number; eta: string } | null>(null);

  // Simulated live drivers
  const [vehicles, setVehicles] = useState<Vehicle[]>([
    { id: 'T1', type: 'taxi', name: 'Ramesh Mahato', rating: 4.8, base: 60, per_km: 13, vehicle: 'Swift Dzire (AC)' },
    { id: 'T2', type: 'taxi', name: 'Anita Soren', rating: 4.9, base: 50, per_km: 12, vehicle: 'Innova Crysta' },
    { id: 'A1', type: 'auto', name: 'Suresh Prasad', rating: 4.6, base: 35, per_km: 8, vehicle: 'Bajaj Auto' },
    { id: 'T3', type: 'taxi', name: 'Dinesh Munda', rating: 4.7, base: 55, per_km: 14, vehicle: 'Mahindra Scorpio' }
  ]);

  // Initialize Leaflet Map
  useEffect(() => {
    const timer = setTimeout(() => {
      initMap();
    }, 200);

    return () => {
      clearTimeout(timer);
      if (vehicleTimerRef.current) clearInterval(vehicleTimerRef.current);
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove();
        } catch {
          // ignore
        }
        mapInstanceRef.current = null;
      }
    };
  }, []);

  const initMap = () => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) {
      mapInstanceRef.current.invalidateSize();
      return;
    }

    const L = (window as any).L;
    if (!L) {
      setTimeout(initMap, 200);
      return;
    }

    const map = L.map(mapContainerRef.current).setView([23.55, 85.35], 8);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    mapInstanceRef.current = map;

    // Add Destination Markers from Real GeoData
    destinations.forEach((dest) => {
      const marker = L.circleMarker([dest.lat, dest.lon], {
        radius: 7,
        color: '#2563eb',
        fillColor: '#60a5fa',
        fillOpacity: 0.85,
        weight: 2
      }).addTo(map);

      marker.bindPopup(`
        <div style="font-family:inherit;min-width:180px;">
          <strong style="font-size:14px;color:#fff">${dest.name}</strong>
          <div style="font-size:11px;color:#94a3b8;margin-top:2px">${dest.district} • ${dest.category.toUpperCase()}</div>
          <p style="font-size:12px;margin:6px 0;color:#cbd5e1">${dest.description.slice(0, 80)}...</p>
          <button id="marker-btn-${dest.id}" style="width:100%;padding:5px 8px;background:#2563eb;color:#fff;border:none;border-radius:6px;font-size:11px;font-weight:600;cursor:pointer">
            Plan Route Here 🚗
          </button>
        </div>
      `);

      marker.on('popupopen', () => {
        setTimeout(() => {
          const btn = document.getElementById(`marker-btn-${dest.id}`);
          if (btn) {
            btn.onclick = () => {
              setToInput(dest.name);
              calculateRoute('Ranchi Railway Station', dest.name);
            };
          }
        }, 50);
      });
    });

    spawnVehicles(23.3441, 85.3096);
    setIsLoading(false);
  };

  const spawnVehicles = (centerLat: number, centerLon: number) => {
    const L = (window as any).L;
    if (!L || !mapInstanceRef.current) return;

    if (vehicleLayerRef.current) {
      vehicleLayerRef.current.clearLayers();
    } else {
      vehicleLayerRef.current = L.layerGroup().addTo(mapInstanceRef.current);
    }

    const updated = vehicles.map((v) => ({
      ...v,
      pos: {
        lat: centerLat + (Math.random() - 0.5) * 0.05,
        lon: centerLon + (Math.random() - 0.5) * 0.05
      }
    }));
    setVehicles(updated);

    updated.forEach((v) => {
      if (!v.pos) return;
      const isAuto = v.type === 'auto';
      const m = L.circleMarker([v.pos.lat, v.pos.lon], {
        radius: 8,
        color: isAuto ? '#f59e0b' : '#3b82f6',
        fillColor: isAuto ? '#fbbf24' : '#60a5fa',
        fillOpacity: 0.9,
        weight: 2
      });
      m.bindPopup(`<b>${v.name}</b><br>${v.vehicle}<br>Base ₹${v.base} + ₹${v.per_km}/km<br>⭐ ${v.rating}`);
      m.addTo(vehicleLayerRef.current);
    });

    // Start motion interval
    if (vehicleTimerRef.current) clearInterval(vehicleTimerRef.current);
    vehicleTimerRef.current = setInterval(() => {
      if (!mapInstanceRef.current || !vehicleLayerRef.current) return;
      setVehicles((prev) =>
        prev.map((v) => {
          if (!v.pos) return v;
          return {
            ...v,
            pos: {
              lat: v.pos.lat + (Math.random() - 0.5) * 0.003,
              lon: v.pos.lon + (Math.random() - 0.5) * 0.003
            }
          };
        })
      );
    }, 5000);
  };

  // OpenStreetMap Nominatim Geocoding
  const geocodeLocation = async (query: string): Promise<{ lat: number; lon: number } | null> => {
    // Check known local coordinates first
    const qLower = query.toLowerCase();
    const match = destinations.find(
      (d) => qLower.includes(d.id) || qLower.includes(d.name.toLowerCase()) || d.name.toLowerCase().includes(qLower)
    );
    if (match) return { lat: match.lat, lon: match.lon };

    if (qLower.includes('ranchi')) return { lat: 23.3441, lon: 85.3096 };
    if (qLower.includes('netarhat')) return { lat: 23.4764, lon: 84.2694 };
    if (qLower.includes('patratu')) return { lat: 23.6372, lon: 85.3087 };
    if (qLower.includes('hundru')) return { lat: 23.4475, lon: 85.6558 };
    if (qLower.includes('betla')) return { lat: 23.8833, lon: 84.1833 };
    if (qLower.includes('deoghar')) return { lat: 24.4925, lon: 86.6997 };

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query + ', Jharkhand, India')}`
      );
      const data = await res.json();
      if (data && data[0]) {
        return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) };
      }
    } catch {
      // fallback
    }
    return null;
  };

  const calculateRoute = async (originStr?: string, destStr?: string) => {
    const from = originStr || fromInput;
    const to = destStr || toInput;
    const L = (window as any).L;
    if (!L || !mapInstanceRef.current) return;

    const origin = from ? await geocodeLocation(from) : { lat: 23.3441, lon: 85.3096 };
    const dest = await geocodeLocation(to);

    if (!origin || !dest) {
      alert('Could not resolve location coordinates. Try choosing one from quick destination pills!');
      return;
    }

    if (routeControlRef.current) {
      mapInstanceRef.current.removeControl(routeControlRef.current);
      routeControlRef.current = null;
    }

    routeControlRef.current = L.Routing.control({
      router: L.Routing.osrmv1({ serviceUrl: 'https://router.project-osrm.org/route/v1' }),
      waypoints: [L.latLng(origin.lat, origin.lon), L.latLng(dest.lat, dest.lon)],
      show: false,
      fitSelectedRoutes: true,
      lineOptions: {
        addWaypoints: false,
        styles: [{ color: '#3b82f6', opacity: 0.85, weight: 6 }]
      },
      createMarker: (i: number, wp: any) => {
        return L.marker(wp.latLng, {
          title: i === 0 ? 'Origin' : 'Destination'
        });
      }
    }).addTo(mapInstanceRef.current);

    routeControlRef.current.on('routesfound', (e: any) => {
      const r = e.routes[0];
      const distKm = (r.summary.totalDistance / 1000).toFixed(1);
      const totalMinutes = Math.round(r.summary.totalTime / 60);
      const hrs = Math.floor(totalMinutes / 60);
      const mins = totalMinutes % 60;
      const formattedTime = hrs > 0 ? `${hrs} hr ${mins} min` : `${mins} min`;
      const estFare = Math.round(parseFloat(distKm) * 12 + 60);

      setRouteStats({
        distanceKm: distKm,
        travelTime: formattedTime,
        fare: estFare
      });
      setProposedFare(estFare.toString());
      spawnVehicles(dest.lat, dest.lon);
    });
  };

  const handleProposeFare = () => {
    const pf = parseFloat(proposedFare);
    if (!pf || isNaN(pf)) {
      alert('Please specify a valid numeric fare.');
      return;
    }
    const dist = routeStats ? parseFloat(routeStats.distanceKm) : 10;
    const bids: DriverBid[] = vehicles.map((v) => {
      const minRequired = Math.round(v.base + v.per_km * dist);
      return {
        driver: v,
        minFare: minRequired,
        accept: pf >= minRequired
      };
    });
    setDriverBids(bids);
  };

  const handleConfirmRide = (driver: Vehicle, fare: number) => {
    const ride = {
      driver: driver.name,
      type: driver.type,
      price: fare,
      eta: `${Math.floor(Math.random() * 8) + 4} mins`,
      route: `${fromInput} → ${toInput}`
    };
    setBookedRide(ride);
    if (onBookRide) {
      onBookRide(ride);
    }
  };

  return (
    <div className="bg-[#0b1836] border border-white/10 rounded-2xl p-5 shadow-xl">
      {/* Header & Quick Preset Destinations */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Navigation className="w-5 h-5 text-blue-400" />
            <span>Interactive GIS Map & Route Planning</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            OSRM Live routing across Jharkhand highways with real-time driver fare negotiation.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            OSM Geodata Connected
          </span>
        </div>
      </div>

      {/* Preset Route Pills */}
      <div className="flex items-center gap-2 flex-wrap mb-4 pb-1">
        <span className="text-xs text-slate-400 font-medium">Quick Routes:</span>
        {[
          { from: 'Ranchi', to: 'Netarhat', label: 'Ranchi → Netarhat (154 km)' },
          { from: 'Ranchi', to: 'Patratu Valley & Dam', label: 'Ranchi → Patratu (38 km)' },
          { from: 'Ranchi', to: 'Hundru Falls', label: 'Ranchi → Hundru Falls (45 km)' },
          { from: 'Ranchi', to: 'Betla National Park', label: 'Ranchi → Betla Safari (165 km)' },
          { from: 'Ranchi', to: 'Baba Baidyanath Dham', label: 'Ranchi → Deoghar (250 km)' }
        ].map((p, idx) => (
          <button
            key={idx}
            onClick={() => {
              setFromInput(p.from);
              setToInput(p.to);
              calculateRoute(p.from, p.to);
            }}
            className="text-xs px-2.5 py-1 rounded-md bg-white/5 hover:bg-blue-600/20 text-blue-300 hover:text-white border border-white/10 hover:border-blue-500/50 transition-all cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Origin & Destination Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-4">
        <div className="md:col-span-5">
          <label className="block text-[11px] font-medium text-slate-400 mb-1">Origin Point</label>
          <div className="relative">
            <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              id="input-route-from"
              type="text"
              value={fromInput}
              onChange={(e) => setFromInput(e.target.value)}
              placeholder="e.g. Ranchi Railway Station"
              className="w-full pl-9 pr-3 py-2 bg-[#07132a] border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="md:col-span-5">
          <label className="block text-[11px] font-medium text-slate-400 mb-1">Destination</label>
          <div className="relative">
            <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-400" />
            <input
              id="input-route-to"
              type="text"
              value={toInput}
              onChange={(e) => setToInput(e.target.value)}
              placeholder="e.g. Netarhat or Betla"
              className="w-full pl-9 pr-3 py-2 bg-[#07132a] border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="md:col-span-2 flex items-end">
          <button
            id="btn-calc-route"
            onClick={() => calculateRoute()}
            className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold shadow-md shadow-blue-600/20 transition-all flex items-center justify-center gap-1.5"
          >
            <Car className="w-3.5 h-3.5" />
            <span>Map Route</span>
          </button>
        </div>
      </div>

      {/* Map Container with Skeleton Fallback */}
      <div className="relative w-full h-[420px] rounded-xl overflow-hidden border border-white/10 shadow-inner bg-[#07132a]">
        {isLoading && (
          <div className="absolute inset-0 z-20 skeleton flex items-center justify-center text-slate-400 text-xs">
            <div className="flex flex-col items-center gap-2">
              <div className="w-8 h-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
              <span>Loading Leaflet GIS & Geodata spots...</span>
            </div>
          </div>
        )}
        <div ref={mapContainerRef} className="w-full h-full" id="map" />
      </div>

      {/* Route Summary Bar */}
      {routeStats && (
        <div className="mt-3 p-3 rounded-xl bg-blue-950/40 border border-blue-500/30 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-4">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase">Distance</span>
              <strong className="text-white font-semibold text-sm">{routeStats.distanceKm} km</strong>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase">Travel Time</span>
              <strong className="text-white font-semibold text-sm">{routeStats.travelTime}</strong>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] uppercase">Base Estimate</span>
              <strong className="text-blue-400 font-semibold text-sm">₹{routeStats.fare}</strong>
            </div>
          </div>

          {/* Propose Custom Fare */}
          <div className="flex items-center gap-2">
            <span className="text-slate-300 font-medium">Propose Fare:</span>
            <div className="relative w-28">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">₹</span>
              <input
                type="number"
                value={proposedFare}
                onChange={(e) => setProposedFare(e.target.value)}
                className="w-full pl-6 pr-2 py-1 bg-[#07132a] border border-white/15 rounded-md text-xs text-white font-semibold"
              />
            </div>
            <button
              onClick={handleProposeFare}
              className="px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors"
            >
              Match Drivers
            </button>
          </div>
        </div>
      )}

      {/* Driver Bids Container */}
      {driverBids.length > 0 && (
        <div className="mt-4 p-4 rounded-xl bg-white/[0.02] border border-white/10">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center justify-between">
            <span>Nearby Drivers & Bid Responses ({driverBids.length})</span>
            <span className="text-slate-400 lowercase font-normal">trip distance: {routeStats?.distanceKm} km</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {driverBids.map((bid, i) => (
              <div
                key={i}
                className="p-3 rounded-lg bg-black/20 border border-white/5 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="font-semibold text-xs text-white flex items-center gap-1.5">
                    <span>{bid.driver.name}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-white/10 text-slate-300 font-normal">
                      {bid.driver.vehicle}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    Rating ⭐ {bid.driver.rating} • Min asked: ₹{bid.minFare}
                  </div>
                </div>

                <div>
                  {bid.accept ? (
                    <button
                      onClick={() => handleConfirmRide(bid.driver, parseFloat(proposedFare))}
                      className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
                    >
                      Book ₹{proposedFare}
                    </button>
                  ) : (
                    <span className="text-[10px] px-2 py-1 rounded bg-red-500/10 border border-red-500/20 text-red-300">
                      Low bid (wants ₹{bid.minFare})
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Ride Confirmed Banner */}
      {bookedRide && (
        <div className="mt-3 p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <div>
              <strong className="text-emerald-300 font-bold">Ride Confirmed with {bookedRide.driver}!</strong>
              <div className="text-slate-300 text-[11px] mt-0.5">
                Total fare: ₹{bookedRide.price} • Cab arriving in {bookedRide.eta}
              </div>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 font-semibold text-[11px]">
            Driver Dispatched
          </span>
        </div>
      )}
    </div>
  );
};
