# JharSafar (Jharkhand Tourism) 🌲

> **Resume Story:** *"Full-stack travel platform for Jharkhand featuring real PostgreSQL authentication, live OSRM map data with Nominatim geocoding, and an AI-powered trip concierge powered by Google Gemini."*

---

## 🏛️ System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      JharSafar Modern Client (React + TS)              │
│  ┌───────────────┐ ┌───────────────┐ ┌───────────────┐ ┌──────────────┐ │
│  │   Header &    │ │ Interactive   │ │   Stays &     │ │  Indigenous  │ │
│  │  Auth Modal   │ │ Leaflet Maps  │ │  Eco-Lodges   │ │ Tribal Crafts│ │
│  └───────────────┘ └───────────────┘ └───────────────┘ └──────────────┘ │
│  ┌───────────────┐ ┌───────────────┐ ┌───────────────┐ ┌──────────────┐ │
│  │  360° Virtual │ │   Gemini AI   │ │ Multilingual  │ │   My Trips   │ │
│  │  Tours (VR)   │ │  Concierge    │ │ Voice Trans.  │ │  (Bookings)  │ │
│  └───────────────┘ └───────────────┘ └───────────────┘ └──────────────┘ │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ REST JSON + JWT Bearer
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     Node.js + Express Backend Server                    │
│  - Real Bcrypt Password Hashing (10 rounds)                             │
│  - JWT Stateless Session Issuance & Verification                        │
│  - Gemini LLM Domain Grounding with Resilient Model Fallbacks           │
│  - OSRM / Nominatim GIS Geocoding Proxies                               │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ SQL Queries ($1, $2)
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│              PostgreSQL Database Layer (Powered by PGlite)              │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────┐  ┌───────────────┐  │
│  │    users    │  │ destinations │  │   hotels    │  │    crafts     │  │
│  └─────────────┘  └──────────────┘  └─────────────┘  └───────────────┘  │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────┐                     │
│  │   guides    │  │   bookings   │  │   reviews   │                     │
│  └─────────────┘  └──────────────┘  └─────────────┘                     │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 🚀 Phases Implemented

### Phase 1 — Scaffold & Restructure
- Converted monolithic single-file prototype into clean Vite + React + TypeScript application.
- Modularized into logical components:
  - `Header`: Navigation, auth status, active screen pills, and "My Trips" counter.
  - `MapView`: Leaflet GIS with real geodata, OSRM routing, vehicle simulation, and driver bid matching.
  - `AuthModal`: Modal for login and signup with validation and error states.
  - `HotelCard`: Hotel and homestay display with verified amenity tags and booking CTA.
  - `CraftCard`: Authentic tribal handicrafts with verified artisan outlet price comparisons.
  - `GuideProfile`: Registered guide profiles with verified badges, tariffs, and tourist reviews.
  - `PanoramaViewer`: 360° VR panoramic tour viewer with auto-orbit and compass heading.
  - `ChatWidget`: Gemini LLM assistant with suggestion pills and speech synthesis.
  - `BookingModal`: Reservation modal with check-in/out date pickers and live pricing calculation.
  - `MyTripsModal`: User's confirmed bookings history with cancellation capability.
  - `TranslatorWidget`: Voice and text multilingual travel translator.
  - `WeatherAdvisories`: Regional waterfall flow safety indicators and emergency contact hotlines.
- Configured ESLint (`eslint.config.js`) and Prettier (`.prettierrc`).

### Phase 2 — Real Backend & Auth
- Implemented Node.js + Express backend running with full TypeScript client integration.
- Powered by persistent PostgreSQL with standard SQL tables:
  - `users`: `id`, `name`, `email`, `username`, `password_hash`, `role`, `phone`, `created_at`
  - `destinations`: `id`, `name`, `district`, `lat`, `lon`, `description`, `category`, `highlights`
  - `hotels`: `id`, `name`, `place`, `price`, `rating`, `img`, `features`, `contact`
  - `crafts`: `id`, `category`, `item`, `details`, `shops` (JSONB)
  - `guides`: `id`, `name`, `city`, `phone`, `verified`, `languages`, `daily_rate`, `rating`
  - `bookings`: `id`, `user_id`, `booking_type`, `title`, `location`, `dates`, `total_price`, `status`
  - `reviews`: `id`, `guide_id`, `author_name`, `rating`, `comment`
- Real Bcrypt password hashing (`bcrypt.hash`) and JWT token verification.
- Seeded default demo account: `tourist` / `tourist`.

### Phase 3 — Real Map & Chatbot
- Replaced hardcoded map markers with real geodata coordinates of iconic Jharkhand spots:
  - Netarhat (Magnolia Sunset Point, Queen of Chotanagpur)
  - Betla National Park (Palamu Tiger Reserve)
  - Hundru Falls (322 ft plunge, Subarnarekha River)
  - Patratu Valley & Dam (serpentine hairpin ghats & boating)
  - Baba Baidyanath Dham (Deoghar sacred Jyotirlinga)
  - Parasnath Hills / Shikharji (highest peak in Jharkhand, 1,365m)
  - Jonha & Dassam Falls
- Interactive OSRM routing engine with accurate distance, ETA, and taxi fare estimates.
- Integrated Google Gemini LLM API (`POST /api/chat`) scoped with Jharkhand cultural, culinary, and geographical intelligence.

### Phase 4 — Booking Flow & Polish
- Full booking lifecycle:
  - Select stay, guide tour, or cab -> Pick dates & travelers -> Database record created -> Viewable in "My Trips".
  - Ability to cancel bookings directly from the "My Trips" dashboard.
- Responsive mobile design (tested down to 375px width).
- Loading skeletons for map GIS and chatbot responses instead of blank states.

---

## 🔑 Demo Account Credentials
- **Username / Email:** `tourist`
- **Password:** `tourist`
*(Or click the "⚡ Auto-fill Demo Credentials" button in the sign-in modal)*

---

## 🛠️ Scripts
- `npm run dev`: Starts the full-stack server on port 3000 with Vite middleware.
- `npm run build`: Compiles production static assets via `vite build`.
- `npm run lint`: Runs ESLint validation across all TypeScript modules.
