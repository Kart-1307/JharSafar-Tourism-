import { PGlite } from '@electric-sql/pglite';
import bcrypt from 'bcryptjs';
import path from 'path';
import fs from 'fs';

let dbInstance = null;

export async function getDb() {
  if (dbInstance) return dbInstance;

  const dataDir = path.resolve(process.cwd(), 'data/pgdata');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  // Initialize persistent PGlite PostgreSQL engine
  try {
    dbInstance = new PGlite(dataDir);
  } catch (err) {
    console.warn('[DB] Persistent PGlite init fallback to in-memory:', err.message);
    dbInstance = new PGlite();
  }

  await initSchemaAndSeeds(dbInstance);
  return dbInstance;
}

async function initSchemaAndSeeds(db) {
  console.log('[DB] Initializing PostgreSQL database tables & schema...');

  // 1. Users table
  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(150) UNIQUE NOT NULL,
      username VARCHAR(50) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      role VARCHAR(20) DEFAULT 'tourist',
      phone VARCHAR(20),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 2. Destinations table
  await db.query(`
    CREATE TABLE IF NOT EXISTS destinations (
      id VARCHAR(50) PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      district VARCHAR(100) NOT NULL,
      lat DOUBLE PRECISION NOT NULL,
      lon DOUBLE PRECISION NOT NULL,
      description TEXT,
      category VARCHAR(50),
      best_season VARCHAR(100),
      image_url TEXT,
      highlights JSONB DEFAULT '[]'::jsonb
    );
  `);

  // 3. Hotels table
  await db.query(`
    CREATE TABLE IF NOT EXISTS hotels (
      id SERIAL PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      place VARCHAR(100) NOT NULL,
      destination_id VARCHAR(50),
      price INTEGER NOT NULL,
      rating NUMERIC(2,1) DEFAULT 4.5,
      img TEXT,
      description TEXT,
      features JSONB DEFAULT '[]'::jsonb,
      contact VARCHAR(50)
    );
  `);

  // 4. Crafts table
  await db.query(`
    CREATE TABLE IF NOT EXISTS crafts (
      id VARCHAR(50) PRIMARY KEY,
      category VARCHAR(50) NOT NULL,
      item VARCHAR(150) NOT NULL,
      details TEXT,
      shops JSONB DEFAULT '[]'::jsonb
    );
  `);

  // 5. Guides table
  await db.query(`
    CREATE TABLE IF NOT EXISTS guides (
      id VARCHAR(50) PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      city VARCHAR(100) NOT NULL,
      phone VARCHAR(50),
      verified BOOLEAN DEFAULT true,
      languages VARCHAR(200),
      bio TEXT,
      daily_rate INTEGER DEFAULT 1200,
      rating NUMERIC(2,1) DEFAULT 4.8
    );
  `);

  // 6. Bookings table
  await db.query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id VARCHAR(60) PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      booking_type VARCHAR(30) NOT NULL,
      title VARCHAR(200) NOT NULL,
      location VARCHAR(150) NOT NULL,
      check_in VARCHAR(30),
      check_out VARCHAR(30),
      guests INTEGER DEFAULT 1,
      total_price INTEGER NOT NULL,
      status VARCHAR(30) DEFAULT 'confirmed',
      notes TEXT,
      details JSONB DEFAULT '{}'::jsonb,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 7. Reviews table
  await db.query(`
    CREATE TABLE IF NOT EXISTS reviews (
      id VARCHAR(60) PRIMARY KEY,
      user_id INTEGER,
      guide_id VARCHAR(50),
      author_name VARCHAR(100) NOT NULL,
      rating INTEGER,
      comment TEXT NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // SEED DATA
  // Check if demo user exists
  const existingUser = await db.query(`SELECT id FROM users WHERE username = 'tourist' LIMIT 1;`);
  if (existingUser.rows.length === 0) {
    const salt = await bcrypt.genSalt(10);
    const demoHash = await bcrypt.hash('tourist', salt);
    await db.query(
      `INSERT INTO users (name, email, username, password_hash, role, phone)
       VALUES ($1, $2, $3, $4, $5, $6);`,
      ['Demo Tourist', 'tourist@jharsafar.gov.in', 'tourist', demoHash, 'tourist', '+91-9876543210']
    );
    console.log('[DB] Demo tourist account seeded: tourist / tourist');
  }

  // Check if destinations exist
  const existingDest = await db.query(`SELECT id FROM destinations LIMIT 1;`);
  if (existingDest.rows.length === 0) {
    const destinations = [
      {
        id: 'netarhat',
        name: 'Netarhat (Queen of Chotanagpur)',
        district: 'Latehar',
        lat: 23.4764,
        lon: 84.2694,
        description: 'Charming hill station perched at 3,700 ft known for stunning sunrises, sunsets at Magnolia Point, cool pine forests, and Upper Ghaghri falls.',
        category: 'hillstation',
        best_season: 'October to March',
        image_url: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=70',
        highlights: JSON.stringify(['Magnolia Sunset Point', 'Koel Viewpoint', 'Upper & Lower Ghaghri Falls', 'Netarhat Residential School'])
      },
      {
        id: 'betla',
        name: 'Betla National Park',
        district: 'Palamu / Latehar',
        lat: 23.8833,
        lon: 84.1833,
        description: 'One of India’s earliest tiger reserves under Project Tiger. Lush sal forests hosting Asian elephants, gaurs, sloth bears, and 16th-century Chero dynasty forts.',
        category: 'wildlife',
        best_season: 'November to April',
        image_url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=70',
        highlights: JSON.stringify(['Jeep Safari Hub', 'Elephant Corridor', 'Historical Palamu Forts', 'Kamaldah Waterhole'])
      },
      {
        id: 'hundru',
        name: 'Hundru Falls',
        district: 'Ranchi',
        lat: 23.4475,
        lon: 85.6558,
        description: 'Cascading from a height of 322 feet (98 m) on the Subarnarekha River. One of Jharkhand’s most scenic waterfalls with rocky gorges.',
        category: 'waterfall',
        best_season: 'July to February',
        image_url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=70',
        highlights: JSON.stringify(['322 ft plunge', 'Subarnarekha River bed', 'Natural pools', 'Adventure hiking trail'])
      },
      {
        id: 'patratu',
        name: 'Patratu Valley & Dam',
        district: 'Ramgarh',
        lat: 23.6372,
        lon: 85.3087,
        description: 'Spectacular serpentine winding ghat road framed by lush green hills, opening into the vast Patratu Dam reservoir with boating & water sports.',
        category: 'dam',
        best_season: 'September to March',
        image_url: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=70',
        highlights: JSON.stringify(['Mountain hairpin bends', 'Speedboating & island park', 'Sunset viewpoints', 'Valley photography'])
      },
      {
        id: 'deoghar',
        name: 'Baba Baidyanath Dham',
        district: 'Deoghar',
        lat: 24.4925,
        lon: 86.6997,
        description: 'One of the twelve sacred Jyotirlingas in India. Renowned worldwide for the annual Shravani Mela pilgrimage and holy Shiva shrine.',
        category: 'temple',
        best_season: 'October to March (Shravani in July-Aug)',
        image_url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=70',
        highlights: JSON.stringify(['Baidyanath Jyotirlinga Shrine', 'Naulakha Mandir', 'Trikut Hills Ropeway', 'Basukinath Temple nearby'])
      },
      {
        id: 'ranchi',
        name: 'Ranchi (City of Waterfalls)',
        district: 'Ranchi',
        lat: 23.3441,
        lon: 85.3096,
        description: 'The capital city of Jharkhand situated on the southern Chota Nagpur plateau. Central hub for tribal culture, Jharcraft emporiums, and Tagore Hill.',
        category: 'heritage',
        best_season: 'September to March',
        image_url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=70',
        highlights: JSON.stringify(['Tagore Hill & Morabadi', 'Ranchi Lake & Rock Garden', 'Tribal Museum', 'Jagannath Mandir'])
      }
    ];

    for (const d of destinations) {
      await db.query(
        `INSERT INTO destinations (id, name, district, lat, lon, description, category, best_season, image_url, highlights)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb);`,
        [d.id, d.name, d.district, d.lat, d.lon, d.description, d.category, d.best_season, d.image_url, d.highlights]
      );
    }
    console.log('[DB] Seeded destinations.');
  }

  // Check if hotels exist
  const existingHotels = await db.query(`SELECT id FROM hotels LIMIT 1;`);
  if (existingHotels.rows.length === 0) {
    const hotels = [
      {
        name: 'Netarhat Sunrise Homestay',
        place: 'Netarhat',
        destination_id: 'netarhat',
        price: 1200,
        rating: 4.7,
        img: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=70',
        description: 'Cozy hilltop cottage situated minutes from Magnolia Sunset Point. Locally-prepared organic breakfast included.',
        features: JSON.stringify(['Magnolia Sunset View', 'Complimentary Breakfast', 'Campfire Area', 'Free Parking']),
        contact: '+91-70000-10001'
      },
      {
        name: 'Ranchi Comfort Heritage Lodge',
        place: 'Ranchi',
        destination_id: 'ranchi',
        price: 1800,
        rating: 4.5,
        img: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=70',
        description: 'Comfortable retreat in the heart of Ranchi with modern amenities, rooftop cafe, and waterfall excursion planning.',
        features: JSON.stringify(['AC Deluxe Rooms', '24/7 Room Service', 'Waterfall Tours', 'Airport Pickup']),
        contact: '+91-70000-10002'
      },
      {
        name: 'Patratu Valley Dam Resort',
        place: 'Patratu',
        destination_id: 'patratu',
        price: 1500,
        rating: 4.6,
        img: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=70',
        description: 'Lakefront cottage overlooking the Patratu reservoir. Ideal for weekend drives, valley photography, and boating.',
        features: JSON.stringify(['Dam Reservoir View', 'Boating Dock Access', 'Local Cuisine', 'Pet Friendly']),
        contact: '+91-70000-10003'
      },
      {
        name: 'Betla Eco Forest Lodge',
        place: 'Palamu / Betla',
        destination_id: 'betla',
        price: 2200,
        rating: 4.8,
        img: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=70',
        description: 'Eco-friendly wooden cabins on the periphery of Betla National Park. Morning safari permits and tribal naturalist guide arrangements.',
        features: JSON.stringify(['Safari Jeep Hub', 'Naturalist Guide', 'Organic Meals', 'Campfire']),
        contact: '+91-70000-10004'
      },
      {
        name: 'Deoghar Baidyanath Pilgrim Stay',
        place: 'Deoghar',
        destination_id: 'deoghar',
        price: 1400,
        rating: 4.4,
        img: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=70',
        description: 'Clean, quiet accommodation within walking distance of the sacred Baidyanath Temple. Fast VIP darshan assistance available.',
        features: JSON.stringify(['Close to Temple', 'Pure Vegetarian Food', 'Spacious Family Suites', 'Pooja Guidance']),
        contact: '+91-70000-10005'
      },
      {
        name: 'Hundru Falls Riverside Camp',
        place: 'Hundru',
        destination_id: 'hundru',
        price: 1350,
        rating: 4.6,
        img: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=70',
        description: 'Glamping tents alongside the Subarnarekha River with direct trail access to Hundru and Jonha waterfalls.',
        features: JSON.stringify(['Riverfront View', 'Nature Trails', 'Evening Barbecue', 'Free Parking']),
        contact: '+91-70000-10006'
      }
    ];

    for (const h of hotels) {
      await db.query(
        `INSERT INTO hotels (name, place, destination_id, price, rating, img, description, features, contact)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9);`,
        [h.name, h.place, h.destination_id, h.price, h.rating, h.img, h.description, h.features, h.contact]
      );
    }
    console.log('[DB] Seeded hotels.');
  }

  // Check if crafts exist
  const existingCrafts = await db.query(`SELECT id FROM crafts LIMIT 1;`);
  if (existingCrafts.rows.length === 0) {
    const crafts = [
      {
        id: 'c1',
        category: 'Textile',
        item: 'Tussar Silk Handloom Stole',
        details: 'Authentic wild Tussar silk handwoven by indigenous artisans of Dumka and Chaibasa. Lightweight, breathable, and boasting a rich natural golden sheen.',
        shops: JSON.stringify([
          { name: 'Jharcraft Handloom Emporium', price: 1550, note: 'State-certified handloom with silk-mark' },
          { name: 'Dumka Silk Artisans Co-op', price: 1400, note: 'Direct from artisan looms' },
          { name: 'Ranchi Main Road Weavers', price: 1650, note: 'Designer gift packaging available' }
        ])
      },
      {
        id: 'c2',
        category: 'Clay',
        item: 'Sohrai & Khovar Painted Terracotta Plate',
        details: 'Decorative terracotta plate featuring UNESCO-recognized Sohrai mural patterns painted with natural river-clay pigments (red iron oxide, kaolin white, and black manganese).',
        shops: JSON.stringify([
          { name: 'Hazaribagh Sohrai Art Centre', price: 950, note: 'Certified master artisan painted' },
          { name: 'Ranchi Tribal Art Bazaar', price: 850, note: 'Good wall hanging hooks attached' },
          { name: 'Palamu Clay Studio', price: 900, note: 'Slightly glazed weather-resistant finish' }
        ])
      },
      {
        id: 'c3',
        category: 'Metal',
        item: 'Dokra Lost-Wax Metal Figurine',
        details: 'Traditional 4,000-year-old lost-wax bell metal casting technique depicting tribal deer, musicians, and village deities. Handcast in Dhalbhum and Khunti.',
        shops: JSON.stringify([
          { name: 'Dhalbhum Dokra Artisans Guild', price: 1250, note: 'Handcrafted solid brass' },
          { name: 'Jamshedpur Art Collective', price: 1350, note: 'Curated gallery piece' },
          { name: 'Ranchi Handicraft Emporium', price: 1180, note: 'Compact gift size' }
        ])
      },
      {
        id: 'c4',
        category: 'Wood',
        item: 'Handwoven Bamboo Fruit Basket & Planter',
        details: 'Sturdy bamboo woven by Birhor and Santhal artisans with polished natural protective oil. Eco-friendly and ideal for modern home storage.',
        shops: JSON.stringify([
          { name: 'Netarhat Forest Crafts', price: 260, note: 'Thick rim, very sturdy' },
          { name: 'Dumka Bamboo Workshop', price: 290, note: 'Intricate geometric pattern' },
          { name: 'Ranchi Green Living Bazaar', price: 320, note: 'Polished natural finish' }
        ])
      },
      {
        id: 'c5',
        category: 'Jewelry',
        item: 'Traditional Tribal Beaded Coin Necklace',
        details: 'Handcrafted tribal necklace stringing colorful glass beads, natural seeds, and stamped brass coin medallions worn during the Sarhul festival.',
        shops: JSON.stringify([
          { name: 'Jamshedpur Tribal Bazaar', price: 450, note: 'Vibrant multicolor selection' },
          { name: 'Santhal Heritage Store', price: 420, note: 'Authentic brass coin motifs' },
          { name: 'Ranchi Crafts Market', price: 500, note: 'Adjustable thread clasp' }
        ])
      }
    ];

    for (const c of crafts) {
      await db.query(
        `INSERT INTO crafts (id, category, item, details, shops)
         VALUES ($1, $2, $3, $4, $5::jsonb);`,
        [c.id, c.category, c.item, c.details, c.shops]
      );
    }
    console.log('[DB] Seeded crafts.');
  }

  // Check if guides exist
  const existingGuides = await db.query(`SELECT id FROM guides LIMIT 1;`);
  if (existingGuides.rows.length === 0) {
    const guides = [
      {
        id: 'g1',
        name: 'Ramesh Kumar Mahato',
        city: 'Ranchi',
        phone: '+91-70000-00001',
        verified: true,
        languages: 'Hindi, English, Nagpuri',
        bio: 'Registered guide with 11 years experience. Specializes in Subarnarekha waterfalls (Hundru, Dassam, Jonha) and rock art sites.',
        daily_rate: 1200,
        rating: 4.9
      },
      {
        id: 'g2',
        name: 'Anita Devi Soren',
        city: 'Netarhat',
        phone: '+91-70000-00002',
        verified: true,
        languages: 'Hindi, Santhali, English',
        bio: 'Certified nature guide and local resident. Expert knowledge of Magnolia Sunset Point, pine valley walks, and indigenous herbal plants.',
        daily_rate: 1100,
        rating: 4.8
      },
      {
        id: 'g3',
        name: 'Suresh Yadav',
        city: 'Deoghar',
        phone: '+91-70000-00003',
        verified: true,
        languages: 'Hindi, English, Maithili',
        bio: 'Pilgrimage expert. Assists with temple darshan logistics, historical Vedic lore of Baidyanath Dham, and Trikuta hill treks.',
        daily_rate: 1000,
        rating: 4.7
      },
      {
        id: 'g4',
        name: 'Birsa Munda',
        city: 'Palamu / Betla',
        phone: '+91-70000-00004',
        verified: true,
        languages: 'Hindi, Sadri, English',
        bio: 'Betla National Park certified safari tracker. Deep knowledge of elephant corridors, gaurs, and 16th-century Palamu Forts.',
        daily_rate: 1400,
        rating: 5.0
      }
    ];

    for (const g of guides) {
      await db.query(
        `INSERT INTO guides (id, name, city, phone, verified, languages, bio, daily_rate, rating)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9);`,
        [g.id, g.name, g.city, g.phone, g.verified, g.languages, g.bio, g.daily_rate, g.rating]
      );
    }
    console.log('[DB] Seeded guides.');
  }

  // Check if reviews exist
  const existingReviews = await db.query(`SELECT id FROM reviews LIMIT 1;`);
  if (existingReviews.rows.length === 0) {
    const reviews = [
      {
        id: 'rev_1',
        guide_id: 'g1',
        author_name: 'Pooja Sharma',
        rating: 5,
        comment: 'Ramesh made our Hundru and Jonha falls trip memorable! Very safe driver and knew the best photo spots.'
      },
      {
        id: 'rev_2',
        guide_id: 'g2',
        author_name: 'Amit Sengupta',
        rating: 5,
        comment: 'Anita was fantastic in Netarhat! Took us on an offbeat pine forest trail that we loved.'
      },
      {
        id: 'rev_3',
        guide_id: 'g4',
        author_name: 'David Miller',
        rating: 5,
        comment: 'Incredible safari in Betla. Birsa spotted a herd of wild elephants by the waterhole!'
      },
      {
        id: 'rev_4',
        guide_id: null,
        author_name: 'Rajesh K.',
        rating: 5,
        comment: 'Patratu Valley roads are superb! We drove at sunset and the panoramic reservoir view was breathtaking. Highly recommend stops along the hairpin curves.'
      }
    ];

    for (const r of reviews) {
      await db.query(
        `INSERT INTO reviews (id, guide_id, author_name, rating, comment)
         VALUES ($1, $2, $3, $4, $5);`,
        [r.id, r.guide_id, r.author_name, r.rating, r.comment]
      );
    }
    console.log('[DB] Seeded initial reviews.');
  }

  // Check if demo user has an initial booking
  const demoUser = await db.query(`SELECT id FROM users WHERE username = 'tourist' LIMIT 1;`);
  if (demoUser.rows.length > 0) {
    const touristId = demoUser.rows[0].id;
    const existingBookings = await db.query(`SELECT id FROM bookings WHERE user_id = $1 LIMIT 1;`, [touristId]);
    if (existingBookings.rows.length === 0) {
      await db.query(
        `INSERT INTO bookings (id, user_id, booking_type, title, location, check_in, check_out, guests, total_price, status, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11);`,
        [
          'bk_init_1',
          touristId,
          'hotel',
          'Netarhat Sunrise Homestay',
          'Netarhat',
          new Date().toISOString().split('T')[0],
          new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
          2,
          2400,
          'confirmed',
          'Early check-in requested'
        ]
      );
      console.log('[DB] Seeded initial demo booking.');
    }
  }

  console.log('[DB] PostgreSQL initialization complete!');
}
