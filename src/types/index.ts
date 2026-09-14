export interface User {
  id: number;
  name: string;
  email: string;
  username: string;
  role: string;
  phone?: string;
  created_at?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface Destination {
  id: string;
  name: string;
  district: string;
  lat: number;
  lon: number;
  description: string;
  category: 'waterfall' | 'wildlife' | 'hillstation' | 'temple' | 'heritage' | 'dam';
  best_season: string;
  image_url: string;
  highlights: string[];
}

export interface Hotel {
  id: number;
  name: string;
  place: string;
  destination_id?: string;
  price: number;
  rating: number;
  img: string;
  desc: string;
  features: string[];
  contact: string;
}

export interface CraftShop {
  name: string;
  price: number;
  note?: string;
}

export interface Craft {
  id: string;
  category: 'Textile' | 'Clay' | 'Metal' | 'Wood' | 'Jewelry';
  item: string;
  details: string;
  shops: CraftShop[];
}

export interface Guide {
  id: string;
  name: string;
  city: string;
  phone: string;
  verified: boolean;
  languages: string;
  bio: string;
  daily_rate?: number;
  rating?: number;
}

export interface Review {
  id: string;
  name: string;
  text: string;
  guideId?: string;
  rating?: number;
  t: number;
}

export interface Booking {
  id: string;
  user_id: number;
  booking_type: 'hotel' | 'cab' | 'guide';
  title: string;
  location: string;
  check_in?: string;
  check_out?: string;
  guests?: number;
  total_price: number;
  status: 'confirmed' | 'pending' | 'cancelled';
  notes?: string;
  details?: Record<string, any>;
  created_at: string;
}

export interface AdvisoryItem {
  region: string;
  temp: string;
  condition: string;
  icon: string;
  waterfallSafetyIndex: string;
  advisory: string;
  safariStatus: string;
  emergencyContact: string;
}

export interface AdvisoryResponse {
  timestamp: string;
  status: string;
  monsoonAlert: string;
  advisories: AdvisoryItem[];
}

export interface ChatMessage {
  id?: string;
  role: 'user' | 'bot';
  text: string;
  source?: 'ai' | 'fallback';
  model?: string;
  timestamp?: number;
}

export interface Vehicle {
  id: string;
  type: 'taxi' | 'auto';
  name: string;
  rating: number;
  base: number;
  per_km: number;
  vehicle: string;
  pos?: { lat: number; lon: number };
}

export interface DriverBid {
  driver: Vehicle;
  minFare: number;
  accept: boolean;
}
