import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, forkJoin } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { WeatherData, WeatherAlert } from '../../interfaces/travel';

@Injectable({
  providedIn: 'root'
})
export class WeatherService {
  
  // OpenWeatherMap API configuration (optional - using dummy data for project)
  private readonly USE_DUMMY_DATA = true;

  // Comprehensive location-specific weather database
  private weatherDatabase: { [key: string]: LocationWeather } = {
    // North India - Religious & Cultural Sites
    'Haridwar': { 
      avgTemp: 25, humidity: 60, windSpeed: 8,
      monsoon: [6, 7, 8], climate: 'Subtropical',
      winterTemp: 12, summerTemp: 35, state: 'Uttarakhand'
    },
    'Mathura': { 
      avgTemp: 26, humidity: 55, windSpeed: 10,
      monsoon: [6, 7], climate: 'Semi-arid',
      winterTemp: 10, summerTemp: 40, state: 'Uttar Pradesh'
    },
    'Vrindavan': { 
      avgTemp: 26, humidity: 55, windSpeed: 10,
      monsoon: [6, 7], climate: 'Semi-arid',
      winterTemp: 10, summerTemp: 40, state: 'Uttar Pradesh'
    },
    'Bodh Gaya': { 
      avgTemp: 27, humidity: 65, windSpeed: 12,
      monsoon: [6, 7, 8], climate: 'Subtropical',
      winterTemp: 12, summerTemp: 38, state: 'Bihar'
    },
    'Ajmer': { 
      avgTemp: 27, humidity: 50, windSpeed: 15,
      monsoon: [6, 7], climate: 'Semi-arid',
      winterTemp: 11, summerTemp: 42, state: 'Rajasthan'
    },
    'Agra': { 
      avgTemp: 26, humidity: 55, windSpeed: 10,
      monsoon: [6, 7], climate: 'Semi-arid',
      winterTemp: 10, summerTemp: 41, state: 'Uttar Pradesh'
    },

    // Hill Stations - North
    'Mcleodganj': { 
      avgTemp: 18, humidity: 70, windSpeed: 8,
      monsoon: [6, 7, 8], climate: 'Alpine',
      winterTemp: 5, summerTemp: 28, state: 'Himachal Pradesh'
    },
    'Dharamshala': { 
      avgTemp: 18, humidity: 70, windSpeed: 8,
      monsoon: [6, 7, 8], climate: 'Alpine',
      winterTemp: 5, summerTemp: 28, state: 'Himachal Pradesh'
    },
    'Kasauli': { 
      avgTemp: 18, humidity: 65, windSpeed: 7,
      monsoon: [6, 7, 8], climate: 'Alpine',
      winterTemp: 4, summerTemp: 30, state: 'Himachal Pradesh'
    },
    'Shimla': { 
      avgTemp: 16, humidity: 70, windSpeed: 10,
      monsoon: [6, 7, 8], climate: 'Alpine',
      winterTemp: 2, summerTemp: 28, state: 'Himachal Pradesh'
    },
    'Manali': { 
      avgTemp: 15, humidity: 60, windSpeed: 12,
      monsoon: [6, 7], climate: 'Alpine',
      winterTemp: -2, summerTemp: 25, state: 'Himachal Pradesh'
    },
    'Matheran': { 
      avgTemp: 22, humidity: 75, windSpeed: 5,
      monsoon: [5, 6, 7, 8], climate: 'Tropical Hills',
      winterTemp: 15, summerTemp: 30, state: 'Maharashtra'
    },
    'Auli': { 
      avgTemp: 10, humidity: 55, windSpeed: 15,
      monsoon: [6, 7], climate: 'Alpine',
      winterTemp: -5, summerTemp: 18, state: 'Uttarakhand'
    },

    // North India - Cities
    'Delhi': { 
      avgTemp: 25, humidity: 60, windSpeed: 12,
      monsoon: [6, 7], climate: 'Semi-arid',
      winterTemp: 8, summerTemp: 42, state: 'Delhi'
    },
    'Jammu': { 
      avgTemp: 24, humidity: 60, windSpeed: 8,
      monsoon: [6, 7, 8], climate: 'Subtropical',
      winterTemp: 7, summerTemp: 38, state: 'Jammu and Kashmir'
    },
    'Srinagar': { 
      avgTemp: 18, humidity: 65, windSpeed: 10,
      monsoon: [2, 3], climate: 'Alpine Valley',
      winterTemp: 0, summerTemp: 30, state: 'Jammu and Kashmir'
    },
    'Lucknow': { 
      avgTemp: 26, humidity: 65, windSpeed: 10,
      monsoon: [6, 7, 8], climate: 'Subtropical',
      winterTemp: 10, summerTemp: 40, state: 'Uttar Pradesh'
    },

    // Central India
    'Khajuraho': { 
      avgTemp: 27, humidity: 55, windSpeed: 12,
      monsoon: [6, 7, 8], climate: 'Semi-arid',
      winterTemp: 12, summerTemp: 42, state: 'Madhya Pradesh'
    },
    'Bhopal': { 
      avgTemp: 26, humidity: 60, windSpeed: 10,
      monsoon: [6, 7, 8], climate: 'Subtropical',
      winterTemp: 11, summerTemp: 40, state: 'Madhya Pradesh'
    },
    'Indore': { 
      avgTemp: 26, humidity: 55, windSpeed: 10,
      monsoon: [6, 7, 8], climate: 'Semi-arid',
      winterTemp: 12, summerTemp: 38, state: 'Madhya Pradesh'
    },

    // West India
    'Lonavala': { 
      avgTemp: 24, humidity: 80, windSpeed: 8,
      monsoon: [5, 6, 7, 8], climate: 'Tropical Hills',
      winterTemp: 15, summerTemp: 32, state: 'Maharashtra'
    },
    'Pune': { 
      avgTemp: 26, humidity: 60, windSpeed: 12,
      monsoon: [5, 6, 7, 8], climate: 'Tropical',
      winterTemp: 15, summerTemp: 36, state: 'Maharashtra'
    },
    'Mumbai': { 
      avgTemp: 28, humidity: 75, windSpeed: 15,
      monsoon: [5, 6, 7, 8], climate: 'Tropical Coastal',
      winterTemp: 20, summerTemp: 34, state: 'Maharashtra'
    },
    'Ahmedabad': { 
      avgTemp: 28, humidity: 55, windSpeed: 12,
      monsoon: [6, 7], climate: 'Semi-arid',
      winterTemp: 14, summerTemp: 42, state: 'Gujarat'
    },

    // South India - Coastal
    'Goa': { 
      avgTemp: 27, humidity: 80, windSpeed: 10,
      monsoon: [5, 6, 7, 8], climate: 'Tropical Coastal',
      winterTemp: 22, summerTemp: 33, state: 'Goa'
    },
    'Poovar': { 
      avgTemp: 28, humidity: 80, windSpeed: 8,
      monsoon: [5, 6, 7, 8, 9], climate: 'Tropical Coastal',
      winterTemp: 24, summerTemp: 32, state: 'Kerala'
    },
    'Kovalam': { 
      avgTemp: 28, humidity: 80, windSpeed: 10,
      monsoon: [5, 6, 7, 8, 9], climate: 'Tropical Coastal',
      winterTemp: 24, summerTemp: 32, state: 'Kerala'
    },
    'Kochi': { 
      avgTemp: 28, humidity: 80, windSpeed: 12,
      monsoon: [5, 6, 7, 8, 9], climate: 'Tropical Coastal',
      winterTemp: 24, summerTemp: 33, state: 'Kerala'
    },
    'Rameshwaram': { 
      avgTemp: 29, humidity: 75, windSpeed: 15,
      monsoon: [9, 10, 11], climate: 'Tropical Coastal',
      winterTemp: 24, summerTemp: 35, state: 'Tamil Nadu'
    },
    'Digha': { 
      avgTemp: 27, humidity: 78, windSpeed: 12,
      monsoon: [5, 6, 7, 8], climate: 'Tropical Coastal',
      winterTemp: 18, summerTemp: 34, state: 'West Bengal'
    },
    'Pondicherry': { 
      avgTemp: 29, humidity: 75, windSpeed: 12,
      monsoon: [9, 10, 11], climate: 'Tropical Coastal',
      winterTemp: 22, summerTemp: 36, state: 'Puducherry'
    },
    'Vishakhapatnam': { 
      avgTemp: 28, humidity: 75, windSpeed: 15,
      monsoon: [5, 6, 7, 8], climate: 'Tropical Coastal',
      winterTemp: 20, summerTemp: 36, state: 'Andhra Pradesh'
    },
    'Visakhapatnam': { 
      avgTemp: 28, humidity: 75, windSpeed: 15,
      monsoon: [5, 6, 7, 8], climate: 'Tropical Coastal',
      winterTemp: 20, summerTemp: 36, state: 'Andhra Pradesh'
    },

    // South India - Hill Stations
    'Wayanad': { 
      avgTemp: 23, humidity: 80, windSpeed: 8,
      monsoon: [5, 6, 7, 8], climate: 'Tropical Hills',
      winterTemp: 18, summerTemp: 28, state: 'Kerala'
    },
    'Madikeri': { 
      avgTemp: 22, humidity: 85, windSpeed: 6,
      monsoon: [5, 6, 7, 8], climate: 'Tropical Hills',
      winterTemp: 16, summerTemp: 28, state: 'Karnataka'
    },
    'Ooty': { 
      avgTemp: 18, humidity: 75, windSpeed: 10,
      monsoon: [9, 10], climate: 'Tropical Hills',
      winterTemp: 10, summerTemp: 25, state: 'Tamil Nadu'
    },
    'Munnar': { 
      avgTemp: 20, humidity: 80, windSpeed: 8,
      monsoon: [5, 6, 7, 8], climate: 'Tropical Hills',
      winterTemp: 15, summerTemp: 25, state: 'Kerala'
    },
    'Coorg': { 
      avgTemp: 22, humidity: 85, windSpeed: 6,
      monsoon: [5, 6, 7, 8], climate: 'Tropical Hills',
      winterTemp: 16, summerTemp: 28, state: 'Karnataka'
    },

    // South India - Cultural Cities
    'Bangalore': { 
      avgTemp: 24, humidity: 60, windSpeed: 10,
      monsoon: [8, 9], climate: 'Tropical Savanna',
      winterTemp: 16, summerTemp: 33, state: 'Karnataka'
    },
    'Bengaluru': { 
      avgTemp: 24, humidity: 60, windSpeed: 10,
      monsoon: [8, 9], climate: 'Tropical Savanna',
      winterTemp: 16, summerTemp: 33, state: 'Karnataka'
    },
    'Chennai': { 
      avgTemp: 29, humidity: 70, windSpeed: 15,
      monsoon: [9, 10, 11], climate: 'Tropical Coastal',
      winterTemp: 22, summerTemp: 38, state: 'Tamil Nadu'
    },
    'Madurai': { 
      avgTemp: 29, humidity: 65, windSpeed: 12,
      monsoon: [9, 10, 11], climate: 'Semi-arid',
      winterTemp: 22, summerTemp: 38, state: 'Tamil Nadu'
    },
    'Hyderabad': { 
      avgTemp: 28, humidity: 55, windSpeed: 12,
      monsoon: [6, 7, 8], climate: 'Semi-arid',
      winterTemp: 18, summerTemp: 40, state: 'Telangana'
    },
    'Thanjavur': { 
      avgTemp: 29, humidity: 70, windSpeed: 10,
      monsoon: [9, 10, 11], climate: 'Tropical',
      winterTemp: 22, summerTemp: 38, state: 'Tamil Nadu'
    },

    // East India
    'Kolkata': { 
      avgTemp: 28, humidity: 75, windSpeed: 12,
      monsoon: [5, 6, 7, 8], climate: 'Tropical',
      winterTemp: 16, summerTemp: 38, state: 'West Bengal'
    },
    'Puri': { 
      avgTemp: 28, humidity: 75, windSpeed: 15,
      monsoon: [6, 7, 8], climate: 'Tropical Coastal',
      winterTemp: 20, summerTemp: 35, state: 'Odisha'
    },
    'Darjeeling': { 
      avgTemp: 15, humidity: 70, windSpeed: 10,
      monsoon: [5, 6, 7, 8], climate: 'Alpine',
      winterTemp: 4, summerTemp: 20, state: 'West Bengal'
    },

    // Northeast India
    'Agartala': { 
      avgTemp: 26, humidity: 80, windSpeed: 8,
      monsoon: [4, 5, 6, 7, 8], climate: 'Subtropical',
      winterTemp: 14, summerTemp: 34, state: 'Tripura'
    },
    'Shillong': { 
      avgTemp: 18, humidity: 75, windSpeed: 10,
      monsoon: [4, 5, 6, 7, 8], climate: 'Subtropical Hills',
      winterTemp: 8, summerTemp: 24, state: 'Meghalaya'
    },
    'Gangtok': { 
      avgTemp: 16, humidity: 70, windSpeed: 8,
      monsoon: [5, 6, 7, 8], climate: 'Alpine',
      winterTemp: 4, summerTemp: 22, state: 'Sikkim'
    },

    // Karnataka
    'Mysore': { 
      avgTemp: 25, humidity: 65, windSpeed: 8,
      monsoon: [5, 6, 7, 8], climate: 'Tropical Savanna',
      winterTemp: 18, summerTemp: 32, state: 'Karnataka'
    },
    'Mysuru': { 
      avgTemp: 25, humidity: 65, windSpeed: 8,
      monsoon: [5, 6, 7, 8], climate: 'Tropical Savanna',
      winterTemp: 18, summerTemp: 32, state: 'Karnataka'
    },
    'Hampi': { 
      avgTemp: 28, humidity: 50, windSpeed: 12,
      monsoon: [8, 9], climate: 'Semi-arid',
      winterTemp: 20, summerTemp: 38, state: 'Karnataka'
    },
    'Shimoga (Shivamogga)': { 
      avgTemp: 26, humidity: 70, windSpeed: 8,
      monsoon: [5, 6, 7, 8], climate: 'Tropical',
      winterTemp: 20, summerTemp: 34, state: 'Karnataka'
    },
    'Shimoga': { 
      avgTemp: 26, humidity: 70, windSpeed: 8,
      monsoon: [5, 6, 7, 8], climate: 'Tropical',
      winterTemp: 20, summerTemp: 34, state: 'Karnataka'
    },
    'Shivamogga': { 
      avgTemp: 26, humidity: 70, windSpeed: 8,
      monsoon: [5, 6, 7, 8], climate: 'Tropical',
      winterTemp: 20, summerTemp: 34, state: 'Karnataka'
    },

    // Maharashtra - Religious
    'Shirdi': { 
      avgTemp: 27, humidity: 55, windSpeed: 10,
      monsoon: [5, 6, 7, 8], climate: 'Semi-arid',
      winterTemp: 15, summerTemp: 38, state: 'Maharashtra'
    },
    'Nashik': { 
      avgTemp: 26, humidity: 55, windSpeed: 10,
      monsoon: [5, 6, 7, 8], climate: 'Semi-arid',
      winterTemp: 14, summerTemp: 38, state: 'Maharashtra'
    },

    // Rajasthan
    'Jaipur': { 
      avgTemp: 27, humidity: 50, windSpeed: 12,
      monsoon: [6, 7], climate: 'Semi-arid',
      winterTemp: 11, summerTemp: 42, state: 'Rajasthan'
    },
    'Udaipur': { 
      avgTemp: 27, humidity: 55, windSpeed: 10,
      monsoon: [6, 7], climate: 'Semi-arid',
      winterTemp: 12, summerTemp: 40, state: 'Rajasthan'
    },
    'Jodhpur': { 
      avgTemp: 28, humidity: 45, windSpeed: 15,
      monsoon: [6, 7], climate: 'Desert',
      winterTemp: 13, summerTemp: 43, state: 'Rajasthan'
    },
    'Jaisalmer': { 
      avgTemp: 29, humidity: 40, windSpeed: 18,
      monsoon: [6, 7], climate: 'Desert',
      winterTemp: 12, summerTemp: 45, state: 'Rajasthan'
    },

    // Kerala
    'Alleppey': { 
      avgTemp: 28, humidity: 80, windSpeed: 8,
      monsoon: [5, 6, 7, 8, 9], climate: 'Tropical Coastal',
      winterTemp: 24, summerTemp: 33, state: 'Kerala'
    },
    'Alappuzha': { 
      avgTemp: 28, humidity: 80, windSpeed: 8,
      monsoon: [5, 6, 7, 8, 9], climate: 'Tropical Coastal',
      winterTemp: 24, summerTemp: 33, state: 'Kerala'
    },
    'Thekkady': { 
      avgTemp: 24, humidity: 75, windSpeed: 6,
      monsoon: [5, 6, 7, 8], climate: 'Tropical Hills',
      winterTemp: 18, summerTemp: 30, state: 'Kerala'
    },
    'Kumarakom': { 
      avgTemp: 28, humidity: 80, windSpeed: 8,
      monsoon: [5, 6, 7, 8, 9], climate: 'Tropical Coastal',
      winterTemp: 24, summerTemp: 33, state: 'Kerala'
    },

    // Gujarat
    'Dwarka': { 
      avgTemp: 28, humidity: 70, windSpeed: 15,
      monsoon: [6, 7], climate: 'Semi-arid Coastal',
      winterTemp: 16, summerTemp: 38, state: 'Gujarat'
    },
    'Somnath': { 
      avgTemp: 28, humidity: 70, windSpeed: 15,
      monsoon: [6, 7], climate: 'Semi-arid Coastal',
      winterTemp: 16, summerTemp: 38, state: 'Gujarat'
    },

    // Uttarakhand
    'Rishikesh': { 
      avgTemp: 24, humidity: 60, windSpeed: 8,
      monsoon: [6, 7, 8], climate: 'Subtropical',
      winterTemp: 10, summerTemp: 36, state: 'Uttarakhand'
    },
    'Nainital': { 
      avgTemp: 18, humidity: 70, windSpeed: 8,
      monsoon: [6, 7, 8], climate: 'Alpine',
      winterTemp: 4, summerTemp: 28, state: 'Uttarakhand'
    },
    'Mussoorie': { 
      avgTemp: 18, humidity: 65, windSpeed: 10,
      monsoon: [6, 7, 8], climate: 'Alpine',
      winterTemp: 5, summerTemp: 28, state: 'Uttarakhand'
    },

    // Himachal Pradesh
    'Dalhousie': { 
      avgTemp: 16, humidity: 70, windSpeed: 8,
      monsoon: [6, 7, 8], climate: 'Alpine',
      winterTemp: 2, summerTemp: 26, state: 'Himachal Pradesh'
    },
    'Kullu': { 
      avgTemp: 18, humidity: 65, windSpeed: 10,
      monsoon: [6, 7], climate: 'Alpine',
      winterTemp: 4, summerTemp: 30, state: 'Himachal Pradesh'
    },

    // Tamil Nadu
    'Kanyakumari': { 
      avgTemp: 28, humidity: 75, windSpeed: 12,
      monsoon: [9, 10, 11], climate: 'Tropical Coastal',
      winterTemp: 24, summerTemp: 32, state: 'Tamil Nadu'
    },
    'Rameswaram': { 
      avgTemp: 29, humidity: 75, windSpeed: 15,
      monsoon: [9, 10, 11], climate: 'Tropical Coastal',
      winterTemp: 24, summerTemp: 35, state: 'Tamil Nadu'
    }
  };

