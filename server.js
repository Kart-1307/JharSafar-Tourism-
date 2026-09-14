import express from 'express';
import cors from 'cors';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { getDb } from './server/db.js';
import { hashPassword, comparePassword, generateToken, requireAuth, optionalAuth } from './server/auth.js';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Initialize Gemini Client lazily
let aiClient = null;
function getAI() {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return aiClient;
}

// -------------------------------------------------------------
// AI FALLBACK HELPER WITH GRACEFUL DEGRADATION
// -------------------------------------------------------------
async function generateWithFallback(ai, contents, systemInstruction) {
  const models = ['gemini-2.5-flash', 'gemini-3.1-flash-lite', 'gemini-3.8-flash'];
  for (const model of models) {
    try {
      const config = { temperature: 0.7 };
      if (systemInstruction) config.systemInstruction = systemInstruction;
      
      const generatePromise = ai.models.generateContent({ model, contents, config });
      const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('AI request timeout after 15s')), 15000));
      
      const res = await Promise.race([generatePromise, timeoutPromise]);
      if (res && res.text && res.text.trim()) {
        return { text: res.text, model };
      }
    } catch (err) {
      const isHighDemand = err.message && (err.message.includes('503') || err.message.includes('high demand') || err.message.includes('UNAVAILABLE'));
      if (isHighDemand) {
        console.log(`[AI Info] Model ${model} high demand spike, trying next model...`);
      } else {
        console.log(`[AI Info] Model ${model} fallback: ${err.message}`);
      }
    }
  }
  return null;
}

