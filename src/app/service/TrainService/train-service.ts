import { Injectable } from '@angular/core';
import { TrainSeat, TrainSeatLayout, TransportOption } from '../../interfaces/travel';

// ═══════════════════════════════════════════════════════════════
// 🏙️ CITY → STATION CODE MAP
// ═══════════════════════════════════════════════════════════════

const CITY_TO_CODE: Record<string, string> = {
  // Tamil Nadu
  Chennai:            'MAS',
  Coimbatore:         'CBE',
  Madurai:            'MDU',
  Trichy:             'TPJ',
  Tiruchirappalli:    'TPJ',
  Salem:              'SA',
  Tirunelveli:        'TEN',
  Erode:              'ED',
  Vellore:            'KPD',
  Tiruppur:           'TUP',
  Dindigul:           'DG',
  Thanjavur:          'TJ',
  Nagercoil:          'NCJ',
  Kumbakonam:         'KMU',
  Villupuram:         'VM',
  Chengalpattu:       'CGL',
  Tambaram:           'TBM',
  Kanyakumari:        'CAPE',
  Ooty:               'UAM',
  // Maharashtra
  Mumbai:             'CSTM',
  Pune:               'PUNE',
  Nagpur:             'NGP',
  Aurangabad:         'AWB',
  Nashik:             'NK',
  Solapur:            'SUR',
  // Delhi / NCR
  Delhi:              'NDLS',
  'New Delhi':        'NDLS',
  Gurgaon:            'GGN',
  // Karnataka
  Bangalore:          'SBC',
  Bengaluru:          'SBC',
  Mysore:             'MYS',
  Hubli:              'UBL',
  Mangalore:          'MAQ',
  // Telangana / Andhra
  Hyderabad:          'HYB',
  Secunderabad:       'SC',
  Visakhapatnam:      'VSKP',
  Vijayawada:         'BZA',
  Tirupati:           'TPTY',
  Guntur:             'GNT',
  // Kerala
  Kochi:              'ERS',
  Ernakulam:          'ERS',
  Thiruvananthapuram: 'TVC',
  Trivandrum:         'TVC',
  Thrissur:           'TCR',
  Kozhikode:          'CLT',
  Kollam:             'QLN',
  // Rajasthan
  Jaipur:             'JP',
  Jodhpur:            'JU',
  Udaipur:            'UDZ',
  Ajmer:              'AII',
  Kota:               'KOTA',
  // Uttar Pradesh
  Lucknow:            'LKO',
  Varanasi:           'BSB',
  Agra:               'AGC',
  Allahabad:          'ALD',
  Prayagraj:          'ALD',
  Kanpur:             'CNB',
  Mathura:            'MTJ',
  // West Bengal
  Kolkata:            'KOAA',
  Howrah:             'HWH',
  // Gujarat
  Ahmedabad:          'ADI',
  Surat:              'ST',
  Vadodara:           'BRC',
  Rajkot:             'RJT',
  // Punjab / Haryana
  Amritsar:           'ASR',
  Ludhiana:           'LDH',
  Chandigarh:         'CDG',
  Ambala:             'UMB',
  // Madhya Pradesh
  Bhopal:             'BPL',
  Indore:             'INDB',
  Gwalior:            'GWL',
  Jabalpur:           'JBP',
  // Bihar / Jharkhand
  Patna:              'PNBE',
  Gaya:               'GAYA',
  Ranchi:             'RNC',
  // Odisha
  Bhubaneswar:        'BBS',
  Puri:               'PURI',
  // Assam
  Guwahati:           'GHY',
  // Goa
  Goa:                'MAO',
  Panaji:             'MAO',
  // Uttarakhand
  Dehradun:           'DDN',
  Haridwar:           'HW',
};

const CODE_TO_NAME: Record<string, string> = Object.fromEntries(
  Object.entries(CITY_TO_CODE).map(([city, code]) => [code, city])
);

// ═══════════════════════════════════════════════════════════════
// 💰 PRICING — per-km rates by class and tier multipliers
// ═══════════════════════════════════════════════════════════════

type TrainClass = 'SL' | '3A' | '2A' | '1A' | 'CC' | '2S';
type TrainTier  = 'express' | 'superfast' | 'rajdhani' | 'shatabdi';

const CLASS_RATE: Record<TrainClass, number> = {
  SL:  0.38,
  '3A': 0.98,
  '2A': 1.42,
  '1A': 2.30,
  CC:  0.72,
  '2S': 0.25,
};

const TIER_RANGE: Record<TrainTier, [number, number]> = {
  express:   [1.00, 1.10],
  superfast: [1.10, 1.25],
  rajdhani:  [1.40, 1.60],
  shatabdi:  [1.20, 1.35],
};

const TIER_SPEED: Record<TrainTier, number> = {
  rajdhani:  110,
  shatabdi:  100,
  superfast:  80,
  express:    65,
};

// ═══════════════════════════════════════════════════════════════
// 🚆 TRAIN POOL — mirrors Python TRAIN_POOL exactly
// ═══════════════════════════════════════════════════════════════

interface TrainPoolEntry {
  name:    string;
  number:  string;
  classes: TrainClass[];
  tier:    TrainTier;
}