  constructor(private http: HttpClient) {}

  /**
   * Get weather forecast for multiple days
   * @param city City name
   * @param days Number of days (1-7)
   */
  getForecast(city: string, days: number = 5): Observable<WeatherData[]> {
    return of(this.generateDummyForecast(city, days));
  }

  /**
   * Get current weather for a city
   */
  getCurrentWeather(city: string): Observable<WeatherData> {
    const forecasts = this.generateDummyForecast(city, 1);
    return of(forecasts[0]);
  }
  /**
   * Get weather for specific dates
   */
  getWeatherForDates(city: string, dates: string[]): Observable<WeatherData[]> {
    return this.getForecast(city, dates.length).pipe(
      map(forecasts => {
        return dates.map((date, index) => ({
          ...forecasts[index] || forecasts[0],
          date: date
        }));
      })
    );
  }
  /**
   * Generate weather alerts based on conditions
   */
  generateWeatherAlerts(weather: WeatherData): WeatherAlert[] {
    const alerts: WeatherAlert[] = [];

    // Heavy rain warning
    if (weather.precipitation_chance && weather.precipitation_chance > 70) {
      alerts.push({
        severity: 'warning',
        message: 'Heavy rainfall expected',
        recommendation: 'Carry umbrella and waterproof gear. Indoor activities recommended.'
      });
    }

    // Extreme heat warning
    if (weather.temp_max > 40) {
      alerts.push({
        severity: 'critical',
        message: 'Extreme heat conditions',
        recommendation: 'Avoid outdoor activities during 11 AM - 4 PM. Stay hydrated and use sunscreen.'
      });
    } else if (weather.temp_max > 35) {
      alerts.push({
        severity: 'warning',
        message: 'Very hot weather',
        recommendation: 'Use sunscreen, drink plenty of water, and plan activities for early morning or evening.'
      });
    }

    // Cold weather warning
    if (weather.temp_min < 5) {
      alerts.push({
        severity: 'warning',
        message: 'Very cold weather expected',
        recommendation: 'Pack heavy winter gear: jacket, gloves, warm layers, thermal wear.'
      });
    } else if (weather.temp_min < 10) {
      alerts.push({
        severity: 'info',
        message: 'Cold weather expected',
        recommendation: 'Pack warm clothing including jackets and sweaters.'
      });
    }

    // High UV index
    if (weather.uv_index && weather.uv_index > 8) {
      alerts.push({
        severity: 'warning',
        message: 'Very high UV index',
        recommendation: 'Use SPF 50+ sunscreen and wear sunglasses. Limit sun exposure.'
      });
    }

    // Monsoon conditions
    if (weather.description.toLowerCase().includes('monsoon') || 
        (weather.precipitation_chance && weather.precipitation_chance > 80)) {
      alerts.push({
        severity: 'warning',
        message: 'Monsoon conditions',
        recommendation: 'Some outdoor activities may be cancelled. Check with tour operators before visiting. Pack rain gear.'
      });
    }

    // High humidity
    if (weather.humidity > 85) {
      alerts.push({
        severity: 'info',
        message: 'High humidity levels',
        recommendation: 'Wear light, breathable clothing. Stay in well-ventilated areas.'
      });
    }

    return alerts;
  }