// -------------------------------------------------------------
// AUTHENTICATION ROUTES (Phase 2 - Real bcrypt & JWT Auth)
// -------------------------------------------------------------
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, username, password, phone } = req.body;

    // Form validation with specific error states
    if (!name || name.trim().length < 2) {
      return res.status(400).json({ error: 'Please enter a valid full name (at least 2 characters).' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!username || username.trim().length < 3) {
      return res.status(400).json({ error: 'Username must be at least 3 characters long.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const db = await getDb();

    // Check duplicate username or email
    const existing = await db.query(
      `SELECT email, username FROM users WHERE email = $1 OR username = $2 LIMIT 1;`,
      [email.toLowerCase().trim(), username.toLowerCase().trim()]
    );

    if (existing.rows.length > 0) {
      const match = existing.rows[0];
      if (match.email.toLowerCase() === email.toLowerCase().trim()) {
        return res.status(409).json({ error: 'An account with this email already exists.' });
      }
      return res.status(409).json({ error: 'Username is already taken. Please choose another.' });
    }

    const hashedPassword = await hashPassword(password);
    const result = await db.query(
      `INSERT INTO users (name, email, username, password_hash, role, phone)
       VALUES ($1, $2, $3, $4, 'tourist', $5)
       RETURNING id, name, email, username, role, phone, created_at;`,
      [name.trim(), email.toLowerCase().trim(), username.toLowerCase().trim(), hashedPassword, phone || '']
    );

    const newUser = result.rows[0];
    const token = generateToken(newUser);

    return res.status(201).json({
      message: 'Account created successfully!',
      user: newUser,
      token
    });
  } catch (err) {
    console.error('[Auth Register Error]:', err);
    return res.status(500).json({ error: 'Failed to create account. Please try again.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { usernameOrEmail, password } = req.body;
    if (!usernameOrEmail || !password) {
      return res.status(400).json({ error: 'Please enter both username/email and password.' });
    }

    const db = await getDb();
    const queryStr = usernameOrEmail.includes('@')
      ? `SELECT * FROM users WHERE email = $1 LIMIT 1;`
      : `SELECT * FROM users WHERE username = $1 LIMIT 1;`;

    const result = await db.query(queryStr, [usernameOrEmail.toLowerCase().trim()]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials. User not found.' });
    }

    const user = result.rows[0];
    const isValid = await comparePassword(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials. Please check your password.' });
    }

    const token = generateToken(user);
    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      username: user.username,
      role: user.role,
      phone: user.phone,
      created_at: user.created_at
    };

    return res.json({
      message: 'Login successful',
      user: safeUser,
      token
    });
  } catch (err) {
    console.error('[Auth Login Error]:', err);
    return res.status(500).json({ error: 'Login failed due to server error.' });
  }
});

app.get('/api/auth/me', requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const result = await db.query(
      `SELECT id, name, email, username, role, phone, created_at FROM users WHERE id = $1 LIMIT 1;`,
      [req.user.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }
    return res.json(result.rows[0]);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch user profile.' });
  }
});

// -------------------------------------------------------------
// DESTINATIONS & GEODATA (Phase 3 - Real GeoData API)
// -------------------------------------------------------------
app.get('/api/destinations', async (req, res) => {
  try {
    const db = await getDb();
    const result = await db.query(`SELECT * FROM destinations ORDER BY name ASC;`);
    
    // Support GeoJSON format
    if (req.query.geojson === 'true') {
      const geojson = {
        type: 'FeatureCollection',
        features: result.rows.map(d => ({
          type: 'Feature',
          id: d.id,
          geometry: {
            type: 'Point',
            coordinates: [d.lon, d.lat]
          },
          properties: {
            name: d.name,
            district: d.district,
            category: d.category,
            description: d.description,
            best_season: d.best_season,
            image_url: d.image_url,
            highlights: typeof d.highlights === 'string' ? JSON.parse(d.highlights) : d.highlights
          }
        }))
      };
      return res.json(geojson);
    }

    const destinations = result.rows.map(d => ({
      ...d,
      highlights: typeof d.highlights === 'string' ? JSON.parse(d.highlights) : d.highlights
    }));
    return res.json(destinations);
  } catch (err) {
    console.error('[Destinations Error]:', err);
    return res.status(500).json({ error: 'Failed to fetch destinations.' });
  }
});

// -------------------------------------------------------------
// HOTELS API (Real DB calls with filtering)
// -------------------------------------------------------------
app.get('/api/hotels', async (req, res) => {
  try {
    const { place, search } = req.query;
    const db = await getDb();
    let query = `SELECT * FROM hotels`;
    const params = [];
    const conditions = [];

    if (place && place !== 'all') {
      params.push(`%${place.toLowerCase()}%`);
      conditions.push(`LOWER(place) LIKE $${params.length}`);
    }

    if (search) {
      params.push(`%${search.toLowerCase()}%`);
      conditions.push(`(LOWER(name) LIKE $${params.length} OR LOWER(description) LIKE $${params.length} OR LOWER(place) LIKE $${params.length})`);
    }

    if (conditions.length > 0) {
      query += ` WHERE ` + conditions.join(' AND ');
    }
    query += ` ORDER BY rating DESC, price ASC;`;

    const result = await db.query(query, params);
    const hotels = result.rows.map(h => ({
      id: h.id,
      name: h.name,
      place: h.place,
      destination_id: h.destination_id,
      price: h.price,
      rating: parseFloat(h.rating),
      img: h.img,
      desc: h.description,
      features: typeof h.features === 'string' ? JSON.parse(h.features) : h.features,
      contact: h.contact
    }));

    return res.json(hotels);
  } catch (err) {
    console.error('[Hotels Error]:', err);
    return res.status(500).json({ error: 'Failed to fetch hotels.' });
  }
});

// -------------------------------------------------------------
// CRAFTS API (Real DB calls with categories)
// -------------------------------------------------------------
app.get('/api/crafts', async (req, res) => {
  try {
    const { category, search } = req.query;
    const db = await getDb();
    let query = `SELECT * FROM crafts`;
    const params = [];
    const conditions = [];

    if (category && category !== 'all') {
      params.push(category);
      conditions.push(`LOWER(category) = LOWER($${params.length})`);
    }

    if (search) {
      params.push(`%${search.toLowerCase()}%`);
      conditions.push(`(LOWER(item) LIKE $${params.length} OR LOWER(details) LIKE $${params.length})`);
    }

    if (conditions.length > 0) {
      query += ` WHERE ` + conditions.join(' AND ');
    }
    query += ` ORDER BY item ASC;`;

    const result = await db.query(query, params);
    const crafts = result.rows.map(c => ({
      id: c.id,
      category: c.category,
      item: c.item,
      details: c.details,
      shops: typeof c.shops === 'string' ? JSON.parse(c.shops) : c.shops
    }));

    return res.json(crafts);
  } catch (err) {
    console.error('[Crafts Error]:', err);
    return res.status(500).json({ error: 'Failed to fetch crafts.' });
  }
});

// -------------------------------------------------------------
// GUIDES API (Real DB calls with rating & reviews)
// -------------------------------------------------------------
app.get('/api/guides', async (req, res) => {
  try {
    const { search } = req.query;
    const db = await getDb();
    let query = `SELECT * FROM guides`;
    const params = [];

    if (search) {
      params.push(`%${search.toLowerCase()}%`);
      query += ` WHERE LOWER(name) LIKE $1 OR LOWER(city) LIKE $1 OR LOWER(languages) LIKE $1`;
    }
    query += ` ORDER BY rating DESC;`;

    const result = await db.query(query, params);
    const guides = result.rows.map(g => ({
      id: g.id,
      name: g.name,
      city: g.city,
      phone: g.phone,
      verified: g.verified,
      languages: g.languages,
      bio: g.bio,
      daily_rate: g.daily_rate,
      rating: parseFloat(g.rating)
    }));

    return res.json(guides);
  } catch (err) {
    console.error('[Guides Error]:', err);
    return res.status(500).json({ error: 'Failed to fetch guides.' });
  }
});

// -------------------------------------------------------------
// REVIEWS & FEEDBACK API
// -------------------------------------------------------------
app.get('/api/reviews', async (req, res) => {
  try {
    const { guideId } = req.query;
    const db = await getDb();
    let query = `SELECT * FROM reviews`;
    const params = [];

    if (guideId) {
      params.push(guideId);
      query += ` WHERE guide_id = $1`;
    }
    query += ` ORDER BY created_at DESC;`;

    const result = await db.query(query, params);
    const reviews = result.rows.map(r => ({
      id: r.id,
      name: r.author_name,
      text: r.comment,
      guideId: r.guide_id,
      rating: r.rating,
      t: new Date(r.created_at).getTime()
    }));

    return res.json(reviews);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch reviews.' });
  }
});

app.post('/api/reviews', optionalAuth, async (req, res) => {
  try {
    const { name, text, guideId, rating } = req.body;
    if (!text || text.trim().length < 3) {
      return res.status(400).json({ error: 'Please write your feedback.' });
    }

    const authorName = name?.trim() || (req.user ? req.user.username : 'Anonymous Tourist');
    const userId = req.user ? req.user.id : null;
    const reviewId = 'rev_' + Date.now();

    const db = await getDb();
    await db.query(
      `INSERT INTO reviews (id, user_id, guide_id, author_name, rating, comment)
       VALUES ($1, $2, $3, $4, $5, $6);`,
      [reviewId, userId, guideId || null, authorName, rating || 5, text.trim()]
    );

    return res.status(201).json({
      id: reviewId,
      name: authorName,
      text: text.trim(),
      guideId,
      rating: rating || 5,
      t: Date.now()
    });
  } catch (err) {
    console.error('[Post Review Error]:', err);
    return res.status(500).json({ error: 'Failed to post review.' });
  }
});

// -------------------------------------------------------------
// BOOKINGS API (Phase 4 - Real DB Booking Flow tied to User)
// -------------------------------------------------------------
app.get('/api/bookings', requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const result = await db.query(
      `SELECT * FROM bookings WHERE user_id = $1 ORDER BY created_at DESC;`,
      [req.user.id]
    );

    const bookings = result.rows.map(b => ({
      ...b,
      details: typeof b.details === 'string' ? JSON.parse(b.details) : b.details
    }));

    return res.json(bookings);
  } catch (err) {
    console.error('[Get Bookings Error]:', err);
    return res.status(500).json({ error: 'Failed to retrieve bookings.' });
  }
});

