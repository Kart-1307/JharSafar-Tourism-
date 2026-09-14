import React, { useState, useEffect } from 'react';
import { Craft } from '../types';
import { CraftCard } from '../components/CraftCard';
import { api } from '../lib/api';
import { ShoppingBag, Search, Award } from 'lucide-react';

export const CraftsPage: React.FC = () => {
  const [crafts, setCrafts] = useState<Craft[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');

  const categories = ['all', 'Textile', 'Clay', 'Metal', 'Wood', 'Jewelry'];

  useEffect(() => {
    loadCrafts();
  }, [selectedCategory]);

  const loadCrafts = async () => {
    setLoading(true);
    try {
      const data = await api.getCrafts({ category: selectedCategory, search });
      setCrafts(data);
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-amber-400" />
            <span>Indigenous Handicrafts & Tribal Art Bazaar</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            UNESCO-recognized Sohrai murals, 4,000-year-old Dokra metal casting, and handloom Tussar silk.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold">
          <Award className="w-3.5 h-3.5" />
          <span>Jharcraft GI Certified</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 p-3 rounded-2xl bg-[#0b1836] border border-white/10">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto scrollbar-none pb-1 md:pb-0">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setSelectedCategory(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === c
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-white/5 text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              {c === 'all' ? 'All Categories' : `${c} Crafts`}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadCrafts()}
            placeholder="Search craft or material..."
            className="w-full pl-8 pr-3 py-1.5 bg-[#07132a] border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Crafts Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-72 rounded-2xl skeleton" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {crafts.map((craft) => (
            <CraftCard key={craft.id} craft={craft} />
          ))}
        </div>
      )}
    </div>
  );
};