const TRAIN_POOL: TrainPoolEntry[] = [
  { name: 'Tamil Nadu Express',     number: '12621', classes: ['SL', '3A', '2A'],      tier: 'superfast' },
  { name: 'Rajdhani Express',       number: '12951', classes: ['3A', '2A', '1A'],      tier: 'rajdhani'  },
  { name: 'Shatabdi Express',       number: '12007', classes: ['CC', '2A'],            tier: 'shatabdi'  },
  { name: 'Duronto Express',        number: '12213', classes: ['SL', '3A', '2A'],      tier: 'superfast' },
  { name: 'Garib Rath Express',     number: '12215', classes: ['3A'],                  tier: 'express'   },
  { name: 'Sampark Kranti Express', number: '12447', classes: ['SL', '3A', '2A'],      tier: 'superfast' },
  { name: 'Jan Shatabdi Express',   number: '12051', classes: ['CC', '2S'],            tier: 'express'   },
  { name: 'Humsafar Express',       number: '12595', classes: ['3A'],                  tier: 'superfast' },
  { name: 'Antyodaya Express',      number: '22887', classes: ['2S'],                  tier: 'express'   },
  { name: 'Intercity Express',      number: '12071', classes: ['CC', '2S'],            tier: 'express'   },
  { name: 'Superfast Express',      number: '12163', classes: ['SL', '3A', '2A'],      tier: 'superfast' },
  { name: 'Mail Express',           number: '16101', classes: ['SL', '3A', '2A'],      tier: 'express'   },
  { name: 'Island Express',         number: '16526', classes: ['SL', '3A', '2A'],      tier: 'express'   },
  { name: 'Nagercoil Express',      number: '16340', classes: ['SL', '3A', '2A'],      tier: 'express'   },
  { name: 'Pandian Express',        number: '12637', classes: ['SL', '3A', '2A'],      tier: 'superfast' },
];

const DEPARTURE_SLOTS: string[] = [
  '05:30', '06:00', '06:45', '07:30', '09:00', '09:27',
  '10:00', '11:30', '13:10', '14:00', '15:30', '16:00',
  '17:45', '19:00', '19:30', '20:00', '21:00', '22:00',
];

// ═══════════════════════════════════════════════════════════════
// 🛠️ UTILS
// ═══════════════════════════════════════════════════════════════

function randomBetween(lo: number, hi: number): number {
  return lo + Math.random() * (hi - lo);
}

/** Shuffle an array and return up to `count` items (no duplicates). */
function sampleArray<T>(arr: T[], count: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

function randAvail(): 'available' | 'waitlist' | 'sold_out' {
  const r = Math.random();
  if (r < 0.6)  return 'available';
  if (r < 0.85) return 'waitlist';
  return 'sold_out';
}

/** "HH:MM" + duration hours → "HH:MM" (next-day safe) */
function calcArrivalTime(departure: string, durationHours: number): string {
  const [h, m] = departure.split(':').map(Number);
  const totalMins = h * 60 + m + Math.round(durationHours * 60);
  const arrH = Math.floor(totalMins / 60) % 24;
  const arrM = totalMins % 60;
  return `${String(arrH).padStart(2, '0')}:${String(arrM).padStart(2, '0')}`;
}

function normalizeCity(city: string): string {
  return city.trim().replace(/\b\w/g, c => c.toUpperCase());
}

function getStationCode(city: string): string | undefined {
  return CITY_TO_CODE[normalizeCity(city)];
}

// ═══════════════════════════════════════════════════════════════
// 💰 PRICING
// ═══════════════════════════════════════════════════════════════

function calcPrice(distanceKm: number, cls: TrainClass, tier: TrainTier): number {
  const baseRate   = CLASS_RATE[cls] ?? 0.38;
  const [lo, hi]   = TIER_RANGE[tier] ?? [1.0, 1.1];
  const multiplier = randomBetween(lo, hi);
  const raw        = distanceKm * baseRate * multiplier;
  return Math.max(95, Math.round(raw / 50) * 50);   // round to ₹50, min ₹95
}

// ═══════════════════════════════════════════════════════════════
// ⏱️ DURATION — distance + tier speed + random buffer
// ═══════════════════════════════════════════════════════════════

function calcDuration(distanceKm: number, tier: TrainTier): number {
  const avgSpeed = TIER_SPEED[tier] ?? 70;
  const raw      = distanceKm / avgSpeed + randomBetween(0.5, 1.5);
  return Math.round(raw * 100) / 100;
}

// ═══════════════════════════════════════════════════════════════
// 🪑 SEAT LAYOUT — mirrors Python build_train_layout exactly
// ═══════════════════════════════════════════════════════════════

function buildTrainLayout(cls: TrainClass): TrainSeatLayout {
  const isSleeperType = cls === 'SL' || cls === '3A';

  const berths: TrainSeat['berth'][] = isSleeperType
    ? ['Lower', 'Middle', 'Upper', 'Side Lower', 'Side Upper']
    : ['Lower', 'Upper'];

  const coaches    = cls === 'SL' ? ['S1', 'S2', 'S3', 'S4'] : ['B1', 'B2', 'B3'];
  const totalSeats = coaches.length * 8 * berths.length;
  const availCount = Math.floor(Math.random() * (totalSeats + 1));

  const seats: TrainSeat[] = [];
  let filled = 0;

  for (const coach of coaches) {
    for (let i = 1; i <= 8; i++) {
      for (const berth of berths) {
        const isAvail = filled < availCount;
        seats.push({ coach, berth, seatNumber: String(i), isAvailable: isAvail });
        if (isAvail) filled++;
      }
    }
  }

  return { totalSeats, availableSeats: availCount, coaches, seats };
}

// ═══════════════════════════════════════════════════════════════
// 📏 DISTANCE — OSRM via backend proxy OR straight-line fallback
// ═══════════════════════════════════════════════════════════════

/**
 * Calls your Flask backend for real road distance.
 * Falls back to 500 km if unavailable (same as Python fallback).
 */
async function fetchDistanceKm(fromCity: string, toCity: string): Promise<number> {
  try {
    const url = `http://localhost:5000/api/distance?from=${encodeURIComponent(fromCity)}&to=${encodeURIComponent(toCity)}`;
    const res  = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) throw new Error('non-ok');
    const data = await res.json();
    return typeof data.distance_km === 'number' ? data.distance_km : 500;
  } catch {
    return 500;   // same fallback as Python
  }
}