  /**
   * Get weather summary for trip planning
   */
  getWeatherSummary(city: string, startDate: string, endDate: string): Observable<{
    forecasts: WeatherData[];
    alerts: WeatherAlert[];
    summary: string;
    bestDaysForOutdoor: number[];
    bestTimeToVisit: string;
    packingTips: string[];
  }> {
    const daysDiff = this.calculateDaysDifference(startDate, endDate);
    
    return this.getForecast(city, Math.min(daysDiff, 7)).pipe(
      map(forecasts => {
        const allAlerts = forecasts.flatMap(f => this.generateWeatherAlerts(f));
        const bestDays = this.identifyBestDaysForOutdoor(forecasts);
        const summary = this.generateWeatherSummary(forecasts, allAlerts);
        const locationData = this.getLocationData(city);
        
        return {
          forecasts,
          alerts: this.deduplicateAlerts(allAlerts),
          summary,
          bestDaysForOutdoor: bestDays,
          bestTimeToVisit: this.getBestTimeToVisit(locationData),
          packingTips: this.getPackingTips(forecasts[0], locationData)
        };
      })
    );
  }

  /**
   * Get available locations in database
   */
  getAvailableLocations(): string[] {
    return Object.keys(this.weatherDatabase).sort();
  }
  /**
   * Check if location exists in database
   */
  hasLocation(city: string): boolean {
    return this.findLocation(city) !== null;
  }

