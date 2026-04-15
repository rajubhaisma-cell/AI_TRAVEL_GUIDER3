import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { AccommodationOption, RoomOption, TravelerType } from '../../interfaces/accommodation';

// ═══════════════════════════════════════════════════════════════
// 🏨 HOTEL NAME TEMPLATES — mirrors Python exactly
// ═══════════════════════════════════════════════════════════════

const BRAND_PATTERNS: string[] = [
  '{area} Grand Hotel',
  'The {area} Palace',
  '{area} Heritage Inn',
  'Hotel {area} Residency',
  'The {area} Retreat',
  '{area} Boutique Suites',
  'Royal {area} Lodge',
  'Majestic {area} Stay',
  '{area} Comfort Inn',
  'Golden {area} Villa',
  'The {area} Haven',
  '{area} Elite Suites',
  'Imperial {area} Hotel',
  'Serene {area} Homestay',
  'Paradise {area} Resort',
  '{area} Classic Chambers',
  'Lotus {area} Retreat',
  'Bliss {area} Manor',
  'Prime {area} Enclave',
  'Tranquil {area} Cottage',
];

// ═══════════════════════════════════════════════════════════════
// 🏷️ TIER POOLS — mirrors Python PROPERTY_TYPES + AMENITIES_POOL
// ═══════════════════════════════════════════════════════════════

type Tier = 'budget' | 'mid' | 'premium';

const PROPERTY_TYPES: Record<Tier, string[]> = {
  budget:  ['hostel', 'guesthouse', 'guesthouse', 'guesthouse'],
  mid:     ['hotel', 'hotel', 'guesthouse', 'hotel'],
  premium: ['hotel', 'hotel', 'hotel', 'resort'],
};

const AMENITIES_POOL: Record<Tier, string[][]> = {
  budget: [
    ['WiFi', 'AC'],
    ['WiFi'],
    ['WiFi', 'Parking'],
    ['WiFi', 'AC', 'Parking'],
  ],
  mid: [
    ['WiFi', 'AC', 'Restaurant'],
    ['WiFi', 'AC', 'Parking'],
    ['WiFi', 'AC', 'Restaurant', 'Parking'],
  ],
  premium: [
    ['WiFi', 'AC', 'Restaurant', 'Pool'],
    ['WiFi', 'AC', 'Restaurant', 'Pool', 'Parking'],
    ['WiFi', 'AC', 'Restaurant', 'Spa', 'Pool'],
  ],
};

const ADDRESS_TEMPLATES: string[] = [
  'Main Road, {area}',
  'Near {area} Market, {area}',
  'Temple Street, {area}',
  'Beach Road, {area}',
  'Old Town, {area}',
  'Station Road, {area}',
  'MG Road, {area}',
];

// ═══════════════════════════════════════════════════════════════
// 🎲 SEEDED RNG — mirrors Python random.Random(seed)
// Same area+day always produces the same hotels (deterministic)
// ═══════════════════════════════════════════════════════════════

function seedFromString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(31, h) + s.charCodeAt(i) | 0;
  }
  return h >>> 0;
}

