export interface DayItinerary {
  day: number;
  title: string;          // e.g., 'Arrival & Beach Day'
  activities: string[];   // e.g., ['Check-in', 'Sunset cruise']
}

export interface HotelInfo {
  name: string;           // e.g., 'The Leela Goa'
  stars: number;          // 1-5
  meals_included: string[]; // e.g., ['Breakfast', 'Dinner']
  room_type: string;      // e.g., 'Deluxe Sea View'
}

export interface Package {
  id: number;
  package_name: string;   // e.g., 'Goa Beach Escape'
  tag?: string;           // e.g., 'Most Popular', 'Best Value'
  duration: string;       // e.g., '3 Days / 2 Nights'

  // Pricing
  price_per_person: number;
  price_per_group?: number;
  group_size?: number;    // e.g., group of 5
  cut_price?: number;     // original/slashed price

  is_default: boolean;

  // Details
  itinerary: DayItinerary[];
  hotel: HotelInfo;
  inclusions: string[];
  exclusions: string[];
}