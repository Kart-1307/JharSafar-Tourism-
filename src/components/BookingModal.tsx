import React, { useState } from 'react';
import { api } from '../lib/api';
import { Booking, Hotel, Guide, User } from '../types';
import { X, MapPin, CheckCircle2, AlertCircle } from 'lucide-react';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  onOpenAuth: () => void;
  onBookingSuccess: (booking: Booking) => void;
  targetItem: {
    type: 'hotel' | 'guide' | 'cab';
    item: Hotel | Guide | any;
  } | null;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onOpenAuth,
  onBookingSuccess,
  targetItem
}) => {
  const [checkIn, setCheckIn] = useState<string>(new Date().toISOString().split('T')[0]);
  const [checkOut, setCheckOut] = useState<string>(
    new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
  );
  const [guests, setGuests] = useState<number>(2);
  const [notes, setNotes] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !targetItem) return null;

  const { type, item } = targetItem;
  const isHotel = type === 'hotel';
  const isGuide = type === 'guide';

  const title = isHotel ? item.name : isGuide ? `Guided Tour with ${item.name}` : item.title || 'Private Cab Transfer';
  const location = isHotel ? item.place : isGuide ? item.city : 'Jharkhand';
  const unitPrice = isHotel ? item.price : isGuide ? item.daily_rate || 1200 : item.price || 1500;

  // Calculate days / nights
  const d1 = new Date(checkIn);
  const d2 = new Date(checkOut);
  const diffTime = Math.max(86400000, d2.getTime() - d1.getTime());
  const nights = Math.max(1, Math.round(diffTime / (1000 * 60 * 60 * 24)));
  const totalPrice = unitPrice * nights;

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!currentUser) {
      onOpenAuth();
      return;
    }

    setLoading(true);
    try {
      const res = await api.createBooking({
        booking_type: type,
        title,
        location,
        check_in: checkIn,
        check_out: checkOut,
        guests,
        total_price: totalPrice,
        notes,
        details: {
          itemId: item.id,
          unitPrice,
          nights,
          contact: item.phone || item.contact || ''
        }
      });

      onBookingSuccess(res);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to complete reservation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      id="booking-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-lg bg-[#0b1735] border border-white/10 rounded-2xl shadow-2xl overflow-hidden p-6">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="mb-4">
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30 uppercase tracking-wider">
            Confirm Reservation
          </span>
          <h2 className="text-xl font-bold text-white mt-1.5 tracking-tight">
            {title}
          </h2>
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span>{location}, Jharkhand</span>
          </div>
        </div>

        {/* Auth prompt if not logged in */}
        {!currentUser && (
          <div className="mb-4 p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-between text-xs text-amber-200">
            <span>Please sign in to confirm and save your trip to PostgreSQL.</span>
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-3 py-1 bg-amber-500 text-slate-950 font-bold rounded-lg text-xs hover:bg-amber-400"
            >
              Sign In
            </button>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/15 border border-red-500/30 flex items-center gap-2 text-xs text-red-200">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Booking Form */}
        <form onSubmit={handleConfirmBooking} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                {isHotel ? 'Check-in Date' : 'Tour Start Date'}
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full px-3 py-2 bg-[#07132a] border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                {isHotel ? 'Check-out Date' : 'Tour End Date'}
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full px-3 py-2 bg-[#07132a] border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Guests / Travelers
              </label>
              <select
                value={guests}
                onChange={(e) => setGuests(parseInt(e.target.value))}
                className="w-full px-3 py-2 bg-[#07132a] border border-white/10 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value={1}>1 Traveler</option>
                <option value={2}>2 Travelers (Standard)</option>
                <option value={3}>3 Travelers</option>
                <option value={4}>4+ Travelers (Family/Group)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Base Tariff
              </label>
              <div className="px-3 py-2 bg-[#07132a] border border-white/10 rounded-lg text-xs text-slate-300">
                ₹{unitPrice} / {isHotel ? 'night' : 'day'}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Special Requests or Pickup Details (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Airport pickup required, early check-in, dietary preferences..."
              rows={2}
              className="w-full px-3 py-2 bg-[#07132a] border border-white/10 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>

          {/* Pricing Calculation Summary */}
          <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Duration:</span>
              <span className="font-semibold">{nights} {isHotel ? 'Nights' : 'Days'}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span>Govt. Eco-tourism Cess:</span>
              <span className="text-emerald-400 font-semibold">Waived (₹0)</span>
            </div>
            <div className="flex justify-between text-white font-bold text-sm pt-2 border-t border-white/10">
              <span>Total Payable Amount:</span>
              <span className="text-blue-400">₹{totalPrice.toLocaleString()}</span>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{loading ? 'Confirming in Database...' : `Confirm Booking • ₹${totalPrice.toLocaleString()}`}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
