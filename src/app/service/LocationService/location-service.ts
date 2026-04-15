import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, forkJoin } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Location, DistanceInfo } from '../../interfaces/travel';

@Injectable({
  providedIn: 'root'
})
export class LocationService {
  
  // Google Maps API Key (Get from https://console.cloud.google.com/)
  private readonly GOOGLE_MAPS_API_KEY = '';
  private readonly DISTANCE_MATRIX_URL = 'https://maps.googleapis.com/maps/api/distancematrix/json';
  private readonly GEOCODING_URL = 'https://maps.googleapis.com/maps/api/geocode/json';

  // ALL 96 Indian city coordinates from travel_samples.csv
  private readonly CITY_COORDINATES: { [key: string]: Location } = {
    'Agartala': { name: 'Agartala', lat: 23.8315, lng: 91.2868 },
    'Agra': { name: 'Agra', lat: 27.1767, lng: 78.0081 },
    'Ahmedabad': { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
    'Ajanta and Ellora Caves': { name: 'Ajanta and Ellora Caves', lat: 20.5519, lng: 75.7033 },
    'Ajmer': { name: 'Ajmer', lat: 26.4499, lng: 74.6399 },
    'Alibaug': { name: 'Alibaug', lat: 18.6414, lng: 72.8722 },
    'Alleppey': { name: 'Alleppey', lat: 9.4981, lng: 76.3388 },
    'Almora': { name: 'Almora', lat: 29.5971, lng: 79.6591 },
    'Amarnath': { name: 'Amarnath', lat: 34.2268, lng: 75.5164 },
    'Amritsar': { name: 'Amritsar', lat: 31.634, lng: 74.8723 },
    'Andaman': { name: 'Andaman', lat: 11.7401, lng: 92.6586 },
    'Auli': { name: 'Auli', lat: 30.536, lng: 79.5847 },
    'Aurangabad': { name: 'Aurangabad', lat: 19.8762, lng: 75.3433 },
    'Bangalore': { name: 'Bangalore', lat: 12.9716, lng: 77.5946 },
    'Bhubaneswar': { name: 'Bhubaneswar', lat: 20.2961, lng: 85.8245 },
    'Bikaner': { name: 'Bikaner', lat: 28.0229, lng: 73.3119 },
    'Bodh Gaya': { name: 'Bodh Gaya', lat: 24.6952, lng: 84.9914 },
    'Chandigarh': { name: 'Chandigarh', lat: 30.7333, lng: 76.7794 },
    'Chennai': { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
    'Cherrapunji': { name: 'Cherrapunji', lat: 25.2637, lng: 91.7159 },
    'Chittorgarh': { name: 'Chittorgarh', lat: 24.8794, lng: 74.6291 },
    'Coimbatore': { name: 'Coimbatore', lat: 11.0168, lng: 76.9558 },
    'Coorg': { name: 'Coorg', lat: 12.3375, lng: 75.8069 },
    'Dalhousie': { name: 'Dalhousie', lat: 32.5446, lng: 75.9419 },
    'Darjeeling': { name: 'Darjeeling', lat: 27.041, lng: 88.2663 },
    'Dehradun': { name: 'Dehradun', lat: 30.3165, lng: 78.0322 },
    'Delhi': { name: 'Delhi', lat: 28.6139, lng: 77.209 },
    'Dharamshala': { name: 'Dharamshala', lat: 32.219, lng: 76.3234 },
    'Digha': { name: 'Digha', lat: 21.6762, lng: 87.5527 },
    'Gangtok': { name: 'Gangtok', lat: 27.3314, lng: 88.6138 },
    'Goa': { name: 'Goa', lat: 15.2993, lng: 74.124 },
    'Gulmarg': { name: 'Gulmarg', lat: 34.0484, lng: 74.3805 },
    'Gwalior': { name: 'Gwalior', lat: 26.2183, lng: 78.1828 },
    'Hampi': { name: 'Hampi', lat: 15.335, lng: 76.46 },
    'Haridwar': { name: 'Haridwar', lat: 29.9457, lng: 78.1642 },
    'Hogenakkal': { name: 'Hogenakkal', lat: 12.1195, lng: 77.7797 },
    'Hyderabad': { name: 'Hyderabad', lat: 17.385, lng: 78.4867 },
    'Jaipur': { name: 'Jaipur', lat: 26.9124, lng: 75.7873 },
    'Jaisalmer': { name: 'Jaisalmer', lat: 26.9157, lng: 70.9083 },
    'Jammu': { name: 'Jammu', lat: 32.7266, lng: 74.857 },
    'Jim Corbett National Park': { name: 'Jim Corbett National Park', lat: 29.531, lng: 78.77 },
    'Jodhpur': { name: 'Jodhpur', lat: 26.2389, lng: 73.0243 },
    'Kalimpong': { name: 'Kalimpong', lat: 27.0594, lng: 88.4678 },
    'Kanyakumari': { name: 'Kanyakumari', lat: 8.0883, lng: 77.5385 },
    'Kasauli': { name: 'Kasauli', lat: 30.8983, lng: 76.9659 },
    'Kasol': { name: 'Kasol', lat: 32.01, lng: 77.3158 },
    'Khajuraho': { name: 'Khajuraho', lat: 24.8318, lng: 79.9199 },
    'Khandala': { name: 'Khandala', lat: 18.75, lng: 73.3833 },
    'Kochi': { name: 'Kochi', lat: 9.9312, lng: 76.2673 },
    'Kodaikanal': { name: 'Kodaikanal', lat: 10.2381, lng: 77.4892 },
    'Kolkata': { name: 'Kolkata', lat: 22.5726, lng: 88.3639 },
    'Kovalam': { name: 'Kovalam', lat: 8.4004, lng: 76.979 },
    'Lakshadweep': { name: 'Lakshadweep', lat: 10.5667, lng: 72.6417 },
    'Lavasa': { name: 'Lavasa', lat: 18.4083, lng: 73.5083 },
    'Leh Ladakh': { name: 'Leh Ladakh', lat: 34.1526, lng: 77.5771 },
    'Lonavala': { name: 'Lonavala', lat: 18.7533, lng: 73.4076 },
    'Lucknow': { name: 'Lucknow', lat: 26.8467, lng: 80.9462 },
    'Madikeri': { name: 'Madikeri', lat: 12.4244, lng: 75.7382 },
    'Madurai': { name: 'Madurai', lat: 9.9252, lng: 78.1198 },
    'Mahabaleshwar': { name: 'Mahabaleshwar', lat: 17.9242, lng: 73.6577 },
    'Manali': { name: 'Manali', lat: 32.2396, lng: 77.1887 },
    'Matheran': { name: 'Matheran', lat: 18.9834, lng: 73.2631 },
    'Mathura': { name: 'Mathura', lat: 27.4924, lng: 77.6737 },
    'Mcleodganj': { name: 'Mcleodganj', lat: 32.2396, lng: 76.3206 },
    'Mount Abu': { name: 'Mount Abu', lat: 24.5925, lng: 72.7156 },
    'Mumbai': { name: 'Mumbai', lat: 19.076, lng: 72.8777 },
    'Munnar': { name: 'Munnar', lat: 10.0889, lng: 77.0595 },
    'Mussoorie': { name: 'Mussoorie', lat: 30.4598, lng: 78.0644 },
    'Mysore': { name: 'Mysore', lat: 12.2958, lng: 76.6394 },
    'Nahan': { name: 'Nahan', lat: 30.5597, lng: 77.2949 },
    'Nainital': { name: 'Nainital', lat: 29.3803, lng: 79.4636 },
    'Nashik': { name: 'Nashik', lat: 19.9975, lng: 73.7898 },
    'Ooty': { name: 'Ooty', lat: 11.4102, lng: 76.695 },
    'Pachmarhi': { name: 'Pachmarhi', lat: 22.4676, lng: 78.4322 },
    'Pondicherry': { name: 'Pondicherry', lat: 11.9416, lng: 79.8083 },
    'Poovar': { name: 'Poovar', lat: 8.3167, lng: 77.0833 },
    'Pune': { name: 'Pune', lat: 18.5204, lng: 73.8567 },
    'Puri': { name: 'Puri', lat: 19.8135, lng: 85.8312 },
    'Pushkar': { name: 'Pushkar', lat: 26.4899, lng: 74.5511 },
    'Rameshwaram': { name: 'Rameshwaram', lat: 9.2876, lng: 79.3129 },
    'Ranthambore': { name: 'Ranthambore', lat: 26.0173, lng: 76.5026 },
    'Rishikesh': { name: 'Rishikesh', lat: 30.0869, lng: 78.2676 },
    'Shimla': { name: 'Shimla', lat: 31.1048, lng: 77.1734 },
    'Shimoga (Shivamogga)': { name: 'Shimoga (Shivamogga)', lat: 13.9299, lng: 75.5681 },
    'Shirdi': { name: 'Shirdi', lat: 19.7645, lng: 74.4777 },
    'Srinagar': { name: 'Srinagar', lat: 34.0837, lng: 74.7973 },
    'Thanjavur': { name: 'Thanjavur', lat: 10.787, lng: 79.1378 },
    'Tirupati': { name: 'Tirupati', lat: 13.6288, lng: 79.4192 },
    'Udaipur': { name: 'Udaipur', lat: 24.5854, lng: 73.7125 },
    'Ujjain': { name: 'Ujjain', lat: 23.1765, lng: 75.7885 },
    'Vaishno Devi': { name: 'Vaishno Devi', lat: 33.0308, lng: 74.95 },
    'Varanasi': { name: 'Varanasi', lat: 25.3176, lng: 82.9739 },
    'Varkala': { name: 'Varkala', lat: 8.7379, lng: 76.7163 },
    'Visakhapatnam': { name: 'Visakhapatnam', lat: 17.6868, lng: 83.2185 },
    'Vrindavan': { name: 'Vrindavan', lat: 27.5806, lng: 77.6976 },
    'Wayanad': { name: 'Wayanad', lat: 11.6854, lng: 76.132 },
  };

  constructor(private http: HttpClient) {}

  /**
   * Get coordinates for a city
   */
  getCoordinates(cityName: string): Observable<Location> {
    const cached = this.CITY_COORDINATES[cityName];
    if (cached) {
      return of(cached);
    }

   if (!this.GOOGLE_MAPS_API_KEY) {
    console.warn(`No coordinates found for ${cityName} and no API key available`);
    return of({ name: cityName, lat: 0, lng: 0 });
  }

    const url = `${this.GEOCODING_URL}?address=${encodeURIComponent(cityName)},India&key=${this.GOOGLE_MAPS_API_KEY}`;
    
    return this.http.get<any>(url).pipe(
      map(response => {
        if (response.results && response.results.length > 0) {
          const location = response.results[0].geometry.location;
          return {
            name: cityName,
            lat: location.lat,
            lng: location.lng,
            address: response.results[0].formatted_address
          };
        }
        throw new Error('Location not found');
      }),
      catchError(error => {
        console.error('Geocoding error:', error);
        return of({ name: cityName, lat: 0, lng: 0 });
      })
    );
  }

  /**
   * Calculate distance and travel time between two locations
   */
  getDistance(origin: string, destination: string, mode: 'driving' | 'transit' | 'walking' = 'driving'): Observable<DistanceInfo> {
    if (!this.GOOGLE_MAPS_API_KEY) {
    return of(this.getMockDistance(origin, destination, mode));
   }
    const url = `${this.DISTANCE_MATRIX_URL}?origins=${encodeURIComponent(origin)}&destinations=${encodeURIComponent(destination)}&mode=${mode}&region=IN&key=${this.GOOGLE_MAPS_API_KEY}`;
    
    return this.http.get<any>(url).pipe(
      map(response => {
        if (response.rows && response.rows[0].elements && response.rows[0].elements[0].status === 'OK') {
          const element = response.rows[0].elements[0];
          return {
            origin,
            destination,
            distance_km: element.distance.value / 1000,
            duration_minutes: element.duration.value / 60,
            mode,
            traffic_condition: this.estimateTrafficCondition(element.duration.value, element.distance.value)
          };
        }
        throw new Error('Distance calculation failed');
      }),
      catchError(error => {
        console.error('Distance Matrix error:', error);
        return of(this.getMockDistance(origin, destination, mode));
      })
    );
  }

  /**
   * Calculate distances between multiple points (for day planning)
   */
  getMultipleDistances(locations: string[]): Observable<DistanceInfo[]> {
    const distances: Observable<DistanceInfo>[] = [];
    
    for (let i = 0; i < locations.length - 1; i++) {
      distances.push(this.getDistance(locations[i], locations[i + 1]));
    }
    
    return distances.length > 0 
      ? this.combineObservables(distances)
      : of([]);
  }

  /**
   * Extract locations from activity descriptions
   */
  extractLocationsFromActivities(activities: string[]): string[] {
    const locations: string[] = [];
    const commonPatterns = [
      /visit\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/gi,
      /explore\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/gi,
      /at\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/gi,
      /to\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/gi
    ];

    activities.forEach(activity => {
      commonPatterns.forEach(pattern => {
        const matches = activity.matchAll(pattern);
        for (const match of matches) {
          if (match[1] && match[1].length > 2) {
            locations.push(match[1].trim());
          }
        }
      });
    });

    return [...new Set(locations)];
  }

  /**
   * Check if daily itinerary is geographically feasible
   */
  validateDailyItinerary(activities: string[], maxDistanceKm: number = 50): Observable<{
    feasible: boolean;
    totalDistance: number;
    totalTime: number;
    warnings: string[];
  }> {
    const locations = this.extractLocationsFromActivities(activities);
    
    if (locations.length < 2) {
      return of({
        feasible: true,
        totalDistance: 0,
        totalTime: 0,
        warnings: []
      });
    }

    return this.getMultipleDistances(locations).pipe(
      map(distances => {
        const totalDistance = distances.reduce((sum, d) => sum + d.distance_km, 0);
        const totalTime = distances.reduce((sum, d) => sum + d.duration_minutes, 0);
        const warnings: string[] = [];

        if (totalDistance > maxDistanceKm) {
          warnings.push(`Total distance (${totalDistance.toFixed(1)}km) exceeds recommended limit for one day`);
        }

        if (totalTime > 180) {
          warnings.push(`Travel time (${(totalTime / 60).toFixed(1)} hours) is quite long. Consider reducing activities.`);
        }

        distances.forEach(d => {
          if (d.traffic_condition === 'heavy') {
            warnings.push(`Heavy traffic expected between ${d.origin} and ${d.destination}`);
          }
        });

        return {
          feasible: totalDistance <= maxDistanceKm && totalTime <= 240,
          totalDistance,
          totalTime,
          warnings
        };
      })
    );
  }

  /**
   * Get nearby attractions within a radius
   */
  getNearbyAttractions(location: string, radiusKm: number = 10): Observable<string[]> {
    return of(this.getMockNearbyAttractions(location));
  }

  /**
   * Calculate optimal route for multiple destinations (TSP)
   */
  optimizeRoute(destinations: string[], startLocation?: string): Observable<{
    optimized_route: string[];
    total_distance: number;
    time_saved_minutes: number;
  }> {
    if (destinations.length <= 2) {
      return of({
        optimized_route: destinations,
        total_distance: 0,
        time_saved_minutes: 0
      });
    }

    return of({
      optimized_route: destinations,
      total_distance: 0,
      time_saved_minutes: 0
    });
  }

  // ===== PRIVATE HELPER METHODS =====

  private estimateTrafficCondition(durationSeconds: number, distanceMeters: number): 'light' | 'moderate' | 'heavy' {
    const speedKmh = (distanceMeters / 1000) / (durationSeconds / 3600);
    
    if (speedKmh > 40) return 'light';
    if (speedKmh > 25) return 'moderate';
    return 'heavy';
  }

  private combineObservables<T>(observables: Observable<T>[]): Observable<T[]> {
    return new Observable(observer => {
      const results: T[] = [];
      let completed = 0;

      observables.forEach((obs, index) => {
        obs.subscribe({
          next: (value) => {
            results[index] = value;
            completed++;
            if (completed === observables.length) {
              observer.next(results);
              observer.complete();
            }
          },
          error: (err) => observer.error(err)
        });
      });
    });
  }

  private getMockDistance(origin: string, destination: string, mode: string): DistanceInfo {
    const mockDistances: { [key: string]: number } = {
      'Agra-Gwalior': 120,
      'Agra-Jaipur': 240,
      'Agra-Mathura': 60,
      'Agra-Vrindavan': 65,
      'Ahmedabad-Mount Abu': 220,
      'Ahmedabad-Rajkot': 215,
      'Ahmedabad-Udaipur': 260,
      'Amarnath-Srinagar': 140,
      'Amritsar-Dalhousie': 195,
      'Amritsar-Dharamshala': 200,
      'Auli-Rishikesh': 255,
      'Aurangabad-Ajanta and Ellora Caves': 30,
      'Bangalore-Chennai': 350,
      'Bangalore-Coimbatore': 360,
      'Bangalore-Coorg': 265,
      'Bangalore-Hampi': 340,
      'Bangalore-Hyderabad': 570,
      'Bangalore-Madikeri': 255,
      'Bangalore-Mangalore': 350,
      'Bangalore-Mysore': 145,
      'Bangalore-Ooty': 270,
      'Bhubaneswar-Konark': 65,
      'Bhubaneswar-Puri': 60,
      'Chandigarh-Manali': 310,
      'Chandigarh-Shimla': 115,
      'Chennai-Coimbatore': 505,
      'Chennai-Kanyakumari': 700,
      'Chennai-Kodaikanal': 520,
      'Chennai-Madurai': 460,
      'Chennai-Mahabalipuram': 60,
      'Chennai-Pondicherry': 165,
      'Chennai-Thanjavur': 340,
      'Chennai-Tirupati': 135,
      'Chennai-Visakhapatnam': 630,
      'Cherrapunji-Shillong': 55,
      'Coorg-Madikeri': 5,
      'Coorg-Mysore': 120,
      'Darjeeling-Gangtok': 100,
      'Darjeeling-Kalimpong': 50,
      'Delhi-Agra': 230,
      'Delhi-Amritsar': 450,
      'Delhi-Chandigarh': 250,
      'Delhi-Dehradun': 260,
      'Delhi-Haridwar': 220,
      'Delhi-Jaipur': 280,
      'Delhi-Jammu': 580,
      'Delhi-Lucknow': 550,
      'Delhi-Manali': 550,
      'Delhi-Mathura': 180,
      'Delhi-Mussoorie': 290,
      'Delhi-Nainital': 320,
      'Delhi-Rishikesh': 240,
      'Delhi-Shimla': 350,
      'Delhi-Varanasi': 820,
      'Delhi-Vrindavan': 185,
      'Goa-Gokarna': 145,
      'Goa-Hampi': 310,
      'Gwalior-Agra': 120,
      'Gwalior-Jhansi': 100,
      'Haridwar-Rishikesh': 25,
      'Hogenakkal-Bangalore': 180,
      'Hyderabad-Tirupati': 625,
      'Hyderabad-Vijayawada': 275,
      'Hyderabad-Warangal': 145,
      'Jaipur-Ajmer': 135,
      'Jaipur-Bikaner': 330,
      'Jaipur-Chittorgarh': 310,
      'Jaipur-Jaisalmer': 640,
      'Jaipur-Jodhpur': 335,
      'Jaipur-Mount Abu': 490,
      'Jaipur-Pushkar': 145,
      'Jaipur-Udaipur': 395,
      'Jammu-Srinagar': 265,
      'Jammu-Vaishno Devi': 60,
      'Khajuraho-Agra': 395,
      'Khajuraho-Varanasi': 395,
      'Kochi-Alleppey': 55,
      'Kochi-Kovalam': 195,
      'Kochi-Munnar': 130,
      'Kochi-Thekkady': 145,
      'Kolkata-Bhubaneswar': 440,
      'Kolkata-Darjeeling': 640,
      'Kolkata-Digha': 185,
      'Kolkata-Gangtok': 720,
      'Kolkata-Kalimpong': 630,
      'Kolkata-Puri': 500,
      'Kolkata-Siliguri': 580,
      'Kovalam-Kanyakumari': 85,
      'Kovalam-Poovar': 30,
      'Kovalam-Varkala': 50,
      'Leh Ladakh-Manali': 475,
      'Leh Ladakh-Srinagar': 420,
      'Lucknow-Agra': 335,
      'Lucknow-Varanasi': 330,
      'Madurai-Kanyakumari': 245,
      'Madurai-Kodaikanal': 120,
      'Madurai-Rameshwaram': 175,
      'Manali-Dharamshala': 230,
      'Manali-Kasol': 75,
      'Mumbai-Ahmedabad': 530,
      'Mumbai-Alibaug': 95,
      'Mumbai-Goa': 460,
      'Mumbai-Khandala': 75,
      'Mumbai-Lavasa': 185,
      'Mumbai-Lonavala': 85,
      'Mumbai-Mahabaleshwar': 265,
      'Mumbai-Matheran': 90,
      'Mumbai-Nashik': 165,
      'Mumbai-Pune': 150,
      'Mysore-Bangalore': 145,
      'Mysore-Coorg': 120,
      'Mysore-Hampi': 310,
      'Mysore-Ooty': 125,
      'Nainital-Almora': 65,
      'Nainital-Jim Corbett National Park': 115,
      'Nashik-Aurangabad': 185,
      'Nashik-Shirdi': 90,
      'Ooty-Coimbatore': 85,
      'Ooty-Kodaikanal': 265,
      'Pachmarhi-Bhopal': 195,
      'Pune-Goa': 450,
      'Pune-Lonavala': 65,
      'Pune-Mahabaleshwar': 120,
      'Pune-Mumbai': 150,
      'Ranthambore-Jaipur': 180,
      'Rishikesh-Dehradun': 45,
      'Shimla-Dalhousie': 315,
      'Shimla-Dharamshala': 240,
      'Shimla-Kasauli': 75,
      'Shimla-Manali': 250,
      'Shimla-Mcleodganj': 250,
      'Shimla-Nahan': 90,
      'Shimoga (Shivamogga)-Bangalore': 275,
      'Srinagar-Gulmarg': 50,
      'Tirupati-Vellore': 145,
      'Ujjain-Indore': 55,
      'Varanasi-Bodh Gaya': 250,
      'Visakhapatnam-Araku Valley': 115,
    };

    const key1 = `${origin}-${destination}`;
    const key2 = `${destination}-${origin}`;
    let distance = mockDistances[key1] || mockDistances[key2];

    if (!distance) {
      const originCoords = this.CITY_COORDINATES[origin];
      const destCoords = this.CITY_COORDINATES[destination];
      
      if (originCoords && destCoords) {
        const R = 6371;
        const dLat = (destCoords.lat - originCoords.lat) * Math.PI / 180;
        const dLon = (destCoords.lng - originCoords.lng) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(originCoords.lat * Math.PI / 180) * Math.cos(destCoords.lat * Math.PI / 180) *
                  Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        distance = R * c;
      } else {
        distance = 100;
      }
    }

    let durationMinutes: number;
    switch (mode) {
      case 'driving':
        durationMinutes = distance * 1.5;
        break;
      case 'transit':
        durationMinutes = distance * 2;
        break;
      case 'walking':
        durationMinutes = distance * 12;
        break;
      default:
        durationMinutes = distance * 1.5;
    }

    return {
      origin,
      destination,
      distance_km: distance,
      duration_minutes: durationMinutes,
      mode: mode as any,
      traffic_condition: this.estimateTrafficFromDistance(distance)
    };
  }

  private estimateTrafficFromDistance(distance: number): 'light' | 'moderate' | 'heavy' {
    if (distance < 50) return 'heavy';
    if (distance < 150) return 'moderate';
    return 'light';
  }

  private getMockNearbyAttractions(location: string): string[] {
    const attractions: { [key: string]: string[] } = {
      'Agartala': ['Buddha Temple', 'Chittangong Hills', 'Gondacherra Wildlife Sanctuary', 'Jagannath Temple', 'Jampui Hill', 'Kunjaban Palace', 'Neermahal', 'Raima Valley', 'Sepahijala Wildlife Sanctuary', 'Tripura Sundari Temple', 'Ujjayanta Palace', 'Ummaneshwar Temple'],
      'Agra': ['Agra Fort', 'Akbar\'s Tomb', 'Anguri Bagh', 'Chini ka Rauza', 'City Shopping', 'Dolphin Water Park', 'Fatehpur Sikri', 'Friends Gokulam Fun City Water Park', 'Itimad-ud-daula\'s Tomb', 'Jama Masjid', 'Jhangir Mahal', 'Kalakriti Dance Drama Show', 'Mehtab Bagh', 'Mother Teresa\'s Missionaries Of Charity', 'Ram Barat', 'Taj Mahal', 'Taj Mahotsav', 'Taj Museum', 'Wildlife SOS'],
      'Ahmedabad': ['AUDA Garden', 'Adalaj Step Well', 'Ahmedabad One', 'Alpha One Mall', 'Banascraft', 'Bansidhar Garden', 'Bhadra Fort & Teen Darwaza', 'Calico Textile Museum', 'City Shopping', 'Dada Bhagwan temple', 'Dada Hari Wav', 'Dhanvantari Garden', 'Gotila Garden-Talav', 'Gujarat Science City', 'Hathisingh Jain Temple', 'ISKCON Temple', 'Jama Masjid', 'Jhulta Minar', 'Kamala Nehru Zoo', 'Kankaria Lake', 'Kapasi Handicraft Emporium', 'Kite Museum', 'Lal Darwaza', 'Lalbhai Dalpatbhai Museum', 'Law Garden', 'Law Garden Night Market', 'Lothal', 'Manek Chawk', 'Modhera Sun Temple', 'Nehru Bridge', 'One Tree Hill Garden', 'Parimal Garden', 'R3 The Mall', 'Radhe Shopping Mall', 'Rani ki Vav', 'Sabarmati Ashram', 'Sabarmati Riverfront', 'Sanskar Kendra', 'Sardar Vallabhai Patel National Museum', 'Sarkhej Roza', 'Shree Camp Hanuman Mandir', 'Sidi Saiyyed Mosque', 'Statue of Unity', 'Swaminarayan Temple', 'Usmanpura Garden', 'Vadla', 'Vaishnodevi Temple', 'Vastrapur Lake', 'Vechaar Utensils Museum', 'Victoria Garden', 'World Vintage Car Museum'],
      'Ajanta and Ellora Caves': ['Ajanta Caves', 'Aurangabad caves', 'Bibi Ka Makbara', 'Daualatabad fort', 'Grishneshwar Temple', 'Jain Caves', 'Khuldabad', 'Panchakki', 'Shopping In Aurangabad', 'Shopping in Ajanta and Ellora', 'The Buddhist Caves', 'The shopping plaza'],
      'Ajmer': ['Abdulla Khan\'s Tomb', 'Adhai Din ka Jhopra', 'Ajmer Sharif', 'Akbar\'s Palace and Museum', 'Akbari Masjid', 'Ana Sagar Lake', 'Bijay Niwas Palace', 'City Shopping', 'Clock tower', 'Durga bagh gardens', 'Fort Masuda', 'Foy Sagar Lake', 'Government Museum', 'Kishangarh City', 'Mayo College Museum', 'Nareli Jain Temple', 'Prithviraj Smarak', 'Roopangarh Fort', 'Sai Baba Temple', 'Sambhar Lake', 'Soniji Ki Nasiyan', 'Taragarh Fort', 'Urs Festival'],
      'Alibaug': ['Akshi Beach', 'Alibaug beach', 'Awas Beach', 'Brahma Kund', 'City Shopping', 'Hanuman temple', 'Kanakeshwar forest', 'Karmarkar Museum', 'Kashid Beach', 'Khanderi Island', 'Kihim beach', 'Kolaba fort', 'Korlai Beach', 'Mandwa', 'Murud Beach', 'Murud-Janjira Fort', 'Nagaon Beach', 'Nagoba Mandir', 'Raigadi Bazaar', 'Revdanda Fort and Beach', 'Rewas jetty', 'Sagargad Fort', 'Saswane Beach', 'Underi Fort', 'Varsoli Beach', 'Villa Stay', 'Vrindavan Farm'],
      'Alleppey': ['Alappuzha beach', 'Ambalapuzha Sree Krishna Temple', 'Arthunkal Beach', 'Backwaters', 'Bay Island Driftwood Museum', 'Chettikulangara Devi Temple', 'Coir Weaving in Alleppey', 'Edathua Church', 'Haripad Sree Subrahmanya Swamy Temple', 'Houseboats', 'International Coir Museum', 'Karumadikkuttan', 'Kayaking in Alleppey', 'Krishnapuram Palace', 'Kuttanad', 'Mannarasala Sree Nagaraja Temple', 'Marari Beach', 'Mullakkal Rajeshwari Temple', 'Nehru Trophy Snake Boat race', 'Pallippuram', 'Pandavan Para', 'Punnamada Lake', 'Punnapra Beach', 'Revi Karunakaran Museum', 'St. Andrew\'s Basilica Arthunkal', 'St. Mary\'s Forane Church', 'Thaikal Beach', 'Thottappally Beach', 'Thumpoly Beach', 'Vembanad Lake', 'Vijay Beach Park'],
      'Almora': ['Binsar', 'Bright End Corner', 'Chitai Temple', 'City Shopping', 'Deer Park', 'Dunagiri', 'Dwarahat Village', 'Gobind Vallabh Pant Museum', 'Jageshwar', 'Jalna', 'Kasar Devi', 'Kasar Devi Temple', 'Katarmal Sun Temple', 'Lal Bazaar', 'Rafting in Kali Sarada', 'Zero Point'],
      'Amarnath': ['Amarnath Cave', 'Amarnath Yatra', 'Baltal', 'Pahalgam'],
      'Amritsar': ['Akal Takht', 'Bathinda Fort', 'Bibeksar Sahib', 'Bliss Aqua World', 'Dukh Bhanjani Ber Tree', 'Durgiana Temple', 'Gobindgarh Fort', 'Goindwal Baoli', 'Golden Temple', 'Guru Ke Mahal', 'Gurudwara Baba Atal Rai', 'Gurudwara Baba Deep Singh Ji', 'Gurudwara Bir Baba Budha Sahib', 'Gurudwara Chheharta Sahib', 'Gurudwara Mata Kaulan', 'Gurudwara Shri Tarn Taran Sahib', 'ISKCON Temple', 'Jallianwala Bagh', 'Khair-ud-Din Masjid', 'Khalsa College', 'Maharaja Ranjit Singh Museum', 'Mata Lal Devi Temple', 'Pul Kanjari', 'Punjab State War Heroes Memorial and Museum', 'Shri Ram Tirth Temple', 'Street Food', 'Sun City', 'Thunderzone Amusement and Water Park', 'Wagah Border'],
      'Andaman and Nicobar Islands': ['Banasura Dam', 'Chethalayam Waterfalls', 'E3 Theme Park', 'Edakkal Caves', 'Kalpetta', 'Kanthanpara Waterfall', 'Karapuzha Dam', 'Koottamundu Glass Temple', 'Pakshipathalam Bird Sanctuary', 'Palchuram Waterfalls', 'Seetha Devi Temple', 'Soochipara Falls', 'Thirunelli Temple', 'Thirunelly Temple', 'Thrissilery Shiva Temple', 'Valliyoorkavu Bhagavathy Temple', 'Varambetta Mosque', 'Vythiri', 'Wayanad Heritage Museum', 'Wayanad Wildlife Sanctuary'],
    };

    return attractions[location] || [];
  }
}