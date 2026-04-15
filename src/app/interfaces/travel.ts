// ===== CORE TRAVEL DATA (from your Python backend) =====
export interface TimeBlock {
  time: string;
  activities: string[];
}

export interface CostBreakdown {
  accommodation: number;
  transport: number;
  food: number;
  activities: number;
  daily_total: number;
  note: string;
}

export interface DayItinerary {
  day: number;
  title: string;
  schedule: {
    morning: TimeBlock;
    afternoon: TimeBlock;
    evening: TimeBlock;
  };
  cost_breakdown: CostBreakdown;
  estimated_cost: number;
  tips: string[];
}

export interface BudgetBreakdown {
  accommodation: number;
  transport: number;
  food: number;
  activities: number;
  contingency_buffer: number;
  calculation_note: string;
}

export interface TravelData {
  trip_overview: string;
  days: DayItinerary[];
  budget_estimation: BudgetBreakdown;
  total_budget: number;
}

// ===== ENHANCED FEATURES (Phase 1) =====

// Weather Integration
export interface WeatherData {
  date: string;
  temp_max: number;
  temp_min: number;
  description: string;
  humidity: number;
  wind_speed: number;
  icon: string;
  precipitation_chance: number;
  uv_index?: number;
}

export interface WeatherAlert {
  severity: 'info' | 'warning' | 'critical';
  message: string;
  recommendation: string;
}

// ========== NEW: Weather Summary Interface ==========
export interface WeatherSummary {
  forecasts: WeatherData[];
  alerts: WeatherAlert[];
  summary: string;
  bestDaysForOutdoor: number[];
  bestTimeToVisit: string;
  packingTips: string[];
}
// ====================================================

// Location & Distance
export interface Location {
  name: string;
  lat: number;
  lng: number;
  address?: string;
}

export interface DistanceInfo {
  origin: string;
  destination: string;
  distance_km: number;
  duration_minutes: number;
  mode: 'driving' | 'transit' | 'walking';
  traffic_condition?: 'light' | 'moderate' | 'heavy';
}

// Transportation
// ─── Train Seat ───────────────────────────────────────────────────────────────

export interface TrainSeat {
  coach: string;
  berth: 'Lower' | 'Middle' | 'Upper' | 'Side Lower' | 'Side Upper';
  seatNumber: string;
  isAvailable: boolean;
}

// ─── Flight Seat ──────────────────────────────────────────────────────────────

export interface FlightSeat {
  seatNumber: string;
  position: 'Window' | 'Middle' | 'Aisle';
  isAvailable: boolean;
}

// ─── Bus Seat ─────────────────────────────────────────────────────────────────

export interface BusSeat {
  seatNumber: string;
  deck: 'Lower' | 'Upper';
  type: 'Sleeper' | 'Seater' | 'Semi-Sleeper';
  isAvailable: boolean;
}

// ─── Seat Layouts ─────────────────────────────────────────────────────────────

export interface TrainSeatLayout {
  totalSeats: number;
  availableSeats: number;
  coaches: string[];
  seats: TrainSeat[];
}

export interface FlightSeatLayout {
  totalSeats: number;
  availableSeats: number;
  cabinClass: 'Economy' | 'Business' | 'First';
  baggageAllowance: string;
  seats: FlightSeat[];
}

export interface BusSeatLayout {
  totalSeats: number;
  availableSeats: number;
  layout: '1x1' | '2x1' | '2x2';
  hasUpperDeck: boolean;
  seats: BusSeat[];
}

// ─── Passenger ────────────────────────────────────────────────────────────────

export interface Passenger {
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  seatPreference?: string;
}

// ─── Booking ──────────────────────────────────────────────────────────────────

export interface BookingDetails {
  bookingId: string;
  status: 'confirmed' | 'pending' | 'failed';
  passenger: Passenger;
  contactPhone: string;
  contactEmail: string;
  paymentMethod: 'upi' | 'card' | 'netbanking' | 'wallet';
  amountPaid: number;
  bookedAt: string;
  selectedSeat: string;
  extraPassengers?: { name: string; age: number }[];
  passengerCount?:  number;
}

// ─── Main Interface ───────────────────────────────────────────────────────────

export interface AirportInfo {
  city:         string;
  airport_name: string;
  iata_code:    string;
  district:     string;
  state:        string;
}


