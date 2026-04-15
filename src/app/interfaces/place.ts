import { Package } from "./package";

export type { Package };  // re-export so consumers can import from 'interfaces/place'

export interface Place {
  id: number;
  name: string;
  description: string;
  rating: number;
  image: string;
  category_id: number;
  location_id: number;
  default_price: number | null;
  cut_price?: number | null;
  type: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  opening_hours?: string;
  best_time_to_visit?: string;
  duration?: string;
  latitude?: number;
  longitude?: number;

  packages: Package[];
}