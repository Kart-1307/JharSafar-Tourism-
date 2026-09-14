import React from 'react';
import { MapView } from '../components/MapView';
import { Destination } from '../types';
import { ShieldCheck, Info } from 'lucide-react';

interface TransportPageProps {
  destinations: Destination[];
  onBookRide: (ride: { driver: string; type: string; price: number; eta: string; route: string }) => void;
}

export const TransportPage: React.FC<TransportPageProps> = ({ destinations, onBookRide }) => {
  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Transport, GIS Maps & Route Planning
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Real coordinates of Jharkhand tourist circuits with OSRM vehicle routing and live driver bid dispatch.
        </p>
      </div>

      {/* Map Component */}
      <MapView destinations={destinations} onBookRide={onBookRide} />

      {/* Travel Information Note */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#0b1836] border border-white/10 text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-white mb-1">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Regulated Tariff Cap</span>
          </div>
          <p className="text-slate-300 leading-relaxed">
            All registered taxis and auto-rickshaws adhere to the official Jharkhand State Road Transport rates: ₹12–14/km for AC cabs and ₹8/km for autos.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#0b1836] border border-white/10 text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-white mb-1">
            <Info className="w-4 h-4 text-blue-400" />
            <span>Ghat Road Driving Guidelines</span>
          </div>
          <p className="text-slate-300 leading-relaxed">
            When traversing Patratu Valley and Netarhat ghat hairpin bends, maintain lower gear descending. Emergency pull-out bays are spaced every 800m.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-[#0b1836] border border-white/10 text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-white mb-1">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>24/7 Tourist Police Escort</span>
          </div>
          <p className="text-slate-300 leading-relaxed">
            Tourist patrol vans monitor the Ranchi-Khunti and Ranchi-Latehar corridors. For immediate assistance call dial 112 or Ranchi Tourist Cell at +91-651-2481001.
          </p>
        </div>
      </div>
    </div>
  );
};