export interface TransportOption {
  // Existing fields
  origin?:      AirportInfo;   // ← add
  destination?: AirportInfo;   // ← add
  type: 'train' | 'flight' | 'bus' | 'taxi';
  operator: string;
  departure_time: string;
  arrival_time: string;
  duration_hours: number;
  price: number;
  availability: 'available' | 'waitlist' | 'rac' | 'sold_out';
  class?: string;
  booking_link?: string;
  train_number?: string;
  flight_number?: string;
  name?: string;
  
  distance_km?: number;
  from_station?:      string;   // "Nagercoil Junction"
  to_station?:        string;   // "Mumbai Csmt"
  from_station_code?: string;   // "NCJ"
  to_station_code?:   string;   // "CSTM"
   liveStatus?:  { currentStation: string; delay: number; status: string };
  // New: seat layouts (only one will be populated per option)
  trainSeatLayout?: TrainSeatLayout;
  flightSeatLayout?: FlightSeatLayout;
  busSeatLayout?: BusSeatLayout;

  // New: filled after user completes booking
  bookingDetails?: BookingDetails;
}



// Food & Restaurants
export interface RestaurantRecommendation {
  name: string;
  cuisine: string;
  specialty_dishes: string[];
  price_range: '₹' | '₹₹' | '₹₹₹' | '₹₹₹₹';
  dietary_options: ('veg' | 'non-veg' | 'jain' | 'vegan' | 'halal')[];
  rating: number;
  location: string;
  opening_hours: string;
  must_try: boolean;
  distance_km?: number;
  contact?: string;
  delivery_available?: boolean;
}

// Dynamic Pricing
export interface DynamicPricing {
  base_cost: number;
  surge_multiplier: number;
  current_estimate: number;
  price_trend: 'increasing' | 'stable' | 'decreasing';
  surge_reasons: string[];
  booking_recommendation: string;
  best_booking_window?: string;
}

// Seasonal & Festival Data
export interface Festival {
  name: string;
  date: string;
  type: 'national' | 'regional' | 'religious';
  impact: 'low' | 'medium' | 'high';
  price_surge: number;
  description: string;
  crowd_level?: 'low' | 'medium' | 'high' | 'extreme';
}

export interface SeasonalInfo {
  season: 'winter' | 'summer' | 'monsoon' | 'autumn' | 'spring';
  best_for_visit: boolean;
  temperature_range: string;
  rainfall: 'none' | 'light' | 'moderate' | 'heavy';
  crowd_level: 'low' | 'medium' | 'high';
  festivals: Festival[];
  clothing_suggestions: string[];
}

// Travel Alerts
export interface TravelAlert {
  id?: string;
  type: 'weather' | 'strike' | 'festival' | 'closure' | 'price_drop' | 'health' | 'safety' | 'info';
  severity: 'info' | 'warning' | 'critical';
  title?: string;
  message: string;
  affected_dates?: string[];
  affected_locations?: string[];
  recommendations?: string[];
  recommendation?: string; // ← NEW: Added for weather alerts compatibility
  created_at?: string;
}

// Enhanced Day Itinerary (combines AI output with real-time data)
export interface EnhancedDayItinerary extends DayItinerary {
  weather?: WeatherData;
  weather_alerts?: WeatherAlert[];
  transport_suggestions?: TransportOption[];
  
  restaurant_recommendations?: RestaurantRecommendation[];
  distance_info?: DistanceInfo[];
  dynamic_pricing?: DynamicPricing;
  local_alerts?: TravelAlert[];
  day_checkpoints?: string[];
}

// User Input (from form)
export interface TravelPlanRequest {
  destination: string;
  start_date: string;
  end_date: string;
  days: number;
  budget_amount: number;
  budget_category: 'low' | 'medium' | 'high';
  travel_style: 'solo' | 'couple' | 'group' | 'family';
  interests: string[];
  dietary_preference?: ('veg' | 'non-veg' | 'jain' | 'vegan')[];
  accommodation_preference?: ('hotel' | 'hostel' | 'homestay' | 'resort')[];
  additional_info?: string;
}

// Complete Enhanced Response
export interface EnhancedTravelData extends TravelData {
  days: EnhancedDayItinerary[];
  seasonal_info?: SeasonalInfo;
  overall_weather_summary?: string;
  major_festivals?: Festival[];
  general_alerts?: TravelAlert[];
  best_booking_time?: string;
  metadata: {
    generated_at: string;
    destination: string;
    travel_dates: {
      start: string;
      end: string;
    };
    traveler_count?: number;
  };
}

// API Response Types
export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Loading States
export interface LoadingState {
  itinerary: boolean;
  weather: boolean;
  transport: boolean;
  accommodation: boolean;
  restaurants: boolean;
}