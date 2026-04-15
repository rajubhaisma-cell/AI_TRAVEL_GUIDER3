import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { BookingDetails } from 'src/app/interfaces/travel';
import { HotelBookingConfirmation } from 'src/app/interfaces/accommodation';

// ─── Transport Booking Snapshot ───────────────────────────────────────────────

export interface TransportBookingSnapshot extends BookingDetails {
  type:           'flight' | 'train' | 'bus';
  operator:       string;
  from:           string;
  fromDistrict?:  string;
  fromState?:     string;
  fromIata?:      string;
  to:             string;
  toDistrict?:    string;
  toState?:       string;
  toIata?:        string;
  departureTime:  string;
  arrivalTime:    string;
  journeyDate:    string;
  duration_hours: number;
  price:          number;
}

// ─── Stored Trip Model ────────────────────────────────────────────────────────

export interface ActiveTrip {
  departureTransport?: TransportBookingSnapshot;   // ← outbound
  returnTransport?:    TransportBookingSnapshot;   // ← return
  hotel?:              HotelBookingConfirmation;
  destination:         string;
  tripStartDate:       string;
  tripEndDate:         string;
  savedAt:             string;
}

const STORAGE_KEY = 'active_trip';

// ─── Service ──────────────────────────────────────────────────────────────────

@Injectable({ providedIn: 'root' })
export class BookingStoreService {

  private tripSubject = new BehaviorSubject<ActiveTrip | null>(this.loadFromStorage());

  currentTrip$ = this.tripSubject.asObservable();

  get currentTrip(): ActiveTrip | null {
    return this.tripSubject.value;
  }

  // ─── Write ─────────────────────────────────────────────────────────────────

  saveTransportBooking(
    booking: BookingDetails,
    meta: {
      type:           'flight' | 'train' | 'bus';
      operator:       string;
      from:           string;
      fromDistrict?:  string;
      fromState?:     string;
      fromIata?:      string;
      to:             string;
      toDistrict?:    string;
      toState?:       string;
      toIata?:        string;
      departureTime:  string;
      arrivalTime:    string;
      journeyDate:    string;
      duration_hours: number;
      price:          number;
      destination:    string;
      tripEndDate:    string;
      journeyType:    'departure' | 'return';   // ← NEW
    }
  ): void {
    const existing = this.currentTrip
      || this.buildEmptyTrip(meta.destination, meta.journeyDate, meta.tripEndDate);

    const snapshot: TransportBookingSnapshot = { ...booking, ...meta };

    const updated: ActiveTrip = {
      ...existing,
      // Save to the correct slot based on journey type
      ...(meta.journeyType === 'departure'
        ? { departureTransport: snapshot }
        : { returnTransport:    snapshot }),
      destination:   meta.destination,
      tripStartDate: meta.journeyDate,
      tripEndDate:   meta.tripEndDate,
      savedAt:       new Date().toISOString()
    };

    this.persist(updated);
  }

  saveHotelBooking(hotel: HotelBookingConfirmation, destination: string): void {
    const existing = this.currentTrip
      || this.buildEmptyTrip(destination, hotel.checkIn, hotel.checkOut);

    const updated: ActiveTrip = {
      ...existing,
      hotel,
      destination,
      tripStartDate: hotel.checkIn,
      tripEndDate:   hotel.checkOut,
      savedAt:       new Date().toISOString()
    };

    this.persist(updated);
  }

  clearTrip(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.tripSubject.next(null);
  }

  // ─── Internals ─────────────────────────────────────────────────────────────

  private persist(trip: ActiveTrip): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trip));
    this.tripSubject.next(trip);
  }

  private loadFromStorage(): ActiveTrip | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  private buildEmptyTrip(destination: string, start: string, end: string): ActiveTrip {
    return { destination, tripStartDate: start, tripEndDate: end, savedAt: new Date().toISOString() };
  }
}