function makePrng(seed: number) {
  let s = seed;
  return {
    next(): number {
      s |= 0; s = s + 0x6d2b79f5 | 0;
      let t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    },
    uniform(lo: number, hi: number): number {
      return lo + this.next() * (hi - lo);
    },
    choice<T>(arr: T[]): T {
      return arr[Math.floor(this.next() * arr.length)];
    },
    shuffle<T>(arr: T[]): T[] {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(this.next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
  };
}

// ═══════════════════════════════════════════════════════════════
// 💰 TIER FROM PRICE — mirrors Python get_tier()
// ═══════════════════════════════════════════════════════════════

function getTier(basePrice: number): Tier {
  if (basePrice <= 1500) return 'budget';
  if (basePrice <= 4000) return 'mid';
  return 'premium';
}

// Budget category → base price for getRecommendations
const BUDGET_PRICE: Record<'low' | 'medium' | 'high', number> = {
  low:    1000,
  medium: 2500,
  high:   6000,
};

// ═══════════════════════════════════════════════════════════════
// 🏨 HOTEL TYPE
// ═══════════════════════════════════════════════════════════════

export interface DummyHotel {
  name:            string;
  type:            string;
  rating:          number;
  price_per_night: number;
  address:         string;
  area_zone:       string;
  amenities:       string[];
  phone:           string;
  website:         string;
  lat:             null;
  lon:             null;
  osm_id:          null;
  is_dummy:        true;
}

// ═══════════════════════════════════════════════════════════════
// 🏨 GENERATE HOTELS FOR A DAY — mirrors Python generate_hotels_for_day()
// ═══════════════════════════════════════════════════════════════

function generateHotelsForDay(areaZone: string, basePrice: number, dayNum: number, count = 10): DummyHotel[] {
  const tier      = getTier(basePrice);
  const area      = areaZone.trim();
  const rng       = makePrng(seedFromString(`${areaZone}-${dayNum}`));
  const patterns  = rng.shuffle(BRAND_PATTERNS);
  const usedNames = new Set<string>();
  const hotels: DummyHotel[] = [];

  for (let i = 0; i < count; i++) {
    const pattern = patterns[i % patterns.length];
    let name      = pattern.replace('{area}', area);

    if (usedNames.has(name)) name = `${name} ${i + 1}`;
    usedNames.add(name);

    const variation = rng.uniform(0.70, 1.30);
    const price     = Math.max(300, Math.round((basePrice * variation) / 50) * 50);
    const propType  = rng.choice(PROPERTY_TYPES[tier]);
    const amenities = rng.choice(AMENITIES_POOL[tier]);
    const rating    = Math.round(rng.uniform(3.2, 4.8) * 10) / 10;
    const address   = rng.choice(ADDRESS_TEMPLATES).replace(/{area}/g, area);

    hotels.push({
      name,
      type:            propType,
      rating,
      price_per_night: price,
      address,
      area_zone:       area,
      amenities,
      phone:           '',
      website:         '',
      lat:             null,
      lon:             null,
      osm_id:          null,
      is_dummy:        true,
    });
  }

  hotels.sort((a, b) => a.price_per_night - b.price_per_night);
  return hotels;
}

// ═══════════════════════════════════════════════════════════════
// 🗺️ PROCESS ITINERARY — mirrors Python get_hotels_for_itinerary()
// ═══════════════════════════════════════════════════════════════

function getHotelsForItinerary(days: any[]): any[] {
  return days.map(day => {
    const dayNum     = day.day ?? 1;
    const checkpoint = day.day_checkpoint ?? {};
    const cost       = day.cost_breakdown ?? {};
    const areaZone   = checkpoint.area_zone ?? checkpoint.name ?? 'India';
    const basePrice  = parseFloat(cost.accommodation ?? 1500) || 1500;
    return { ...day, hotels: generateHotelsForDay(areaZone, basePrice, dayNum, 10) };
  });
}

// ═══════════════════════════════════════════════════════════════
// 🏨 AccommodationService
// ═══════════════════════════════════════════════════════════════

@Injectable({ providedIn: 'root' })
export class AccommodationService {

  // ─── Drop-in replacement for old HTTP call — returns Observable ────────────
   

  private generateRooms(
  basePrice: number,
  hotelName: string,
  amenities: string[],
  travelerType?: TravelerType
): RoomOption[] {
  return [
    {
      id:              `${hotelName}-std`,
      type:            'Standard Room',
      bed_type:        'Double Bed',
      size_sqft:       250,
      capacity:        2,
      price_per_night: basePrice,
      amenities,
      suitable_for:    ['solo', 'couple'],
      available:       true
    },
    {
      id:              `${hotelName}-fam`,
      type:            'Family Room',
      bed_type:        'King + Single Beds',
      size_sqft:       400,
      capacity:        4,
      price_per_night: Math.round(basePrice * 1.5),
      amenities,
      suitable_for:    ['family', 'group'],
      available:       true
    },
    {
      id:              `${hotelName}-grp`,
      type:            'Group Suite',
      bed_type:        'Multiple Beds',
      size_sqft:       600,
      capacity:        6,
      price_per_night: Math.round(basePrice * 2),
      amenities,
      suitable_for:    ['group', 'family'],
      available:       true
    }
  ];
}
  getRecommendations(
  city:           string,
  checkIn:        string,
  checkOut:       string,
  budgetCategory: 'low' | 'medium' | 'high',
  travelerType?:  TravelerType
): Observable<AccommodationOption[]> {
  const basePrice = BUDGET_PRICE[budgetCategory];
  const hotels = generateHotelsForDay(city, basePrice, 1, 10);

  const mapped: AccommodationOption[] = hotels.map(h => ({
    name:                    h.name,
    type:                    h.type as AccommodationOption['type'],
    price_per_night:         h.price_per_night,
    rating:                  h.rating,
    location:                h.address,          // map address → location
    distance_from_center_km: 0,                  // dummy default
    amenities:               h.amenities,
    contact:                 h.phone || '',
    rooms:                   this.generateRooms(h.price_per_night, h.name, h.amenities, travelerType)
  }));

  return of(mapped);
}
  getHotelsByItinerary(days: any[]): Observable<any[]> {
    return of(getHotelsForItinerary(days));
  }


}