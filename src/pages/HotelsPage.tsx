import React, { useState, useEffect } from 'react';
import { Hotel } from '../types';
import { HotelCard } from '../components/HotelCard';
import { api } from '../lib/api';
import { Hotel as HotelIcon, Search, Filter } from 'lucide-react';

interface HotelsPageProps {
  onBookHotel: (hotel: Hotel) => void;
}

export const HotelsPage: React.FC<HotelsPageProps> = ({ onBookHotel }) => {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlace, setSelectedPlace] = useState('all');
  const [search, setSearch] = useState('');

  const places = ['all', 'Netarhat', 'Ranchi', 'Patratu', 'Betla', 'Deoghar', 'Hundru'];

  useEffect(() => {
    loadHotels();
  }, [selectedPlace]);

  const loadHotels = async () => {
    setLoading(true);
    try {
      const data = await api.getHotels({ place: selectedPlace, search });
      setHotels(data);
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadHotels();
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <HotelIcon className="w-6 h-6 text-emerald-400" />
            <span>Stays, Eco-Lodges & Homestays</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Handpicked heritage retreats, sunset cottages in Netarhat, and forest lodges near Betla Tiger Reserve.
          </p>
        </div>

        <span className="text-xs text-slate-400">
          Showing <strong className="text-white">{hotels.length}</strong> verified accommodations
        </span>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 p-3 rounded-2xl bg-[#0b1836] border border-white/10">
        {/* Place Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto scrollbar-none pb-1 md:pb-0">
          <Filter className="w-3.5 h-3.5 text-slate-400 ml-1 flex-shrink-0" />
          {places.map((p) => (
            <button
              key={p}
              onClick={() => setSelectedPlace(p)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedPlace === p
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white/5 text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              {p === 'all' ? 'All Locations' : p}
            </button>
          ))}
        </div>

        {/* Search input */}
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search hotel or feature..."
            className="w-full pl-8 pr-3 py-1.5 bg-[#07132a] border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </form>
      </div>

      {/* Hotels Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-72 rounded-2xl skeleton" />
          ))}
        </div>
      ) : hotels.length === 0 ? (
        <div className="p-12 text-center bg-[#0b1836] rounded-2xl border border-white/10 space-y-2">
          <HotelIcon className="w-10 h-10 text-slate-500 mx-auto" />
          <h3 className="text-sm font-bold text-white">No stays found for this selection</h3>
          <p className="text-xs text-slate-400">Try selecting "All Locations" or clearing search filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {hotels.map((hotel) => (
            <HotelCard key={hotel.id} hotel={hotel} onBook={onBookHotel} />
          ))}
        </div>
      )}
    </div>
  );
};
