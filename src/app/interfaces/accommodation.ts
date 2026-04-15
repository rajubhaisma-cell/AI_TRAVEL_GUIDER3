// src/app/interfaces/accommodation.ts
// ─── All Accommodation-related interfaces live here ───────────────────────────

// ─── Traveler ─────────────────────────────────────────────────────────────────

export type TravelerType = 'couple' | 'group' | 'family' | 'solo';

// ─── Room ─────────────────────────────────────────────────────────────────────

export interface RoomOption {
  id: string;
  type: string;
  suitable_for: TravelerType[];
  capacity: number;
  price_per_night: number;
  available: boolean;
  bed_type: string;
  size_sqft?: number;
  amenities: string[];
}

// ─── Hotel ────────────────────────────────────────────────────────────────────

export interface AccommodationOption {
  name: string;
  type: 'hotel' | 'hostel' | 'homestay' | 'resort' | 'guesthouse' | 'heritage' | 'boutique' | 'houseboat' | 'treehouse';
  price_per_night: number;
  rating: number;
  location: string;
  distance_from_center_km: number;
  amenities: string[];
  contact: string;
  booking_link?: string;
  image_url?: string;
  cancellation_policy?: string;
  address?: string;
  rooms: RoomOption[];
  
}

// ─── Payment ──────────────────────────────────────────────────────────────────

export type HotelPaymentMethod = 'upi' | 'debit_card' | 'credit_card' | 'net_banking';

// ─── Booking ──────────────────────────────────────────────────────────────────

export interface HotelBookingDetails {
  hotel: AccommodationOption;
  room: RoomOption;
  checkIn: string;
  checkOut: string;
  nights: number;
  totalAmount: number;
  travelerType: TravelerType;
}

export interface HotelBookingConfirmation {
  bookingId: string;
  hotel: string;
  room: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  totalAmount: number;
  paymentMethod: HotelPaymentMethod;
  status: 'confirmed';
  timestamp: string;
}