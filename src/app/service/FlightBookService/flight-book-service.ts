import { Injectable } from '@angular/core';
import { FlightSeat, FlightSeatLayout, TransportOption } from '../../interfaces/travel';

// ═══════════════════════════════════════════════════════════════
// ✈️ AIRLINE POOL — mirrors Python BOOKING_LINKS + flight data
// ═══════════════════════════════════════════════════════════════

type CabinClass = 'Economy' | 'Business' | 'First';

interface FlightPoolEntry {
  operator:     string;
  bookingLink:  string;
  cabinClass:   CabinClass;
  baggage:      string;
  rows:         number;
  tier:         'budget' | 'standard' | 'premium';
}

const FLIGHT_POOL: FlightPoolEntry[] = [
  { operator: 'IndiGo',            bookingLink: 'https://www.goindigo.in',          cabinClass: 'Economy',  baggage: '15 kg',  rows: 30, tier: 'budget'   },
  { operator: 'IndiGo',            bookingLink: 'https://www.goindigo.in',          cabinClass: 'Economy',  baggage: '15 kg',  rows: 28, tier: 'budget'   },
  { operator: 'Air India',         bookingLink: 'https://www.airindia.in',          cabinClass: 'Economy',  baggage: '25 kg',  rows: 32, tier: 'standard' },
  { operator: 'Air India',         bookingLink: 'https://www.airindia.in',          cabinClass: 'Business', baggage: '35 kg',  rows: 6,  tier: 'premium'  },
  { operator: 'Air India Express', bookingLink: 'https://www.airindiaexpress.in',   cabinClass: 'Economy',  baggage: '20 kg',  rows: 26, tier: 'budget'   },
  { operator: 'SpiceJet',          bookingLink: 'https://www.spicejet.com',         cabinClass: 'Economy',  baggage: '15 kg',  rows: 29, tier: 'budget'   },
  { operator: 'SpiceJet',          bookingLink: 'https://www.spicejet.com',         cabinClass: 'Economy',  baggage: '20 kg',  rows: 27, tier: 'standard' },
  { operator: 'Akasa Air',         bookingLink: 'https://www.akasaair.com',         cabinClass: 'Economy',  baggage: '15 kg',  rows: 30, tier: 'budget'   },
  { operator: 'Akasa Air',         bookingLink: 'https://www.akasaair.com',         cabinClass: 'Economy',  baggage: '20 kg',  rows: 28, tier: 'standard' },
  { operator: 'Air India',         bookingLink: 'https://www.airindia.in',          cabinClass: 'First',    baggage: '40 kg',  rows: 4,  tier: 'premium'  },
  { operator: 'IndiGo',            bookingLink: 'https://www.goindigo.in',          cabinClass: 'Economy',  baggage: '20 kg',  rows: 32, tier: 'standard' },
  { operator: 'Air India Express', bookingLink: 'https://www.airindiaexpress.in',   cabinClass: 'Economy',  baggage: '25 kg',  rows: 24, tier: 'standard' },
  { operator: 'SpiceJet',          bookingLink: 'https://www.spicejet.com',         cabinClass: 'Business', baggage: '35 kg',  rows: 5,  tier: 'premium'  },
  { operator: 'Akasa Air',         bookingLink: 'https://www.akasaair.com',         cabinClass: 'Economy',  baggage: '25 kg',  rows: 26, tier: 'standard' },
  { operator: 'Air India',         bookingLink: 'https://www.airindia.in',          cabinClass: 'Business', baggage: '40 kg',  rows: 8,  tier: 'premium'  },
];

// Realistic flight departure slots
const DEPARTURE_SLOTS: string[] = [
  '05:00', '06:00', '06:30', '07:00', '08:00', '08:30',
  '09:00', '10:00', '11:00', '12:00', '13:00', '14:00',
  '15:00', '16:00', '17:00', '18:00', '19:00', '20:00',
];

