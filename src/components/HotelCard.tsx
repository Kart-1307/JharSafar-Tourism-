import React from 'react';
import { Hotel } from '../types';
import { Star, MapPin, Phone, CalendarCheck, Check } from 'lucide-react';

interface HotelCardProps {
  hotel: Hotel;
  onBook: (hotel: Hotel) => void;
}

export const HotelCard: React.FC<HotelCardProps> = ({ hotel, onBook }) => {
  return (
    <div
      id={`hotel-card-${hotel.id}`}
      className="group bg-[#0c1836] border border-white/10 rounded-2xl overflow-hidden hover:border-blue-500/40 transition-all duration-300 flex flex-col shadow-lg hover:shadow-2xl hover:shadow-blue-900/10"
    >
      {/* Hotel Image with Badges */}
      <div className="relative h-48 w-full overflow-hidden bg-slate-900">
        <img
          src={hotel.img}
          alt={hotel.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

        {/* Place Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/60 backdrop-blur-md border border-white/15 text-xs font-semibold text-white">
          <MapPin className="w-3 h-3 text-blue-400" />
          <span>{hotel.place}</span>
        </div>

        {/* Rating Badge */}
        <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/90 text-slate-950 text-xs font-bold shadow-md">
          <Star className="w-3.5 h-3.5 fill-current" />
          <span>{hotel.rating.toFixed(1)}</span>
        </div>

        {/* Price Tag */}
        <div className="absolute bottom-3 left-3">
          <div className="text-xl font-bold text-white tracking-tight">
            ₹{hotel.price.toLocaleString()}
            <span className="text-xs font-normal text-slate-300 ml-1">/ night</span>
          </div>
        </div>
      </div>

      {/* Content Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-base font-bold text-white group-hover:text-blue-400 transition-colors">
            {hotel.name}
          </h3>
          <p className="text-xs text-slate-300 mt-1 line-clamp-2 leading-relaxed">
            {hotel.desc}
          </p>

          {/* Features / Amenities */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {hotel.features.map((feat, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-white/[0.04] border border-white/10 text-slate-300"
              >
                <Check className="w-3 h-3 text-emerald-400" />
                <span>{feat}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 mt-3 border-t border-white/10 flex items-center justify-between gap-2">
          <a
            href={`tel:${hotel.contact}`}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white px-2 py-1 rounded hover:bg-white/5 transition-colors"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call</span>
          </a>

          <button
            id={`btn-book-hotel-${hotel.id}`}
            onClick={() => onBook(hotel)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold shadow-md shadow-blue-600/20 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>Book Stay</span>
          </button>
        </div>
      </div>
    </div>
  );
};
