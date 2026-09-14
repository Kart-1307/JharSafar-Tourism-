import React, { useState } from 'react';
import { Craft } from '../types';
import { ShoppingBag, Tag, Heart, Store, ExternalLink } from 'lucide-react';

interface CraftCardProps {
  craft: Craft;
}

export const CraftCard: React.FC<CraftCardProps> = ({ craft }) => {
  const [isSaved, setIsSaved] = useState(false);

  const getCategoryColor = (cat: string) => {
    switch (cat.toLowerCase()) {
      case 'textile':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      case 'clay':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'metal':
        return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
      case 'wood':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      case 'jewelry':
        return 'bg-pink-500/20 text-pink-300 border-pink-500/30';
      default:
        return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
    }
  };

  return (
    <div
      id={`craft-card-${craft.id}`}
      className="bg-[#0c1836] border border-white/10 rounded-2xl p-5 flex flex-col justify-between hover:border-blue-500/30 transition-all shadow-md hover:shadow-xl"
    >
      <div>
        {/* Top meta */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${getCategoryColor(craft.category)}`}>
            {craft.category} Craft
          </span>

          <button
            onClick={() => setIsSaved(!isSaved)}
            className={`p-1.5 rounded-lg border transition-colors ${
              isSaved
                ? 'bg-pink-500/20 border-pink-500/40 text-pink-400'
                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
            }`}
            title="Save to Souvenir Wishlist"
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Item Title */}
        <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
          <ShoppingBag className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{craft.item}</span>
        </h3>

        {/* Details / Background */}
        <p className="text-xs text-slate-300 mt-2 leading-relaxed">
          {craft.details}
        </p>

        {/* Shop Comparison Table */}
        <div className="mt-4 pt-3 border-t border-white/10">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
            <span className="flex items-center gap-1">
              <Store className="w-3 h-3 text-blue-400" />
              Verified Artisan Outlets
            </span>
            <span>Avg Price</span>
          </div>

          <div className="space-y-1.5">
            {craft.shops.map((shop, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-2 rounded-lg bg-black/20 border border-white/5 text-xs hover:border-white/15 transition-colors"
              >
                <div>
                  <div className="font-semibold text-slate-200">{shop.name}</div>
                  {shop.note && (
                    <div className="text-[10px] text-slate-400 mt-0.5">{shop.note}</div>
                  )}
                </div>
                <div className="font-bold text-emerald-400 whitespace-nowrap ml-2">
                  ₹{shop.price}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
        <span className="flex items-center gap-1">
          <Tag className="w-3 h-3 text-amber-400" />
          Authentic Jharcraft GI Tag
        </span>
        <span className="text-blue-400 hover:underline cursor-pointer flex items-center gap-0.5">
          Locate Center <ExternalLink className="w-2.5 h-2.5" />
        </span>
      </div>
    </div>
  );
};
