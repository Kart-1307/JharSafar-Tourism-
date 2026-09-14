import React, { useState, useEffect } from 'react';
import { Guide, Review } from '../types';
import { GuideProfile } from '../components/GuideProfile';
import { api } from '../lib/api';
import { Users, ShieldCheck, Search } from 'lucide-react';

interface GuidesPageProps {
  onBookGuide: (guide: Guide) => void;
}

export const GuidesPage: React.FC<GuidesPageProps> = ({ onBookGuide }) => {
  const [guides, setGuides] = useState<Guide[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [gData, rData] = await Promise.all([
        api.getGuides({ search }),
        api.getReviews()
      ]);
      setGuides(gData);
      setReviews(rData);
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  };

  const handleReviewAdded = (newReview: Review) => {
    setReviews((prev) => [newReview, ...prev]);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-purple-400" />
            <span>Certified Regional Naturalists & Guides</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Official tourism board certified guides specializing in waterfall trekking, Betla jungle tracking, and tribal lore.
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>100% Background Verified</span>
        </div>
      </div>

      {/* Search Input */}
      <div className="p-3 rounded-2xl bg-[#0b1836] border border-white/10 flex items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadData()}
            placeholder="Search guide by name, city (e.g. Ranchi, Netarhat, Betla), or language..."
            className="w-full pl-10 pr-3 py-1.5 bg-[#07132a] border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <button
          onClick={loadData}
          className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold"
        >
          Search
        </button>
      </div>

      {/* Guides Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-64 rounded-2xl skeleton" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {guides.map((guide) => (
            <GuideProfile
              key={guide.id}
              guide={guide}
              reviews={reviews}
              onBookGuide={onBookGuide}
              onReviewAdded={handleReviewAdded}
            />
          ))}
        </div>
      )}
    </div>
  );
};
