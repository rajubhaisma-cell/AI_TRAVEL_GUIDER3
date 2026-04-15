// src/app/interfaces/car.ts

export interface CarOffer {
  id: number;
  brand: string;
  model: string;
  category: 'Sedan' | 'SUV' | 'Hatchback' | 'Luxury';
  year: number;
  seats: number;
  luggage: number;
  transmission: 'Manual' | 'Automatic';
  fuelType: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';
  ac: boolean;
  pricePerDay: number;
  availableIn: string[]; // Cities where available
  rentalType: 'Self-Drive' | 'With Driver' | 'Both';
  features: string[];
  rating: number;
  imageUrl: string;
  kmLimit?: number; // km per day
  extraKmCharge?: number; // per km
  securityDeposit?: number;
  pickupCity?: string;
  dropoffCity?: string;
}

export interface CarSearchParams {
  pickupCity: string;
  dropoffCity: string;
  pickupDate: string;
  dropoffDate: string;
  carType: 'Sedan' | 'SUV' | 'Hatchback' | 'Luxury' | 'Any';
  rentalType: 'Self-Drive' | 'With Driver';
}

export interface CarBooking {
  id: number;
  carOffer: CarOffer;
  searchParams: CarSearchParams;
  totalPrice: number;
  days: number;
  bookingDate: Date;
  status: 'Pending' | 'Confirmed' | 'Cancelled';
}