// ═══════════════════════════════════════════════════════════════
// 🚆 TRAIN GENERATION — mirrors Python _generate_trains()
// ═══════════════════════════════════════════════════════════════

function generateTrains(
  fromCity:    string,
  toCity:      string,
  fromCode:    string,
  toCode:      string,
  distanceKm:  number,
  count:       number = 10
): TransportOption[] {
  const fromName = CODE_TO_NAME[fromCode] ?? fromCity;
  const toName   = CODE_TO_NAME[toCode]   ?? toCity;

  const pool  = sampleArray(TRAIN_POOL, Math.min(count, TRAIN_POOL.length));
  const slots = sampleArray(DEPARTURE_SLOTS, Math.min(count, DEPARTURE_SLOTS.length));

  const results: TransportOption[] = [];

  pool.forEach((train, i) => {
    const departure = slots[i];
    const duration  = calcDuration(distanceKm, train.tier);
    const arrival   = calcArrivalTime(departure, duration);

    // One entry per class — same as Python
    for (const cls of train.classes) {
      const price = calcPrice(distanceKm, cls, train.tier);
      results.push({
        type:               'train',
        operator:           'Indian Railways',
        name:               train.name,
        train_number:       train.number,
        from_station:       fromName,
        to_station:         toName,
        from_station_code:  fromCode,
        to_station_code:    toCode,
        departure_time:     departure,
        arrival_time:       arrival,
        duration_hours:     duration,
        distance_km:        distanceKm,
        price,
        class:              cls,
        availability:       randAvail(),
        booking_link:       'https://www.irctc.co.in',
        trainSeatLayout:    buildTrainLayout(cls),
        liveStatus:         { currentStation: '', delay: 0, status: 'On Time' },
      });
    }
  });

  // Sort by departure time — same as Python
  results.sort((a, b) => a.departure_time!.localeCompare(b.departure_time!));
  return results;
}

// ═══════════════════════════════════════════════════════════════
// 🚆 TrainService — injectable Angular service
// ═══════════════════════════════════════════════════════════════

@Injectable({ providedIn: 'root' })
export class TrainService {

  /**
   * Generate trains for a given route.
   * Mirrors Python get_trains() — picks from TRAIN_POOL, prices by distance.
   *
   * @param fromCity  Origin city name (e.g. "Coimbatore")
   * @param toCity    Destination city name (e.g. "Chennai")
   * @param count     Max unique trains to generate (default 10)
   */
  async getTrains(fromCity: string, toCity: string, count = 10): Promise<TransportOption[]> {
    const fromCode = getStationCode(fromCity) ?? 'MAS';
    const toCode   = getStationCode(toCity)   ?? 'NDLS';

    const distanceKm = await fetchDistanceKm(fromCity, toCity);

    const trains = generateTrains(fromCity, toCity, fromCode, toCode, distanceKm, count);
    console.log(`[TrainService] ${fromCity} → ${toCity} | ${distanceKm} km | ${trains.length} entries`);
    return trains;
  }

  /**
   * Get trains for a specific class only.
   * Useful if your UI filters by class upfront.
   */
  async getTrainsByClass(
    fromCity: string,
    toCity:   string,
    cls:      TrainClass,
    count     = 10
  ): Promise<TransportOption[]> {
    const all = await this.getTrains(fromCity, toCity, count);
    return all.filter(t => t.class === cls);
  }

  /**
   * Seat layout builder — call this if you need a fresh layout
   * for an already-fetched train (e.g. on seat-selection screen).
   */
  buildSeatLayout(cls: TrainClass): TrainSeatLayout {
    return buildTrainLayout(cls);
  }

  /** Station code lookup — handy for display or API calls. */
  getStationCode(city: string): string | undefined {
    return getStationCode(city);
  }
}