app.post('/api/bookings', requireAuth, async (req, res) => {
  try {
    const { booking_type, title, location, check_in, check_out, guests, total_price, notes, details } = req.body;

    if (!booking_type || !title || !total_price) {
      return res.status(400).json({ error: 'Missing required booking parameters.' });
    }

    const bookingId = 'bk_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    const db = await getDb();

    const result = await db.query(
      `INSERT INTO bookings (id, user_id, booking_type, title, location, check_in, check_out, guests, total_price, status, notes, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'confirmed', $10, $11::jsonb)
       RETURNING *;`,
      [
        bookingId,
        req.user.id,
        booking_type,
        title,
        location || 'Jharkhand',
        check_in || null,
        check_out || null,
        guests || 1,
        total_price,
        notes || '',
        JSON.stringify(details || {})
      ]
    );

    return res.status(201).json({
      message: 'Booking confirmed successfully!',
      booking: result.rows[0]
    });
  } catch (err) {
    console.error('[Create Booking Error]:', err);
    return res.status(500).json({ error: 'Failed to create booking reservation.' });
  }
});

app.delete('/api/bookings/:id', requireAuth, async (req, res) => {
  try {
    const bookingId = req.params.id;
    const db = await getDb();

    const check = await db.query(`SELECT id, user_id FROM bookings WHERE id = $1;`, [bookingId]);
    if (check.rows.length === 0) {
      return res.status(404).json({ error: 'Booking record not found.' });
    }
    if (check.rows[0].user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized to cancel this booking.' });
    }

    await db.query(`DELETE FROM bookings WHERE id = $1;`, [bookingId]);
    return res.json({ success: true, message: 'Booking cancelled successfully.' });
  } catch (err) {
    console.error('[Cancel Booking Error]:', err);
    return res.status(500).json({ error: 'Failed to cancel booking.' });
  }
});