  // ===== PRIVATE HELPER METHODS =====

  /**
   * Find location in database (case-insensitive with alias support)
   */
  private findLocation(destination: string): string | null {
    const searchTerm = destination.toLowerCase().trim();
    
    return Object.keys(this.weatherDatabase).find(
      key => key.toLowerCase() === searchTerm || 
             key.toLowerCase().includes(searchTerm) ||
             searchTerm.includes(key.toLowerCase())
    ) || null;
  }

  /**
   * Get location data from database
   */
  private getLocationData(city: string): LocationWeather {
    const locationKey = this.findLocation(city);
    return locationKey ? this.weatherDatabase[locationKey] : this.getDefaultLocationData();
  }

  /**
   * Generate dummy forecast data
   */
  private generateDummyForecast(city: string, days: number): WeatherData[] {
    const locationData = this.getLocationData(city);
    const forecasts: WeatherData[] = [];
    const today = new Date();

    for (let i = 0; i < days; i++) {
      const forecastDate = new Date(today);
      forecastDate.setDate(forecastDate.getDate() + i);
      const month = forecastDate.getMonth();
      
      const temp = this.calculateTemperature(locationData, month);
      const condition = this.getWeatherCondition(locationData, month);
      const isMonsoon = locationData.monsoon.includes(month);
      
      forecasts.push({
        date: forecastDate.toISOString().split('T')[0],
        temp_max: temp + Math.floor(Math.random() * 3),
        temp_min: temp - Math.floor(Math.random() * 5),
        description: condition,
        humidity: locationData.humidity + Math.floor(Math.random() * 10 - 5),
        wind_speed: locationData.windSpeed + Math.random() * 3,
        icon: this.getWeatherIcon(condition),
        precipitation_chance: isMonsoon ? 70 + Math.floor(Math.random() * 30) : Math.floor(Math.random() * 30),
        uv_index: this.calculateUVIndex(condition, month)
      });
    }

    return forecasts;
  }

