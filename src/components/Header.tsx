import React from 'react';
import { User } from '../types';
import { Compass, UserCheck, LogOut, Luggage, Sparkles, MapPin, Hotel, ShoppingBag, Users, Globe } from 'lucide-react';

interface HeaderProps {
  currentUser: User | null;
  activeTab: string;
  onSelectTab: (tab: string) => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  onOpenBookings: () => void;
  bookingCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  activeTab,
  onSelectTab,
  onOpenAuth,
  onLogout,
  onOpenBookings,
  bookingCount
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#071028]/90 backdrop-blur-md border-b border-white/10 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <div
          id="header-brand-logo"
          onClick={() => onSelectTab('home')}
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 via-blue-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <span className="text-xl">🌲</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-white tracking-tight leading-none group-hover:text-blue-400 transition-colors">
                JharSafar
              </h1>
              <span className="text-[10px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Govt. Portal
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block mt-0.5">
              Jharkhand Tourism & AI Concierge
            </p>
          </div>
        </div>

        {/* Navigation Tabs (Desktop) */}
        <nav className="hidden lg:flex items-center gap-1 bg-white/[0.03] p-1 rounded-xl border border-white/[0.07]">
          <button
            id="nav-tab-home"
            onClick={() => onSelectTab('home')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'home'
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Explore</span>
          </button>

          <button
            id="nav-tab-transport"
            onClick={() => onSelectTab('transport')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'transport'
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Map & Routes</span>
          </button>

          <button
            id="nav-tab-hotels"
            onClick={() => onSelectTab('hotels')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'hotels'
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Hotel className="w-3.5 h-3.5" />
            <span>Stays</span>
          </button>

          <button
            id="nav-tab-crafts"
            onClick={() => onSelectTab('crafts')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'crafts'
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Tribal Crafts</span>
          </button>

          <button
            id="nav-tab-guides"
            onClick={() => onSelectTab('guides')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'guides'
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Guides</span>
          </button>

          <button
            id="nav-tab-virtual"
            onClick={() => onSelectTab('virtual')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'virtual'
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>360° Tours</span>
          </button>

          <button
            id="nav-tab-concierge"
            onClick={() => onSelectTab('concierge')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'concierge'
                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/30'
                : 'text-emerald-400 hover:text-white hover:bg-emerald-500/10'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Concierge</span>
          </button>
        </nav>

        {/* User Actions & Auth */}
        <div className="flex items-center gap-2.5">
          {/* My Trips Button */}
          <button
            id="header-my-trips-btn"
            onClick={onOpenBookings}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-medium text-slate-200 transition-colors"
          >
            <Luggage className="w-4 h-4 text-blue-400" />
            <span className="hidden sm:inline">My Trips</span>
            <span className="px-1.5 py-0.2 rounded-full bg-blue-500 text-white text-[11px] font-semibold">
              {bookingCount}
            </span>
          </button>

          {/* User state */}
          {currentUser ? (
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex flex-col text-right">
                <span className="text-xs font-semibold text-white leading-tight">
                  {currentUser.name}
                </span>
                <span className="text-[11px] text-slate-400 leading-tight">
                  @{currentUser.username}
                </span>
              </div>

              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white text-xs font-bold ring-2 ring-blue-400/40">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>

              <button
                id="header-logout-btn"
                onClick={onLogout}
                title="Log out"
                className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              id="header-login-btn"
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/30 transition-all"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Navigation bar */}
      <div className="flex lg:hidden overflow-x-auto gap-1 pt-2.5 pb-0.5 border-t border-white/5 mt-2 scrollbar-none">
        <button
          onClick={() => onSelectTab('home')}
          className={`px-3 py-1 text-xs whitespace-nowrap rounded-md ${activeTab === 'home' ? 'bg-blue-600 text-white' : 'text-slate-300'}`}
        >
          Explore
        </button>
        <button
          onClick={() => onSelectTab('transport')}
          className={`px-3 py-1 text-xs whitespace-nowrap rounded-md ${activeTab === 'transport' ? 'bg-blue-600 text-white' : 'text-slate-300'}`}
        >
          Map & Routes
        </button>
        <button
          onClick={() => onSelectTab('hotels')}
          className={`px-3 py-1 text-xs whitespace-nowrap rounded-md ${activeTab === 'hotels' ? 'bg-blue-600 text-white' : 'text-slate-300'}`}
        >
          Stays
        </button>
        <button
          onClick={() => onSelectTab('crafts')}
          className={`px-3 py-1 text-xs whitespace-nowrap rounded-md ${activeTab === 'crafts' ? 'bg-blue-600 text-white' : 'text-slate-300'}`}
        >
          Crafts
        </button>
        <button
          onClick={() => onSelectTab('guides')}
          className={`px-3 py-1 text-xs whitespace-nowrap rounded-md ${activeTab === 'guides' ? 'bg-blue-600 text-white' : 'text-slate-300'}`}
        >
          Guides
        </button>
        <button
          onClick={() => onSelectTab('virtual')}
          className={`px-3 py-1 text-xs whitespace-nowrap rounded-md ${activeTab === 'virtual' ? 'bg-blue-600 text-white' : 'text-slate-300'}`}
        >
          360° VR
        </button>
        <button
          onClick={() => onSelectTab('concierge')}
          className={`px-3 py-1 text-xs whitespace-nowrap rounded-md ${activeTab === 'concierge' ? 'bg-emerald-600 text-white' : 'text-emerald-400'}`}
        >
          AI Concierge
        </button>
      </div>
    </header>
  );
};