// -------------------------------------------------------------
// CHATBOT (Phase 3 - LLM API with Scoped Jharkhand Prompt)
// -------------------------------------------------------------
app.post('/api/chat', async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const ai = getAI();
    if (ai) {
      const systemInstruction = `You are JharSafar AI, the official and friendly digital tourism concierge for Jharkhand ("The Land of Forests"), India.
Your mission is to provide engaging, accurate, culturally respectful, and practical travel guidance for tourists visiting Jharkhand.

Knowledge scope:
1. Top Destinations: Netarhat ("Queen of Chotanagpur" - sunrise, sunset Magnolia point, pine forests), Hundru Falls, Jonha Falls, Dassam Falls, Lodh Falls (highest in Jharkhand), Patratu Valley & Dam (scenic winding ghats, boating), Betla National Park (elephants, gaurs, Chero forts), Parasnath Hill / Shikharji (highest peak 1365m, sacred Jain tirth), Baidyanath Jyotirlinga Dham in Deoghar, Tagore Hill Ranchi.
2. Authentic Cuisines: Dhuska with Ghugni/Aloo Chana, Litti Chokha with sattu, Chilka Roti, Rugra and Khukri wild monsoon mushrooms, bamboo shoot curry, Arsa sweet roti, Dudhori, Madua (finger millet) rotis.
3. Indigenous Arts & Handicrafts: Sohrai & Khovar wall murals and terracotta art (UNESCO recognized natural river clay), Dokra 4,000-year lost-wax bell metal craft from Dhalbhum/Khunti, handspun Tussar Silk from Dumka/Chaibasa, bamboo and wooden lacquer crafts.
4. Festivals & Culture: Sarhul (blooming of Sal trees in spring), Karam, Sohrai harvest festival, Tusu Parab, Shravani Mela in Deoghar.
5. Practical Travel Info: Best season is October to March; monsoon (July-Sept) for roaring waterfalls; travel via Ranchi Birsa Munda Airport (IXR) and Hatia/Ranchi stations; cab rentals and road conditions.

Tone & Style:
- Warm, knowledgeable, and inviting. Use the traditional greeting "Johar!" warmly.
- Keep responses readable, well-structured with bullet points and bold highlights.
- Always include practical travel tips (safety near waterfalls, best photography hours, permits).`;

      let contents = [];
      if (Array.isArray(history) && history.length > 0) {
        contents = history.slice(-6).map(h => ({
          role: h.role === 'bot' ? 'model' : 'user',
          parts: [{ text: h.text }]
        }));
      }
      contents.push({ role: 'user', parts: [{ text: message }] });

      const aiRes = await generateWithFallback(ai, contents, systemInstruction);
      if (aiRes) {
        return res.json({ reply: aiRes.text, source: 'ai', model: aiRes.model });
      }
    }

    // Local curated fallback knowledge base
    const fallbackReply = getFallbackChatAnswer(message);
    return res.json({ reply: fallbackReply, source: 'fallback' });
  } catch (error) {
    console.log('[AI Info] Chat endpoint fallback:', error.message);
    const fallbackReply = getFallbackChatAnswer(req.body?.message);
    return res.json({ reply: fallbackReply, source: 'fallback' });
  }
});