  /**
   * Calculate temperature based on season
   */
  private calculateTemperature(location: LocationWeather, month: number): number {
    // Winter: Nov (10), Dec (11), Jan (0), Feb (1)
    if (month === 10 || month === 11 || month === 0 || month === 1) {
      return Math.round(location.winterTemp + Math.random() * 4);
    }
    
    // Summer: Mar (2), Apr (3), May (4), Jun (5)
    if (month >= 2 && month <= 5) {
      return Math.round(location.summerTemp - Math.random() * 4);
    }
    
    // Monsoon adjustment
    if (location.monsoon.includes(month)) {
      return Math.round(location.avgTemp - 3 + Math.random() * 3);
    }
    
    // Fall/Pleasant season
    return Math.round(location.avgTemp + Math.random() * 4 - 2);
  }

  /**
   * Get weather condition description
   */
  private getWeatherCondition(location: LocationWeather, month: number): string {
    // Monsoon season
    if (location.monsoon.includes(month)) {
      const conditions = ['Heavy Rain', 'Moderate Rain', 'Drizzle', 'Cloudy with Showers', 'Monsoon Showers'];
      return conditions[Math.floor(Math.random() * conditions.length)];
    }

    // Winter
    if (month === 10 || month === 11 || month === 0 || month === 1) {
      if (location.climate === 'Alpine') {
        return Math.random() > 0.5 ? 'Cold & Clear' : 'Partly Cloudy';
      }
      if (location.climate.includes('Desert')) {
        return 'Clear & Sunny';
      }
      return 'Pleasant & Cool';
    }

    // Summer
    if (month >= 2 && month <= 5) {
      if (location.climate.includes('Desert')) {
        return Math.random() > 0.7 ? 'Very Hot & Dry' : 'Hot & Clear';
      }
      if (location.climate.includes('Coastal')) {
        return Math.random() > 0.6 ? 'Hot & Humid' : 'Partly Cloudy';
      }
      return Math.random() > 0.5 ? 'Sunny' : 'Partly Cloudy';
    }

    // Default pleasant weather
    const conditions = ['Clear', 'Sunny', 'Partly Cloudy', 'Pleasant'];
    return conditions[Math.floor(Math.random() * conditions.length)];
  }

