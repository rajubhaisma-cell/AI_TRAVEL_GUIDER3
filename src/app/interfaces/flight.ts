
export interface Airport {
  code: string;       // e.g. 'DEL'
  name: string;       // e.g. 'Indira Gandhi International'
  city: string;       // e.g. 'Delhi'
  state: string;      // e.g. 'Uttar Pradesh'
}

export interface Airline {
  id: number;
  name: string;       // e.g. 'IndiGo'
  code: string;       // e.g. '6E'
  logo: string;       // e.g. 'assets/airlines/indigo.png'
}

export interface FlightLeg {
  flightNumber: string;
  airline: Airline;
  departureAirport: Airport;
  arrivalAirport: Airport;
  departureTime: string;   // '06:30'
  arrivalTime: string;     // '08:45'
  duration: string;        // '2h 15m'
}

export interface FlightOffer {
  id: number;
  legs: FlightLeg[];                  // 1 leg = direct, 2 legs = 1 stop
  totalDuration: string;             // total travel time including layover
  layoverDuration?: string;          // e.g. '1h 30m'
  price: PriceBreakdown;
  classes: FlightClass[];            // available seat classes
  availableSeats: number;
  refundable: boolean;
  date: string;                      // '2026-02-10'
}

export interface PriceBreakdown {
  economy: number;
  premiumEconomy: number;
  business: number;
  first: number;
  taxes: number;
  baseFare: number;
}

export interface FlightClass {
  type: 'Economy' | 'Premium Economy' | 'Business' | 'First';
  price: number;
  seatsLeft: number;
  includes: string[];
}

export interface FlightSearchParams {
  from: Airport | null;
  to: Airport | null;
  departDate: string;
  returnDate?: string;
  passengers: number;
  classType: 'Economy' | 'Premium Economy' | 'Business' | 'First';
  tripType: 'oneWay' | 'roundTrip';
}

export interface FlightBooking {
  id: number;
  offer: FlightOffer;
  passengers: PassengerDetail[];
  selectedClass: string;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  bookedAt: Date;
}

export interface PassengerDetail {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dob: string;
  passportNumber?: string;
}