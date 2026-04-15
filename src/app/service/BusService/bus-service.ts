import { Injectable } from '@angular/core';
import { BusSeat, BusSeatLayout, TransportOption } from '../../interfaces/travel';

// ═══════════════════════════════════════════════════════════════
// 💰 PRICING — per-km rates and tier multipliers
// ═══════════════════════════════════════════════════════════════

type BusLayout = '1x1' | '2x1' | '2x2';
type BusTier   = 'budget' | 'standard' | 'premium';
type SeatType  = 'Sleeper' | 'Seater' | 'Semi-Sleeper';

// Key mirrors Python: "{class} {layout}" e.g. "AC Sleeper 2x1"
const CLASS_RATE: Record<string, number> = {
  'AC Sleeper 2x1':    1.90,
  'AC Sleeper 1x1':    2.80,
  'AC Seater 2x2':     1.30,
  'Non-AC Seater 2x2': 0.80,
};

const TIER_RANGE: Record<BusTier, [number, number]> = {
  budget:   [0.85, 1.00],
  standard: [1.00, 1.15],
  premium:  [1.15, 1.35],
};

// ═══════════════════════════════════════════════════════════════
// 🚌 BUS POOL — mirrors Python BUS_POOL exactly
// ═══════════════════════════════════════════════════════════════

interface BusPoolEntry {
  operator:  string;
  cls:       string;
  layout:    BusLayout;
  seatType:  SeatType;
  hasUpper:  boolean;
  total:     number;
  tier:      BusTier;
}

const BUS_POOL: BusPoolEntry[] = [
  { operator: 'KPN Travels',          cls: 'AC Sleeper',    layout: '2x1', seatType: 'Sleeper', hasUpper: true,  total: 36, tier: 'standard' },
  { operator: 'Orange Tours',         cls: 'AC Sleeper',    layout: '2x1', seatType: 'Sleeper', hasUpper: true,  total: 38, tier: 'premium'  },
  { operator: 'GreenLine Travels',    cls: 'AC Sleeper',    layout: '1x1', seatType: 'Sleeper', hasUpper: false, total: 20, tier: 'premium'  },
  { operator: 'VRL Travels',          cls: 'AC Sleeper',    layout: '2x1', seatType: 'Sleeper', hasUpper: true,  total: 36, tier: 'standard' },
  { operator: 'National Travels',     cls: 'AC Sleeper',    layout: '2x1', seatType: 'Sleeper', hasUpper: true,  total: 34, tier: 'standard' },
  { operator: 'YBM Travels',          cls: 'AC Sleeper',    layout: '2x1', seatType: 'Sleeper', hasUpper: true,  total: 36, tier: 'standard' },
  { operator: 'InterCity Express',    cls: 'AC Sleeper',    layout: '2x1', seatType: 'Sleeper', hasUpper: true,  total: 40, tier: 'premium'  },
  { operator: 'SRS Travels',          cls: 'AC Seater',     layout: '2x2', seatType: 'Seater',  hasUpper: false, total: 44, tier: 'budget'   },
  { operator: 'Parveen Travels',      cls: 'AC Seater',     layout: '2x2', seatType: 'Seater',  hasUpper: false, total: 46, tier: 'budget'   },
  { operator: 'SBM Transport',        cls: 'AC Seater',     layout: '2x2', seatType: 'Seater',  hasUpper: false, total: 48, tier: 'budget'   },
  { operator: 'TNSTC',               cls: 'Non-AC Seater', layout: '2x2', seatType: 'Seater',  hasUpper: false, total: 52, tier: 'budget'   },
  { operator: 'Kallada Travels',      cls: 'AC Sleeper',    layout: '2x1', seatType: 'Sleeper', hasUpper: true,  total: 36, tier: 'premium'  },
  { operator: 'Raj National Express', cls: 'AC Seater',     layout: '2x2', seatType: 'Seater',  hasUpper: false, total: 44, tier: 'standard' },
  { operator: 'Patel Travels',        cls: 'AC Sleeper',    layout: '2x1', seatType: 'Sleeper', hasUpper: true,  total: 36, tier: 'standard' },
  { operator: 'SETC',                cls: 'AC Seater',     layout: '2x2', seatType: 'Seater',  hasUpper: false, total: 48, tier: 'budget'   },
];

const DEPARTURE_SLOTS: string[] = [
  '06:00', '07:30', '09:00', '10:30', '12:00',
  '14:00', '16:00', '17:30', '19:00', '19:30',
  '20:00', '20:30', '21:00', '21:30', '22:00',
  '22:30', '23:00', '23:30',
];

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

// ═══════════════════════════════════════════════════════════════
// 💰 PRICING — mirrors Python _calc_price() exactly
// ═══════════════════════════════════════════════════════════════

function calcPrice(distanceKm: number, cls: string, layout: BusLayout, tier: BusTier): number {
  const key        = `${cls} ${layout}`;
  const baseRate   = CLASS_RATE[key] ?? 1.30;
  const [lo, hi]   = TIER_RANGE[tier];
  const multiplier = randomBetween(lo, hi);
  const raw        = distanceKm * baseRate * multiplier;
  return Math.max(150, Math.round(raw / 50) * 50);  // round to ₹50, min ₹150
}