  /**
   * Get weather icon code
   */
  private getWeatherIcon(condition: string): string {
    const lowerCondition = condition.toLowerCase();
    
    if (lowerCondition.includes('rain') || lowerCondition.includes('drizzle')) return '10d';
    if (lowerCondition.includes('cloud')) return '03d';
    if (lowerCondition.includes('clear') || lowerCondition.includes('sunny')) return '01d';
    if (lowerCondition.includes('snow')) return '13d';
    if (lowerCondition.includes('thunderstorm')) return '11d';
    
    return '02d'; // partly cloudy default
  }

  /**
   * Calculate UV index
   */
  private calculateUVIndex(condition: string, month: number): number {
    let baseUV = 5;
    
    // Higher UV in summer months (Mar-Jun)
    if (month >= 2 && month <= 5) {
      baseUV = 9;
    } else if (month >= 6 && month <= 9) {
      baseUV = 6;
    }
    
    // Adjust based on cloud cover
    if (condition.toLowerCase().includes('cloud')) {
      baseUV -= 2;
    } else if (condition.toLowerCase().includes('rain')) {
      baseUV -= 4;
    } else if (condition.toLowerCase().includes('clear')) {
      baseUV += 1;
    }
    
    return Math.max(1, Math.min(11, baseUV));
  }