// Flight number prefixes by airline
const FLIGHT_PREFIX: Record<string, string> = {
  'IndiGo':            '6E',
  'Air India':         'AI',
  'Air India Express': 'IX',
  'SpiceJet':          'SG',
  'Vistara':           'UK',
  'Akasa Air':         'QP',
};

// ═══════════════════════════════════════════════════════════════
// 💰 PRICING — distance-based, mirrors Python price field logic
// Economy ~₹3–6/km, Business ~₹8–14/km, First ~₹15–22/km
// ═══════════════════════════════════════════════════════════════

type FlightTier = 'budget' | 'standard' | 'premium';

const CABIN_RATE: Record<CabinClass, number> = {
  Economy:  4.5,
  Business: 11.0,
  First:    18.0,
};

const TIER_RANGE: Record<FlightTier, [number, number]> = {
  budget:   [0.75, 0.95],
  standard: [0.95, 1.15],
  premium:  [1.15, 1.40],
};

// ═══════════════════════════════════════════════════════════════
// 🛠️ UTILS
// ═══════════════════════════════════════════════════════════════

function randomBetween(lo: number, hi: number): number {
  return lo + Math.random() * (hi - lo);
}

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

/** "HH:MM" + duration hours → "HH:MM" */
function calcArrivalTime(departure: string, durationHours: number): string {
  const [h, m]    = departure.split(':').map(Number);
  const totalMins = h * 60 + m + Math.round(durationHours * 60);
  const arrH      = Math.floor(totalMins / 60) % 24;
  const arrM      = totalMins % 60;
  return `${String(arrH).padStart(2, '0')}:${String(arrM).padStart(2, '0')}`;
}

function randomFlightNumber(operator: string): string {
  const prefix = FLIGHT_PREFIX[operator] ?? 'XX';
  const num    = Math.floor(Math.random() * 9000) + 1000;
  return `${prefix}-${num}`;
}

// ═══════════════════════════════════════════════════════════════
// 💰 PRICING
// ═══════════════════════════════════════════════════════════════

function calcPrice(distanceKm: number, cabin: CabinClass, tier: FlightTier): number {
  const baseRate   = CABIN_RATE[cabin];
  const [lo, hi]   = TIER_RANGE[tier];
  const multiplier = randomBetween(lo, hi);
  const raw        = distanceKm * baseRate * multiplier;
  // Round to nearest ₹100, minimum by cabin
  const minimums: Record<CabinClass, number> = { Economy: 1500, Business: 6000, First: 12000 };
  return Math.max(minimums[cabin], Math.round(raw / 100) * 100);
}

// ═══════════════════════════════════════════════════════════════
// ⏱️ DURATION — flight speed ~700 km/h + 30–45 min ground time
// ═══════════════════════════════════════════════════════════════

function calcDuration(distanceKm: number): number {
  const flightTime  = distanceKm / 700;
  const groundTime  = randomBetween(0.5, 0.75);   // taxi + boarding
  return Math.round((flightTime + groundTime) * 100) / 100;
}

// ═══════════════════════════════════════════════════════════════
// 🪑 SEAT LAYOUT — mirrors Python build_flight_layout() exactly
// Economy:  cols A B C D E F  (Window: A,F  Aisle: C,D  Middle: B,E)
// Business/First: cols A B D E (Window: A,E  Aisle: B,D)
// ═══════════════════════════════════════════════════════════════

function buildFlightLayout(rows: number, cabin: CabinClass, baggage: string): FlightSeatLayout {
  const cols = cabin === 'Economy'
    ? ['A', 'B', 'C', 'D', 'E', 'F']
    : ['A', 'B', 'D', 'E'];

  const seats: FlightSeat[] = [];

  for (let r = 1; r <= rows; r++) {
    for (const col of cols) {
      let position: FlightSeat['position'];

      if (cabin === 'Economy') {
        if (col === 'A' || col === 'F')       position = 'Window';
        else if (col === 'C' || col === 'D')  position = 'Aisle';
        else                                   position = 'Middle';
      } else {
        // Business / First — 4 cols A B D E
        if (col === 'A' || col === 'E')       position = 'Window';
        else                                   position = 'Aisle';
      }

      seats.push({
        seatNumber:  `${r}${col}`,
        position,
        isAvailable: Math.random() > 0.4,   // same threshold as Python
      });
    }
  }

  return {
    totalSeats:       seats.length,
    availableSeats:   seats.filter(s => s.isAvailable).length,
    cabinClass:       cabin,
    baggageAllowance: baggage,
    seats,
  };
}

