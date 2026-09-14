import React, { useState } from 'react';
import { Guide, Review } from '../types';
import { ShieldCheck, Star, MapPin, Languages, Phone, Calendar, MessageSquare, Send } from 'lucide-react';
import { api } from '../lib/api';

interface GuideProfileProps {
  guide: Guide;
  reviews?: Review[];
  onBookGuide: (guide: Guide) => void;
  onReviewAdded?: (newReview: Review) => void;
}

export const GuideProfile: React.FC<GuideProfileProps> = ({
  guide,
  reviews = [],
  onBookGuide,
  onReviewAdded
}) => {
  const [showReviews, setShowReviews] = useState(false);
  const [reviewText, setReviewText] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);

  const guideReviews = reviews.filter((r) => r.guideId === guide.id);

  const handlePostReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;

    setSubmitting(true);
    try {
      const created = await api.createReview({
        guideId: guide.id,
        name: authorName.trim() || 'Tourist Reviewer',
        text: reviewText.trim(),
        rating
      });
      if (onReviewAdded) onReviewAdded(created);
      setReviewText('');
      setAuthorName('');
    } catch (err: any) {
      alert(err.message || 'Failed to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      id={`guide-profile-${guide.id}`}
      className="bg-[#0c1836] border border-white/10 rounded-2xl p-5 hover:border-blue-500/30 transition-all flex flex-col justify-between shadow-md"
    >
      <div>
        {/* Header with Verified Badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-600 to-blue-700 flex items-center justify-center text-white font-bold text-lg shadow-md">
              {guide.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-base font-bold text-white">{guide.name}</h3>
                {guide.verified && (
                  <span className="text-emerald-400" title="Certified State Tourism Guide">
                    <ShieldCheck className="w-4 h-4 fill-emerald-500/20" />
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
                <MapPin className="w-3 h-3 text-blue-400" />
                <span>{guide.city} & Surrounding Circuits</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold">
            <Star className="w-3.5 h-3.5 fill-current" />
            <span>{guide.rating ? guide.rating.toFixed(1) : '4.8'}</span>
          </div>
        </div>

        {/* Bio & Details */}
        <p className="text-xs text-slate-300 mt-3.5 leading-relaxed">
          {guide.bio}
        </p>

        {/* Languages & Contact */}
        <div className="mt-3.5 space-y-1.5 text-xs text-slate-300 bg-black/20 p-2.5 rounded-xl border border-white/5">
          <div className="flex items-center gap-2">
            <Languages className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
            <span className="text-slate-400">Languages:</span>
            <span className="text-white font-medium">{guide.languages}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
            <span className="text-slate-400">Direct Contact:</span>
            <span className="text-emerald-300 font-mono font-medium">{guide.phone}</span>
          </div>
        </div>

        {/* Daily Rate */}
        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-slate-400 font-medium">Standard Daily Tariff:</span>
          <span className="text-sm font-bold text-white">
            ₹{guide.daily_rate || 1200}
            <span className="text-[11px] text-slate-400 font-normal"> / full day</span>
          </span>
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
        <button
          onClick={() => setShowReviews(!showReviews)}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white px-2 py-1 rounded hover:bg-white/5 transition-colors"
        >
          <MessageSquare className="w-3.5 h-3.5 text-blue-400" />
          <span>Reviews ({guideReviews.length})</span>
        </button>

        <button
          id={`btn-book-guide-${guide.id}`}
          onClick={() => onBookGuide(guide)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold shadow-md shadow-blue-600/20 transition-all flex items-center gap-1.5 cursor-pointer"
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Book Tour</span>
        </button>
      </div>

      {/* Expandable Reviews & Feedback Accordion */}
      {showReviews && (
        <div className="mt-3 pt-3 border-t border-white/10 space-y-3">
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {guideReviews.length === 0 ? (
              <p className="text-[11px] text-slate-400 italic">No reviews yet for this guide. Be the first to leave one!</p>
            ) : (
              guideReviews.map((r, i) => (
                <div key={i} className="p-2.5 rounded-lg bg-white/[0.02] border border-white/5 text-xs">
                  <div className="flex items-center justify-between text-slate-200 font-semibold mb-1">
                    <span>{r.name}</span>
                    <span className="text-amber-400 text-[11px]">{'★'.repeat(r.rating || 5)}</span>
                  </div>
                  <p className="text-slate-300 text-[11px]">{r.text}</p>
                </div>
              ))
            )}
          </div>

          {/* Quick Review Form */}
          <form onSubmit={handlePostReview} className="space-y-2 pt-2 border-t border-white/5">
            <div className="flex gap-2">
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Your Name"
                className="flex-1 px-2.5 py-1.5 bg-[#07132a] border border-white/10 rounded-md text-xs text-white placeholder-slate-500"
              />
              <select
                value={rating}
                onChange={(e) => setRating(parseInt(e.target.value))}
                className="px-2 py-1.5 bg-[#07132a] border border-white/10 rounded-md text-xs text-amber-300 font-bold"
              >
                <option value={5}>5 ★</option>
                <option value={4}>4 ★</option>
                <option value={3}>3 ★</option>
              </select>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Write feedback about your tour experience..."
                className="flex-1 px-2.5 py-1.5 bg-[#07132a] border border-white/10 rounded-md text-xs text-white placeholder-slate-500"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-md text-xs font-semibold flex items-center gap-1 disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-3 h-3" />
                <span>Post</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
