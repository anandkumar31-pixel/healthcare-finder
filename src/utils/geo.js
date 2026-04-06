// ─── Haversine distance (miles) ───────────────────────────────────────────────
export function haversine(lat1, lon1, lat2, lon2) {
  const R = 3958.8;
  const d2r = Math.PI / 180;
  const dLat = (lat2 - lat1) * d2r;
  const dLon = (lon2 - lon1) * d2r;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * d2r) * Math.cos(lat2 * d2r) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ─── ZIP → lat/lon via Nominatim ──────────────────────────────────────────────
export async function zipToLatLon(zip) {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?postalcode=${zip}&country=us&format=json&limit=1`
  );
  const data = await res.json();
  if (!data.length) throw new Error('ZIP code not found.');
  return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) };
}

// ─── Google Places API (New) ───────────────────────────────────────────────────
const GOOGLE_PLACES_URL = 'https://places.googleapis.com/v1/places:searchNearby';
const GOOGLE_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

// Place types for the Google Places API (New)
const HEALTHCARE_GOOGLE_TYPES = [
  'hospital', 'doctor', 'dental_clinic', 'pharmacy',
  'drugstore', 'physiotherapist', 'medical_lab', 'emergency_room_hospital',
];

const WELLBEING_GOOGLE_TYPES = [
  'gym', 'fitness_center', 'spa', 'beauty_salon',
  'hair_care', 'nail_salon', 'swimming_pool', 'sports_club',
  'sports_complex', 'yoga_studio',
];

function inferSpecialtyFromGoogle(types) {
  if (types.includes('hospital') || types.includes('emergency_room_hospital')) return 'Hospital';
  if (types.includes('dental_clinic')) return 'Dentist';
  if (types.includes('pharmacy') || types.includes('drugstore')) return 'Pharmacy';
  if (types.includes('medical_lab')) return 'Clinic';
  if (types.includes('physiotherapist')) return 'Primary Care';
  if (types.includes('doctor')) return 'Primary Care';
  return 'Healthcare Provider';
}

function inferWellbeingFromGoogle(types) {
  if (types.includes('gym') || types.includes('fitness_center')) return 'Gym / Fitness';
  if (types.includes('yoga_studio')) return 'Yoga & Pilates';
  if (types.includes('spa')) return 'Massage & Spa';
  if (types.includes('swimming_pool')) return 'Swimming';
  if (types.includes('beauty_salon') || types.includes('hair_care') || types.includes('nail_salon')) return 'Wellness / Beauty';
  if (types.includes('sports_club') || types.includes('sports_complex')) return 'Sports Centre';
  return 'Wellbeing';
}

async function fetchFromGooglePlaces(lat, lon, radius, includedTypes, inferFn) {
  if (!GOOGLE_KEY) throw new Error('No Google API key configured.');

  const res = await fetch(GOOGLE_PLACES_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': GOOGLE_KEY,
      'X-Goog-FieldMask': [
        'places.id',
        'places.displayName',
        'places.formattedAddress',
        'places.location',
        'places.types',
        'places.nationalPhoneNumber',
        'places.websiteUri',
      ].join(','),
    },
    body: JSON.stringify({
      includedTypes,
      maxResultCount: 20,
      locationRestriction: {
        circle: {
          center: { latitude: lat, longitude: lon },
          radius,
        },
      },
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Google Places API error ${res.status}`);
  }

  const data = await res.json();

  return (data.places || [])
    .map((p) => ({
      id: p.id,
      name: p.displayName?.text || 'Facility',
      specialty: inferFn(p.types || []),
      address: p.formattedAddress || 'Address unavailable',
      phone: p.nationalPhoneNumber || '',
      website: p.websiteUri || '',
      lat: p.location.latitude,
      lon: p.location.longitude,
      dist: haversine(lat, lon, p.location.latitude, p.location.longitude),
      source: 'google',
    }))
    .sort((a, b) => a.dist - b.dist);
}

// ─── Overpass API (fallback) ───────────────────────────────────────────────────
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.openstreetmap.ru/api/interpreter',
];

async function fetchFromOverpass(query) {
  let lastError;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `data=${encodeURIComponent(query)}`,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      if (text.includes('runtime error')) throw new Error(text.slice(0, 120));
      return JSON.parse(text);
    } catch (err) {
      lastError = err;
    }
  }
  throw new Error(`All Overpass endpoints failed. Last error: ${lastError?.message}`);
}