function getFallbackChatAnswer(query = '') {
  const q = (query || '').toLowerCase();
  if (q.includes('food') || q.includes('eat') || q.includes('dish') || q.includes('cuisine') || q.includes('dhuska')) {
    return `Johar! When visiting Jharkhand, don't miss these authentic local delicacies:
* **Dhuska & Ghugni**: Deep-fried savory spiced rice & chana dal pancakes served with spicy black chickpea curry — the ultimate breakfast!
* **Rugra & Khukri**: Nutritious wild indigenous mushrooms harvested during monsoon from the Sal forests, cooked in aromatic rustic spices.
* **Chilka Roti**: Tender paper-thin crepes made of raw rice and chana dal batter.
* **Bamboo Shoot Curry**: Fresh tender bamboo shoots cooked with mustard seeds and local garlic.
* **Arsa & Dudhori**: Traditional festive sweets made with powdered rice and jaggery or condensed milk.`;
  }
  if (q.includes('waterfall') || q.includes('hundru') || q.includes('dassam') || q.includes('jonha') || q.includes('falls')) {
    return `Johar! Ranchi is celebrated as the "City of Waterfalls":
* **Hundru Falls** (45 km from Ranchi): 322-foot dramatic plunge on the Subarnarekha River through ancient rocky chasms.
* **Dassam Falls** (40 km from Ranchi): Spectacular 144-foot cascade over ten distinct channels of the Kanchi River.
* **Jonha Falls / Gautamdhara** (40 km): Beautiful 141-foot stepped waterfall with a tranquil Buddhist shrine at the summit.
* **Lodh Falls** (Latehar): Highest waterfall in Jharkhand at 469 feet (143 m), surrounded by dense sal forests.
* **Tip**: August to February offers the best water flow. Wear non-slip walking shoes!`;
  }
  if (q.includes('netarhat') || q.includes('sunset') || q.includes('sunrise') || q.includes('magnolia')) {
    return `Johar! Netarhat ("Queen of Chotanagpur") sits at an altitude of 3,700 feet:
* **Magnolia Sunset Point**: Iconic viewpoint named after a legendary British maiden, offering panoramic valley sunsets over mist-clad hills.
* **Sunrise Point**: Early morning view from the Netarhat Tourist Lodge lawn.
* **Pine Forest & Upper Ghaghri**: Cool, fragrant woodland walkways and natural springs.
* **Best time to visit**: October to March (evenings get chilly, carry light woolens).`;
  }
  if (q.includes('betla') || q.includes('safari') || q.includes('tiger') || q.includes('palamu') || q.includes('national park')) {
    return `Johar! Betla National Park in Palamu is one of India's foundational tiger reserves:
* **Wildlife**: Wild Asian elephant herds, Indian gaurs (bisons), sloth bears, leopards, and over 170 bird species.
* **Safari Shifts**: 06:00 AM – 10:00 AM and 02:00 PM – 05:30 PM.
* **Historical Palamu Forts**: Deep inside the forest stand the majestic twin 16th-century brick forts of the Chero rulers.`;
  }
  return `Johar! Welcome to Jharkhand, the Land of Forests and Waterfalls.
Top travel highlights include:
1. **Netarhat Plateau**: Sunrise, Magnolia Sunset Point, and pine forests.
2. **Waterfalls Circuit**: Hundru, Dassam, and Jonha Falls near Ranchi.
3. **Betla National Park & Palamu**: Wildlife safaris, elephant corridors, and historic forts.
4. **Patratu Valley**: Serpentine ghat roads and lakeside dam resorts.
5. **Baba Baidyanath Dham (Deoghar)**: Sacred Jyotirlinga temple and Trikut Hills ropeway.
Feel free to ask for route tips, hotel suggestions, or food guides!`;
}

// -------------------------------------------------------------
// MULTILINGUAL TRANSLATOR (Phase 3)
// -------------------------------------------------------------
app.post('/api/translate', async (req, res) => {
  try {
    const { text, sourceLang, targetLang } = req.body;
    if (!text) return res.status(400).json({ error: 'Text required' });

    const ai = getAI();
    if (ai) {
      const prompt = `You are an expert translator for Indian regional languages, particularly Jharkhand's local dialects and scripts.
Translate the following travel text from ${sourceLang || 'en'} to ${targetLang || 'hi'}:
"${text}"
Provide ONLY the translated string without quotes or conversational filler.`;

      const aiRes = await generateWithFallback(ai, [{ role: 'user', parts: [{ text: prompt }] }]);
      if (aiRes && aiRes.text) {
        return res.json({ translatedText: aiRes.text.trim(), source: 'ai' });
      }
    }
  } catch (err) {
    console.log('[Translate Info] AI fallback engaged:', err.message);
  }

  // Fallback dictionary
  const dict = {
    'johar': { sa: 'Johar! Chele menama?', hi: 'जोहार! आप कैसे हैं?', bn: 'জোহার! কেমন আছেন?', bho: 'जोहार! कइसन बानी?' },
    'how are you': { sa: 'Chele menama?', hi: 'आप कैसे हैं?', bn: 'আপনি কেমন আছেন?', bho: 'रउवा कइसन बानी?' },
    'where is': { sa: 'Oka re menaka?', hi: 'कहाँ है?', bn: 'কোথায় অবস্থিত?', bho: 'कहाँ बा?' },
    'waterfall': { sa: 'Dare / Jharna', hi: 'झरना / जलप्रपात', bn: 'জলপ্রপাত', bho: 'झरना' },
    'hotel': { sa: 'Giti katinah orah', hi: 'होटल / धर्मशाला', bn: 'হোটেল', bho: 'होटल' }
  };

  const lower = text.toLowerCase();
  for (const [key, map] of Object.entries(dict)) {
    if (lower.includes(key) && map[targetLang]) {
      return res.json({ translatedText: map[targetLang], source: 'dictionary' });
    }
  }

  return res.json({ translatedText: text, source: 'original' });
});