  /**
   * Get best time to visit
   */
  private getBestTimeToVisit(location: LocationWeather): string {
    if (location.climate.includes('Alpine') || location.climate.includes('Hills')) {
      return 'March to June, September to November (Avoid monsoons)';
    }
    
    if (location.climate.includes('Desert')) {
      return 'October to March (Pleasant winter months)';
    }
    
    if (location.climate.includes('Coastal')) {
      if (location.monsoon.length > 0) {
        return 'November to February (Post-monsoon, pleasant weather)';
      }
      return 'October to March (Cooler months)';
    }
    
    if (location.monsoon.length > 0) {
      return 'October to March (Avoid monsoon season)';
    }
    
    return 'October to March (Pleasant weather)';
  }

  /**
   * Get packing tips
   */
  private getPackingTips(weather: WeatherData, location: LocationWeather): string[] {
    const tips: string[] = [];
    
    // Temperature-based
    if (weather.temp_max > 35) {
      tips.push('Light, breathable cotton clothes');
      tips.push('Wide-brimmed hat or cap');
      tips.push('High SPF sunscreen (50+)');
      tips.push('Sunglasses with UV protection');
      tips.push('Reusable water bottle');
    } else if (weather.temp_max > 25) {
      tips.push('Light summer clothing');
      tips.push('Sunscreen and sunglasses');
      tips.push('Comfortable walking shoes');
    } else if (weather.temp_min < 10) {
      tips.push('Warm clothing and jackets');
      tips.push('Sweaters and layered clothing');
      tips.push('Closed shoes/boots');
      if (weather.temp_min < 5) {
        tips.push('Heavy winter jacket and thermal wear');
        tips.push('Gloves, scarf, and woolen cap');
      }
    } else {
      tips.push('Light layers (t-shirts + light jacket)');
      tips.push('Comfortable casual wear');
    }
    
    // Rain gear
    if (weather.precipitation_chance && weather.precipitation_chance > 50) {
      tips.push('Waterproof rain jacket/raincoat');
      tips.push('Umbrella');
      tips.push('Waterproof bags for electronics');
      tips.push('Quick-dry clothing');
    }
    
    // Climate-specific
    if (location.climate.includes('Alpine')) {
      tips.push('Sturdy trekking shoes');
    }
    
    if (location.climate.includes('Coastal')) {
      tips.push('Swimwear/beachwear');
      tips.push('Beach sandals');
    }
    
    // General
    tips.push('Personal medications');
    tips.push('Camera and chargers');
    
    return tips;
  }

