import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { AuthModal } from './components/AuthModal';
import { BookingModal } from './components/BookingModal';
import { MyTripsModal } from './components/MyTripsModal';
import { HomePage } from './pages/HomePage';
import { TransportPage } from './pages/TransportPage';
import { HotelsPage } from './pages/HotelsPage';
import { CraftsPage } from './pages/CraftsPage';
import { GuidesPage } from './pages/GuidesPage';
import { VirtualToursPage } from './pages/VirtualToursPage';
import { ConciergePage } from './pages/ConciergePage';
import { api, getStoredUser, clearAuth } from './lib/api';
import { JHARKHAND_DESTINATIONS } from './lib/geoData';
import { User, Destination, Hotel, Guide, Booking } from './types';
import { CheckCircle2, PhoneCall, ShieldCheck, Heart } from 'lucide-react';

export const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(getStoredUser());
  const [activeTab, setActiveTab] = useState<string>('home');
  const [destinations, setDestinations] = useState<Destination[]>(JHARKHAND_DESTINATIONS);
  const [bookingCount, setBookingCount] = useState<number>(0);

  // Modals
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [isBookingsOpen, setIsBookingsOpen] = useState<boolean>(false);
  const [bookingTarget, setBookingTarget] = useState<{
    type: 'hotel' | 'guide' | 'cab';
    item: any;
  } | null>(null);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Initial loads
  useEffect(() => {
    // Verify session
    api.getCurrentUser().then((u) => {
      if (u) {
        setCurrentUser(u);
        loadBookingCount();
      }
    });

    // Fetch destinations from backend if available
    api.getDestinations().then((data) => {
      if (data && data.length > 0) {
        setDestinations(data);
      }
    }).catch(() => {
      // Use local JHARKHAND_DESTINATIONS
    });
  }, []);

  const loadBookingCount = async () => {
    try {
      const bks = await api.getBookings();
      setBookingCount(bks.length);
    } catch {
      // ignore
    }
  };

  const handleLogout = () => {
    clearAuth();
    setCurrentUser(null);
    setBookingCount(0);
    showToast('Logged out successfully.');
  };

  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    loadBookingCount();
    showToast(`Welcome, ${user.name}! Signed in successfully.`);
  };

  const handleBookingSuccess = (booking: Booking) => {
    setBookingCount((prev) => prev + 1);
    showToast(`Reservation confirmed for ${booking.title}! View in My Trips.`);
  };

  const handleSelectDestination = () => {
    setActiveTab('transport');
  };

  const handleBookHotel = (hotel: Hotel) => {
    setBookingTarget({ type: 'hotel', item: hotel });
  };

  const handleBookGuide = (guide: Guide) => {
    setBookingTarget({ type: 'guide', item: guide });
  };

  const handleBookRide = (ride: { driver: string; type: string; price: number; eta: string; route: string }) => {
    setBookingTarget({
      type: 'cab',
      item: {
        id: 'cab_' + Date.now(),
        name: `Cab Ride with ${ride.driver}`,
        title: `Cab Transfer: ${ride.route}`,
        place: ride.route,
        city: 'Jharkhand Highways',
        daily_rate: ride.price,
        price: ride.price
      }
    });
  };

  return (
    <div className="min-h-screen bg-[#071028] text-slate-100 flex flex-col font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-emerald-600 text-white text-xs font-semibold shadow-2xl flex items-center gap-2 border border-emerald-400 animate-bounce">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Global Navigation Header */}
      <Header
        currentUser={currentUser}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        onOpenBookings={() => setIsBookingsOpen(true)}
        bookingCount={bookingCount}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 md:p-8">
        {activeTab === 'home' && (
          <HomePage
            destinations={destinations}
            onSelectTab={setActiveTab}
            onSelectDestination={handleSelectDestination}
          />
        )}

        {activeTab === 'transport' && (
          <TransportPage
            destinations={destinations}
            onBookRide={handleBookRide}
          />
        )}

        {activeTab === 'hotels' && (
          <HotelsPage
            onBookHotel={handleBookHotel}
          />
        )}

        {activeTab === 'crafts' && (
          <CraftsPage />
        )}

        {activeTab === 'guides' && (
          <GuidesPage
            onBookGuide={handleBookGuide}
          />
        )}

        {activeTab === 'virtual' && (
          <VirtualToursPage />
        )}

        {activeTab === 'concierge' && (
          <ConciergePage />
        )}
      </main>

      {/* Modals */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      <BookingModal
        isOpen={!!bookingTarget}
        onClose={() => setBookingTarget(null)}
        currentUser={currentUser}
        onOpenAuth={() => {
          setBookingTarget(null);
          setIsAuthOpen(true);
        }}
        onBookingSuccess={handleBookingSuccess}
        targetItem={bookingTarget}
      />

      <MyTripsModal
        isOpen={isBookingsOpen}
        onClose={() => setIsBookingsOpen(false)}
        currentUser={currentUser}
        onOpenAuth={() => {
          setIsBookingsOpen(false);
          setIsAuthOpen(true);
        }}
      />

      {/* Official Government Tourism Footer */}
      <footer className="mt-12 bg-[#050c1f] border-t border-white/10 text-xs text-slate-400 py-10 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2 text-white font-bold text-sm">
              <span>🌲</span>
              <span>JharSafar Tourism Portal</span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-400">
              Official Directorate of Tourism, Government of Jharkhand. Dedicated to responsible eco-tourism, cultural preservation, and seamless visitor experiences.
            </p>
          </div>

          <div>
            <h4 className="text-white font-bold mb-2">Key Circuits</h4>
            <ul className="space-y-1 text-[11px]">
              <li onClick={() => setActiveTab('transport')} className="hover:text-blue-400 cursor-pointer">Waterfalls of Ranchi Circuit</li>
              <li onClick={() => setActiveTab('hotels')} className="hover:text-blue-400 cursor-pointer">Netarhat Sunrise & Hill Circuit</li>
              <li onClick={() => setActiveTab('transport')} className="hover:text-blue-400 cursor-pointer">Betla Tiger & Wildlife Safari</li>
              <li onClick={() => setActiveTab('transport')} className="hover:text-blue-400 cursor-pointer">Baidyanath Jyotirlinga Dham Circuit</li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-2">24/7 Helpline & Safety</h4>
            <ul className="space-y-1 text-[11px]">
              <li className="flex items-center gap-1 text-emerald-400">
                <PhoneCall className="w-3 h-3" />
                <span>Police Tourist Cell: +91-651-2481001</span>
              </li>
              <li>State Emergency Helpline: 112</li>
              <li>Forest Fire & Wildlife Hotline: 1926</li>
              <li>Medical Trauma Emergency: 108</li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-2">Technical Architecture</h4>
            <div className="space-y-1 text-[11px]">
              <div className="flex items-center gap-1.5 text-blue-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>PostgreSQL DB + Bcrypt JWT Auth</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-snug">
                Vite + React + TypeScript with Leaflet OSRM routing and Gemini LLM concierge.
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px]">
          <div>
            © {new Date().getFullYear()} Department of Tourism, Art, Culture, Sports & Youth Affairs, Govt. of Jharkhand.
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span className="flex items-center gap-1 text-pink-400">
              Crafted with <Heart className="w-3 h-3 fill-current" /> for Jharkhand
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