// -------------------------------------------------------------
// LIVE WEATHER & ADVISORIES API
// -------------------------------------------------------------
app.get('/api/advisories', (req, res) => {
  res.json({
    timestamp: new Date().toISOString(),
    status: 'Operational',
    monsoonAlert: 'Normal (Clear season)',
    advisories: [
      {
        region: 'Ranchi & Waterfalls Circuit',
        temp: '24°C',
        condition: 'Pleasantly Sunny',
        icon: '🌤️',
        waterfallSafetyIndex: 'Optimal Flow (Green)',
        advisory: 'Hundru, Dassam, and Jonha falls are flowing steadily with clear water. Step trails are dry and safe. Life jacket rental is available at Hundru basin.',
        safariStatus: 'N/A',
        emergencyContact: '+91-651-2481001 (Ranchi Tourist Police)'
      },
      {
        region: 'Netarhat Plateau',
        temp: '19°C',
        condition: 'Crisp & Clear Skies',
        icon: '🌄',
        waterfallSafetyIndex: 'Good (Upper Ghaghri active)',
        advisory: 'Magnolia Sunset Point and Koel Viewpoint have optimal visibility. Light woollens recommended for chilly evenings and early dawn.',
        safariStatus: 'Pine forest nature walks open',
        emergencyContact: '+91-6569-277201 (Forest Rest House Helpdesk)'
      },
      {
        region: 'Betla National Park / Palamu',
        temp: '26°C',
        condition: 'Clear Forest Canopy',
        icon: '🐅',
        waterfallSafetyIndex: 'Mirchaiya & Lodh Falls open',
        advisory: 'Jeep safari shifts running at 06:00 AM and 02:30 PM. High elephant movement noted near Kamaldah waterhole. Advance gate permits recommended.',
        safariStatus: 'Safari Zones A & B Open',
        emergencyContact: '+91-6562-222650 (Palamu Tiger Reserve Control Room)'
      },
      {
        region: 'Patratu Valley & Dam',
        temp: '25°C',
        condition: 'Gentle Breeze',
        icon: '🚤',
        waterfallSafetyIndex: 'Dam boating operational',
        advisory: 'Serpentine ghat road is clear of fog. Speedboating and pedal boating operational until 05:45 PM. Drive cautiously along hairpin curve #6.',
        safariStatus: 'N/A',
        emergencyContact: '+91-6553-255010 (Patratu Police Station)'
      },
      {
        region: 'Deoghar (Baidyanath Dham)',
        temp: '27°C',
        condition: 'Sunny & Mild',
        icon: '🛕',
        waterfallSafetyIndex: 'N/A',
        advisory: 'Pilgrim queue times average 45-60 minutes. Special VIP Sparsh Darshan tokens available at administrative counter near Gate 2. Trikuta ropeway operating normally.',
        safariStatus: 'N/A',
        emergencyContact: '+91-6432-222225 (Deoghar Pilgrim Control)'
      }
    ]
  });
});

// -------------------------------------------------------------
// FRONTEND SERVER / VITE INTEGRATION
// -------------------------------------------------------------
async function startServer() {
  // Ensure DB tables are ready on startup
  await getDb();

  const isProduction = process.env.NODE_ENV === 'production';
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(process.cwd(), 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(process.cwd(), 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[JharSafar] Server listening on port ${PORT} (${isProduction ? 'production' : 'development'})`);
  });
}

startServer().catch(err => {
  console.error('Fatal server startup error:', err);
});