// ═══════════════════════════════════════════════════════════════
// 📏 DISTANCE — calls Flask backend, falls back to 500 km
// ═══════════════════════════════════════════════════════════════

async function fetchDistanceKm(fromCity: string, toCity: string): Promise<number> {
  try {
    const url = `http://localhost:5000/api/distance?from=${encodeURIComponent(fromCity)}&to=${encodeURIComponent(toCity)}`;
    const res  = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) throw new Error('non-ok');
    const data = await res.json();
    return typeof data.distance_km === 'number' ? data.distance_km : 500;
  } catch {
    return 500;
  }
}

// ═══════════════════════════════════════════════════════════════
// ✈️ FLIGHT GENERATION
// ═══════════════════════════════════════════════════════════════

function generateFlights(
  fromCity:   string,
  toCity:     string,
  distanceKm: number,
  count:      number
): TransportOption[] {
  const pool  = sampleArray(FLIGHT_POOL, Math.min(count, FLIGHT_POOL.length));
  const slots = sampleArray(DEPARTURE_SLOTS, Math.min(count, DEPARTURE_SLOTS.length));

  const flights: TransportOption[] = pool.map((flight, i) => {
    const departure = slots[i];
    const duration  = calcDuration(distanceKm);
    const price     = calcPrice(distanceKm, flight.cabinClass, flight.tier);

    return {
      type:            'flight',
      operator:        flight.operator,
      flight_number:   randomFlightNumber(flight.operator),
      class:           flight.cabinClass,
      departure_time:  departure,
      arrival_time:    calcArrivalTime(departure, duration),
      duration_hours:  duration,
      price,
      availability:    randAvail(),
      booking_link:    flight.bookingLink,
      flightSeatLayout: buildFlightLayout(flight.rows, flight.cabinClass, flight.baggage),
    };
  });

  // Sort by departure time
  flights.sort((a, b) => a.departure_time.localeCompare(b.departure_time));
  return flights;
}

// ═══════════════════════════════════════════════════════════════
// ✈️ FlightService — injectable Angular service
// ═══════════════════════════════════════════════════════════════

@Injectable({ providedIn: 'root' })
export class FlightBookService {

  /**
   * Generate flights for a given route.
   * Mirrors Python get_flights() — picks from FLIGHT_POOL, prices by distance.
   *
   * @param fromCity  Origin city (e.g. "Coimbatore")
   * @param toCity    Destination city (e.g. "Mumbai")
   * @param count     Max flights to generate (default 10)
   */
  async getFlights(fromCity: string, toCity: string, count = 10): Promise<TransportOption[]> {
    const distanceKm = await fetchDistanceKm(fromCity, toCity);
    const flights    = generateFlights(fromCity, toCity, distanceKm, count);
    console.log(`[FlightService] ${fromCity} → ${toCity} | ${distanceKm} km | ${flights.length} flights`);
    return flights;
  }

  /**
   * Filter by cabin class after generation.
   * e.g. getByCabin('Coimbatore', 'Mumbai', 'Business')
   */
  async getByCabin(fromCity: string, toCity: string, cabin: CabinClass, count = 10): Promise<TransportOption[]> {
    const all = await this.getFlights(fromCity, toCity, count);
    return all.filter(f => f.class === cabin);
  }

  /** Seat layout builder — call on seat-selection screen for a fresh layout. */
  buildSeatLayout(rows: number, cabin: CabinClass, baggage: string): FlightSeatLayout {
    return buildFlightLayout(rows, cabin, baggage);
  }
}