  private transformForecastData(response: any): WeatherData[] {
    const dailyData: { [key: string]: any[] } = {};
    
    response.list.forEach((item: any) => {
      const date = item.dt_txt.split(' ')[0];
      if (!dailyData[date]) {
        dailyData[date] = [];
      }
      dailyData[date].push(item);
    });

    return Object.keys(dailyData).map(date => {
      const dayData = dailyData[date];
      const temps = dayData.map(d => d.main.temp);
      const descriptions = dayData.map(d => d.weather[0].description);
      
      return {
        date,
        temp_max: Math.max(...temps),
        temp_min: Math.min(...temps),
        description: this.getMostCommonDescription(descriptions),
        humidity: dayData[0].main.humidity,
        wind_speed: dayData[0].wind.speed,
        icon: dayData[0].weather[0].icon,
        precipitation_chance: dayData[0].pop ? dayData[0].pop * 100 : 0,
        uv_index: this.estimateUVIndex(dayData[0].weather[0].main)
      };
    });
  }

  private transformCurrentWeather(response: any): WeatherData {
    return {
      date: new Date().toISOString().split('T')[0],
      temp_max: response.main.temp_max,
      temp_min: response.main.temp_min,
      description: response.weather[0].description,
      humidity: response.main.humidity,
      wind_speed: response.wind.speed,
      icon: response.weather[0].icon,
      precipitation_chance: 0,
      uv_index: this.estimateUVIndex(response.weather[0].main)
    };
  }

  private getMostCommonDescription(descriptions: string[]): string {
    const counts: { [key: string]: number } = {};
    descriptions.forEach(d => {
      counts[d] = (counts[d] || 0) + 1;
    });
    return Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
  }

  private estimateUVIndex(weatherMain: string): number {
    const uvMap: { [key: string]: number } = {
      'Clear': 9,
      'Clouds': 6,
      'Rain': 3,
      'Drizzle': 4,
      'Thunderstorm': 2,
      'Snow': 2
    };
    return uvMap[weatherMain] || 5;
  }

  private calculateDaysDifference(start: string, end: string): number {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  }

  private identifyBestDaysForOutdoor(forecasts: WeatherData[]): number[] {
    return forecasts
      .map((f, index) => ({
        index,
        score: this.calculateOutdoorScore(f)
      }))
      .filter(d => d.score > 70)
      .map(d => d.index + 1);
  }

  private calculateOutdoorScore(weather: WeatherData): number {
    let score = 100;
    
    score -= (weather.precipitation_chance || 0) * 0.5;
    
    if (weather.temp_max > 38) score -= 20;
    if (weather.temp_min < 12) score -= 10;
    if (weather.humidity > 80) score -= 15;
    
    return Math.max(0, score);
  }

  private generateWeatherSummary(forecasts: WeatherData[], alerts: WeatherAlert[]): string {
    const avgTemp = forecasts.reduce((sum, f) => sum + f.temp_max, 0) / forecasts.length;
    const rainyDays = forecasts.filter(f => (f.precipitation_chance || 0) > 50).length;
    const hasExtremeWeather = alerts.some(a => a.severity === 'critical');

    let summary = `Average temperature: ${avgTemp.toFixed(1)}°C. `;
    
    if (rainyDays > 0) {
      summary += `Expect rain on ${rainyDays} day(s). `;
    }
    
    if (hasExtremeWeather) {
      summary += 'Extreme weather conditions expected. Plan accordingly. ';
    } else {
      summary += 'Generally favorable weather for travel. ';
    }

    return summary;
  }

  private deduplicateAlerts(alerts: WeatherAlert[]): WeatherAlert[] {
    const seen = new Set<string>();
    return alerts.filter(alert => {
      const key = `${alert.severity}-${alert.message}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  private getDefaultLocationData(): LocationWeather {
    return {
      avgTemp: 25,
      humidity: 60,
      windSpeed: 10,
      monsoon: [],
      climate: 'Temperate',
      winterTemp: 18,
      summerTemp: 32,
      state: 'India'
    };
  }
}

// Interface for location weather data
interface LocationWeather {
  avgTemp: number;
  humidity: number;
  windSpeed: number;
  monsoon: number[];
  climate: string;
  winterTemp: number;
  summerTemp: number;
  state: string;
}