// ═══════════════════════════════════════════════════════════════
// ⏱️ DURATION — mirrors Python _duration_from_distance() exactly
// avg 55 km/h + 1h buffer + random variance
// ═══════════════════════════════════════════════════════════════

function calcDuration(distanceKm: number): number {
  const raw = distanceKm / 55 + 1.0 + randomBetween(-0.3, 0.5);
  return Math.round(raw * 10) / 10;
}

// ═══════════════════════════════════════════════════════════════
// 🪑 SEAT LAYOUT — mirrors Python build_bus_layout() exactly
// Lower deck: L1..Ln, Upper deck (if any): U1..Un
// ═══════════════════════════════════════════════════════════════

function buildBusLayout(
  total:    number,
  layout:   BusLayout,
  seatType: SeatType,
  hasUpper: boolean
): BusSeatLayout {
  const seats: BusSeat[] = [];
  const half = hasUpper ? Math.floor(total / 2) : total;

  for (let i = 1; i <= half; i++) {
    seats.push({
      seatNumber:  `L${i}`,
      deck:        'Lower',
      type:        seatType,
      isAvailable: Math.random() > 0.3,
    });
  }

  if (hasUpper) {
    for (let i = 1; i <= half; i++) {
      seats.push({
        seatNumber:  `U${i}`,
        deck:        'Upper',
        type:        seatType,
        isAvailable: Math.random() > 0.3,
      });
    }
  }

  return {
    totalSeats:     total,
    availableSeats: seats.filter(s => s.isAvailable).length,
    layout,
    hasUpperDeck:   hasUpper,
    seats,
  };
}

// ═══════════════════════════════════════════════════════════════
// 📏 DISTANCE — calls Flask backend, falls back to 200 km
// ═══════════════════════════════════════════════════════════════

async function fetchDistanceKm(fromCity: string, toCity: string): Promise<number> {
  try {
    const url = `http://localhost:5000/api/distance?from=${encodeURIComponent(fromCity)}&to=${encodeURIComponent(toCity)}`;
    const res  = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) throw new Error('non-ok');
    const data = await res.json();
    return typeof data.distance_km === 'number' ? data.distance_km : 200;
  } catch {
    return 200;  // same fallback as Python
  }
}

// ═══════════════════════════════════════════════════════════════
// 🚌 BUS GENERATION — mirrors Python get_buses() exactly
// ═══════════════════════════════════════════════════════════════

function generateBuses(
  distanceKm: number,
  count:      number
): TransportOption[] {
  const pool  = sampleArray(BUS_POOL, Math.min(count, BUS_POOL.length));
  const slots = sampleArray(DEPARTURE_SLOTS, Math.min(count, DEPARTURE_SLOTS.length));

  const buses: TransportOption[] = pool.map((bus, i) => {
    const departure = slots[i];
    const duration  = calcDuration(distanceKm);
    const price     = calcPrice(distanceKm, bus.cls, bus.layout, bus.tier);

    return {
      type:           'bus',
      operator:       bus.operator,
      class:          bus.cls,
      departure_time: departure,
      arrival_time:   calcArrivalTime(departure, duration),
      duration_hours: duration,
      price,
      availability:   randAvail(),
      booking_link:   'https://www.redbus.in',
      busSeatLayout:  buildBusLayout(bus.total, bus.layout, bus.seatType, bus.hasUpper),
    };
  });

  buses.sort((a, b) => a.departure_time.localeCompare(b.departure_time));
  return buses;
}

// ═══════════════════════════════════════════════════════════════
// 🚌 BusService — injectable Angular service
// ═══════════════════════════════════════════════════════════════

@Injectable({ providedIn: 'root' })
export class BusService {

  /**
   * Generate buses for a given route.
   * Mirrors Python get_buses() — picks from BUS_POOL, prices by distance.
   *
   * @param fromCity  Origin city name (e.g. "Coimbatore")
   * @param toCity    Destination city name (e.g. "Chennai")
   * @param count     Max buses to generate (default 10)
   */
  async getBuses(fromCity: string, toCity: string, count = 10): Promise<TransportOption[]> {
    const distanceKm = await fetchDistanceKm(fromCity, toCity);
    const buses      = generateBuses(distanceKm, count);
    console.log(`[BusService] ${fromCity} → ${toCity} | ${distanceKm} km | ${buses.length} buses`);
    return buses;
  }

  /**
   * Filter by class after generation.
   * e.g. getByClass('Coimbatore', 'Chennai', 'AC Sleeper')
   */
  async getByClass(fromCity: string, toCity: string, cls: string, count = 10): Promise<TransportOption[]> {
    const all = await this.getBuses(fromCity, toCity, count);
    return all.filter(b => b.class === cls);
  }

  /** Seat layout builder — call on seat-selection screen for a fresh layout. */
  buildSeatLayout(total: number, layout: BusLayout, seatType: SeatType, hasUpper: boolean): BusSeatLayout {
    return buildBusLayout(total, layout, seatType, hasUpper);
  }
}