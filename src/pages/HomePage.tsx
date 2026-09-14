import React, { useState } from 'react';
import { Destination } from '../types';
import { WeatherAdvisories } from '../components/WeatherAdvisories';
import { Compass, MapPin, ArrowRight, Sparkles, Hotel, ShoppingBag, Users, Globe, Car } from 'lucide-react';

interface HomePageProps {
  destinations: Destination[];
  onSelectTab: (tab: string) => void;
  onSelectDestination: (dest: Destination) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  destinations,
  onSelectTab,
  onSelectDestination
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDestinations = destinations.filter((d) => {
    const q = searchQuery.toLowerCase();
    return d.name.toLowerCase().includes(q) || d.district.toLowerCase().includes(q) || d.category.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-8">
      {/* Hero Showcase Banner */}
      <div className="relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl bg-slate-950 min-h-[380px] md:min-h-[440px] flex flex-col justify-end p-6 md:p-10">
        <div
          className="absolute inset-0 bg-cover bg-center transition-all duration-700"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1800&q=80')`
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071028] via-[#071028]/70 to-black/30" />

        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-semibold backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Official Government Tourism Portal</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Johar Jharkhand: <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-emerald-300 to-teal-200">
              The Land of Forests & Cascades
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
            Discover 322-foot thundering waterfalls, the queen of Chotanagpur plateau Netarhat, Bengal tiger sanctuaries in Betla, and sacred Jyotirlinga shrines.
          </p>

          {/* Quick Search & Explore CTA */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <MapPin className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search waterfalls, Netarhat, Betla, Deoghar..."
                className="w-full pl-10 pr-4 py-2.5 bg-[#0b1836]/90 backdrop-blur-md border border-white/20 rounded-xl text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>

            <button
              onClick={() => onSelectTab('transport')}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs sm:text-sm font-semibold shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>Explore Interactive Map</span>
            </button>
          </div>
        </div>

        {/* Quick Stats Bar */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 mt-6 border-t border-white/10">
          <div>
            <div className="text-lg sm:text-xl font-bold text-white">300+</div>
            <div className="text-[11px] text-slate-400">Natural Cascades & Gorges</div>
          </div>
          <div>
            <div className="text-lg sm:text-xl font-bold text-emerald-400">3,700 ft</div>
            <div className="text-[11px] text-slate-400">Netarhat Plateau Peak</div>
          </div>
          <div>
            <div className="text-lg sm:text-xl font-bold text-amber-400">4,000 Yrs</div>
            <div className="text-[11px] text-slate-400">Dokra & Sohrai Tribal Art</div>
          </div>
          <div>
            <div className="text-lg sm:text-xl font-bold text-blue-400">100% Verified</div>
            <div className="text-[11px] text-slate-400">Certified Local Guides</div>
          </div>
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { id: 'transport', title: 'Map & Routes', desc: 'OSRM routing & cab fare match', icon: Car, color: 'text-blue-400', bg: 'bg-blue-500/10' },
          { id: 'hotels', title: 'Stays & Lodges', desc: 'Eco-resorts & sunrise cottages', icon: Hotel, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
          { id: 'crafts', title: 'Tribal Crafts', desc: 'Sohrai, Dokra & Tussar silk', icon: ShoppingBag, color: 'text-amber-400', bg: 'bg-amber-500/10' },
          { id: 'guides', title: 'Certified Guides', desc: 'Registered naturalist guides', icon: Users, color: 'text-purple-400', bg: 'bg-purple-500/10' },
          { id: 'virtual', title: '360° Virtual VR', desc: 'Netarhat & Hundru viewpoints', icon: Globe, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
          { id: 'concierge', title: 'AI Concierge', desc: 'Gemini LLM travel assistant', icon: Sparkles, color: 'text-pink-400', bg: 'bg-pink-500/10' }
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className="p-4 rounded-2xl bg-[#0b1836] border border-white/10 hover:border-blue-500/40 transition-all duration-300 cursor-pointer group flex flex-col justify-between hover:-translate-y-0.5 shadow-md"
            >
              <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center ${item.color} mb-3 group-hover:scale-110 transition-transform`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-white group-hover:text-blue-400 transition-colors">
                  {item.title}
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                  {item.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Featured Destinations Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Compass className="w-5 h-5 text-blue-400" />
              <span>Iconic Tourist Landmarks</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Accurate geocoded coordinates & highlights across Jharkhand's circuits
            </p>
          </div>

          <button
            onClick={() => onSelectTab('transport')}
            className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1"
          >
            <span>View All On Map</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDestinations.map((dest) => (
            <div
              key={dest.id}
              onClick={() => {
                onSelectDestination(dest);
                onSelectTab('transport');
              }}
              className="group bg-[#0b1836] border border-white/10 rounded-2xl overflow-hidden hover:border-blue-500/40 transition-all cursor-pointer flex flex-col justify-between shadow-md hover:shadow-xl"
            >
              <div className="relative h-44 w-full overflow-hidden bg-slate-900">
                <img
                  src={dest.image_url}
                  alt={dest.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-md bg-black/60 backdrop-blur-sm text-[11px] font-semibold text-white border border-white/10">
                  {dest.district}
                </div>

                <div className="absolute bottom-3 left-3 right-3">
                  <h3 className="text-base font-bold text-white group-hover:text-blue-300 transition-colors line-clamp-1">
                    {dest.name}
                  </h3>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                  {dest.description}
                </p>

                <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Best: {dest.best_season}</span>
                  <span className="text-blue-400 group-hover:translate-x-1 transition-transform flex items-center gap-1 font-semibold">
                    Route 🚗
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Live Weather & Safety Advisories Component */}
      <WeatherAdvisories />
    </div>
  );
};