// ─── OSM tag → specialty helpers ──────────────────────────────────────────────
export function inferSpecialty(tags) {
  if (tags.amenity === 'hospital' || tags.healthcare === 'hospital') return 'Hospital';
  if (tags.amenity === 'dentist') return 'Dentist';
  if (tags.amenity === 'pharmacy') return 'Pharmacy';
  if (tags.healthcare === 'centre') return 'Health Center';
  if (tags['healthcare:speciality']) {
    const s = tags['healthcare:speciality'].replace(/_/g, ' ');
    if (s.includes('mental') || s.includes('psych')) return 'Mental Health';
    if (s.includes('urgent')) return 'Urgent Care';
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  if (tags.amenity === 'clinic') return 'Clinic';
  if (tags.amenity === 'doctors' || tags.healthcare === 'doctor') return 'Primary Care';
  return 'Healthcare Provider';
}

export function inferWellbeingType(tags) {
  const leisure = tags.leisure || '';
  const shop = tags.shop || '';
  const sport = tags.sport || '';
  const amenity = tags.amenity || '';

  if (leisure === 'fitness_centre' || leisure === 'gym') return 'Gym / Fitness';
  if (sport === 'yoga' || sport === 'pilates' || sport === 'yoga;pilates') return 'Yoga & Pilates';
  if (
    shop === 'massage' || amenity === 'massage' ||
    leisure === 'spa' || amenity === 'spa' || shop === 'spa'
  ) return 'Massage & Spa';
  if (leisure === 'swimming_pool' || sport === 'swimming') return 'Swimming';
  if (leisure === 'sauna') return 'Sauna';
  if (shop === 'beauty' || shop === 'wellness') return 'Wellness / Beauty';
  if (leisure === 'sports_centre') return 'Sports Centre';
  return 'Wellbeing';
}

function mapOverpassElements(elements, lat, lon, inferFn, defaultName) {
  return elements
    .map((el) => {
      const elLat = el.lat || el.center?.lat;
      const elLon = el.lon || el.center?.lon;
      const tags = el.tags || {};
      return {
        id: el.id,
        name: tags.name || defaultName,
        specialty: inferFn(tags),
        address: [
          tags['addr:housenumber'],
          tags['addr:street'],
          tags['addr:city'],
          tags['addr:state'],
        ]
          .filter(Boolean)
          .join(', ') || 'Address unavailable',
        phone: tags.phone || tags['contact:phone'] || '',
        website: tags.website || tags['contact:website'] || '',
        lat: elLat,
        lon: elLon,
        dist: haversine(lat, lon, elLat, elLon),
        source: 'osm',
      };
    })
    .filter((p) => p.lat && p.lon)
    .sort((a, b) => a.dist - b.dist);
}

// ─── Public fetch functions (Google → Overpass fallback) ──────────────────────
export async function fetchProviders(lat, lon, radius) {
  // Try Google Places first
  if (GOOGLE_KEY) {
    try {
      return await fetchFromGooglePlaces(lat, lon, radius, HEALTHCARE_GOOGLE_TYPES, inferSpecialtyFromGoogle);
    } catch (e) {
      console.warn('Google Places failed, falling back to Overpass:', e.message);
    }
  }

  // Overpass fallback
  const q = `[out:json][timeout:25];
(
  node["amenity"="hospital"](around:${radius},${lat},${lon});
  node["amenity"="clinic"](around:${radius},${lat},${lon});
  node["amenity"="doctors"](around:${radius},${lat},${lon});
  node["amenity"="dentist"](around:${radius},${lat},${lon});
  node["amenity"="pharmacy"](around:${radius},${lat},${lon});
  node["healthcare"](around:${radius},${lat},${lon});
  way["amenity"="hospital"](around:${radius},${lat},${lon});
  way["amenity"="clinic"](around:${radius},${lat},${lon});
  way["healthcare"](around:${radius},${lat},${lon});
);
out center;`;

  const data = await fetchFromOverpass(q);
  return mapOverpassElements(data.elements, lat, lon, inferSpecialty, 'Healthcare Facility');
}

export async function fetchWellbeingPlaces(lat, lon, radius) {
  // Try Google Places first
  if (GOOGLE_KEY) {
    try {
      return await fetchFromGooglePlaces(lat, lon, radius, WELLBEING_GOOGLE_TYPES, inferWellbeingFromGoogle);
    } catch (e) {
      console.warn('Google Places failed, falling back to Overpass:', e.message);
    }
  }

  // Overpass fallback
  const q = `[out:json][timeout:25];
(
  node["leisure"="fitness_centre"](around:${radius},${lat},${lon});
  node["leisure"="gym"](around:${radius},${lat},${lon});
  node["leisure"="spa"](around:${radius},${lat},${lon});
  node["amenity"="spa"](around:${radius},${lat},${lon});
  node["shop"="massage"](around:${radius},${lat},${lon});
  node["shop"="spa"](around:${radius},${lat},${lon});
  node["leisure"="swimming_pool"]["access"!="private"](around:${radius},${lat},${lon});
  node["leisure"="sauna"](around:${radius},${lat},${lon});
  node["shop"="beauty"](around:${radius},${lat},${lon});
  node["shop"="wellness"](around:${radius},${lat},${lon});
  node["sport"="yoga"](around:${radius},${lat},${lon});
  node["sport"="pilates"](around:${radius},${lat},${lon});
  node["leisure"="sports_centre"](around:${radius},${lat},${lon});
  way["leisure"="fitness_centre"](around:${radius},${lat},${lon});
  way["leisure"="spa"](around:${radius},${lat},${lon});
  way["sport"="yoga"](around:${radius},${lat},${lon});
  way["leisure"="swimming_pool"]["access"!="private"](around:${radius},${lat},${lon});
  way["leisure"="sports_centre"](around:${radius},${lat},${lon});
);
out center;`;

  const data = await fetchFromOverpass(q);
  return mapOverpassElements(data.elements, lat, lon, inferWellbeingType, 'Wellbeing Facility');
}
