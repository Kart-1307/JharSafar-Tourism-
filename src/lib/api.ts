import {
  AuthResponse,
  Booking,
  Craft,
  Destination,
  Guide,
  Hotel,
  Review,
  User,
  AdvisoryResponse
} from '../types';

const TOKEN_KEY = 'jharsafar_token';
const USER_KEY = 'jharsafar_user';

export const getStoredToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY);
};

export const getStoredUser = (): User | null => {
  const u = localStorage.getItem(USER_KEY);
  if (!u) return null;
  try {
    return JSON.parse(u);
  } catch {
    return null;
  }
};

export const saveAuth = (data: AuthResponse) => {
  localStorage.setItem(TOKEN_KEY, data.token);
  localStorage.setItem(USER_KEY, JSON.stringify(data.user));
};

export const clearAuth = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>)
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(endpoint, {
    ...options,
    headers
  });

  if (!response.ok) {
    let errorMsg = `Request failed (${response.status})`;
    try {
      const errJson = await response.json();
      if (errJson.error) errorMsg = errJson.error;
      else if (errJson.message) errorMsg = errJson.message;
    } catch {
      // fallback
    }
    throw new Error(errorMsg);
  }

  return response.json();
}

// Auth API
export const api = {
  async register(data: { name: string; email: string; username: string; password: string }): Promise<AuthResponse> {
    const res = await apiRequest<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(data)
    });
    saveAuth(res);
    return res;
  },

  async login(data: { usernameOrEmail: string; password: string }): Promise<AuthResponse> {
    const res = await apiRequest<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(data)
    });
    saveAuth(res);
    return res;
  },

  async getCurrentUser(): Promise<User | null> {
    try {
      const user = await apiRequest<User>('/api/auth/me');
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      return user;
    } catch {
      clearAuth();
      return null;
    }
  },

  // Destinations & Geodata
  async getDestinations(): Promise<Destination[]> {
    return apiRequest<Destination[]>('/api/destinations');
  },

  // Hotels
  async getHotels(params?: { place?: string; search?: string }): Promise<Hotel[]> {
    const query = new URLSearchParams();
    if (params?.place && params.place !== 'all') query.set('place', params.place);
    if (params?.search) query.set('search', params.search);
    const qs = query.toString();
    return apiRequest<Hotel[]>(`/api/hotels${qs ? `?${qs}` : ''}`);
  },

  // Crafts
  async getCrafts(params?: { category?: string; search?: string }): Promise<Craft[]> {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'all') query.set('category', params.category);
    if (params?.search) query.set('search', params.search);
    const qs = query.toString();
    return apiRequest<Craft[]>(`/api/crafts${qs ? `?${qs}` : ''}`);
  },

  // Guides
  async getGuides(params?: { search?: string }): Promise<Guide[]> {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    const qs = query.toString();
    return apiRequest<Guide[]>(`/api/guides${qs ? `?${qs}` : ''}`);
  },

  // Reviews & Forum
  async getReviews(guideId?: string): Promise<Review[]> {
    const qs = guideId ? `?guideId=${encodeURIComponent(guideId)}` : '';
    return apiRequest<Review[]>(`/api/reviews${qs}`);
  },

  async createReview(data: { name: string; text: string; guideId?: string; rating?: number }): Promise<Review> {
    return apiRequest<Review>('/api/reviews', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  // Bookings (requires auth)
  async getBookings(): Promise<Booking[]> {
    return apiRequest<Booking[]>('/api/bookings');
  },

  async createBooking(data: {
    booking_type: 'hotel' | 'cab' | 'guide';
    title: string;
    location: string;
    check_in?: string;
    check_out?: string;
    guests?: number;
    total_price: number;
    notes?: string;
    details?: Record<string, any>;
  }): Promise<Booking> {
    return apiRequest<Booking>('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  async cancelBooking(bookingId: string): Promise<{ success: boolean; message: string }> {
    return apiRequest<{ success: boolean; message: string }>(`/api/bookings/${bookingId}`, {
      method: 'DELETE'
    });
  },

  // Chat & AI
  async sendChat(message: string, history?: { role: string; text: string }[]): Promise<{ reply: string; source?: string; model?: string }> {
    return apiRequest<{ reply: string; source?: string; model?: string }>('/api/chat', {
      method: 'POST',
      body: JSON.stringify({ message, history })
    });
  },

  // Translation
  async translate(text: string, sourceLang: string, targetLang: string): Promise<{ translatedText: string; source?: string }> {
    return apiRequest<{ translatedText: string; source?: string }>('/api/translate', {
      method: 'POST',
      body: JSON.stringify({ text, sourceLang, targetLang })
    });
  },

  // Live Regional Advisories
  async getAdvisories(): Promise<AdvisoryResponse> {
    return apiRequest<AdvisoryResponse>('/api/advisories');
  }
};
