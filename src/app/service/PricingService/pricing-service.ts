import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { DynamicPricing, Festival } from '../../interfaces/travel';

@Injectable({
  providedIn: 'root'
})
export class PricingService {
  
  // Indian festivals that affect pricing
  private readonly MAJOR_FESTIVALS: Festival[] = [
    { name: 'Diwali', date: '2024-11-01', type: 'national', impact: 'high', price_surge: 1.8, description: 'Festival of Lights', crowd_level: 'extreme' },
    { name: 'Holi', date: '2024-03-25', type: 'national', impact: 'high', price_surge: 1.5, description: 'Festival of Colors', crowd_level: 'high' },
    { name: 'Christmas', date: '2024-12-25', type: 'national', impact: 'medium', price_surge: 1.4, description: 'Christmas celebrations', crowd_level: 'high' },
    { name: 'New Year', date: '2025-01-01', type: 'national', impact: 'high', price_surge: 2.0, description: 'New Year celebrations', crowd_level: 'extreme' },
    { name: 'Independence Day', date: '2024-08-15', type: 'national', impact: 'medium', price_surge: 1.3, description: 'National holiday', crowd_level: 'medium' },
    { name: 'Republic Day', date: '2024-01-26', type: 'national', impact: 'medium', price_surge: 1.3, description: 'National holiday', crowd_level: 'medium' },
    { name: 'Eid', date: '2024-04-10', type: 'religious', impact: 'medium', price_surge: 1.4, description: 'Islamic festival', crowd_level: 'high' },
    { name: 'Durga Puja', date: '2024-10-12', type: 'regional', impact: 'high', price_surge: 1.6, description: 'Bengali festival', crowd_level: 'extreme' },
    { name: 'Ganesh Chaturthi', date: '2024-09-07', type: 'regional', impact: 'high', price_surge: 1.5, description: 'Maharashtra festival', crowd_level: 'high' },
    { name: 'Onam', date: '2024-08-23', type: 'regional', impact: 'medium', price_surge: 1.4, description: 'Kerala festival', crowd_level: 'medium' }
  ];

  // Long weekends that cause price surges
  private readonly LONG_WEEKENDS_2024 = [
    { start: '2024-03-08', end: '2024-03-10', occasion: 'Holi weekend' },
    { start: '2024-04-06', end: '2024-04-08', occasion: 'Ram Navami' },
    { start: '2024-08-15', end: '2024-08-18', occasion: 'Independence Day' },
    { start: '2024-10-31', end: '2024-11-03', occasion: 'Diwali' },
    { start: '2024-12-24', end: '2024-12-26', occasion: 'Christmas' },
    { start: '2024-12-31', end: '2025-01-02', occasion: 'New Year' }
  ];

  constructor() {}

  /**
   * Calculate dynamic pricing based on dates, destination, and conditions
   */
  calculateDynamicPricing(
    destination: string,
    dates: string[],
    baseCost: number
  ): Observable<DynamicPricing> {
    const factors = this.analyzePricingFactors(dates);
    const surgMultiplier = this.calculateSurgeMultiplier(factors);
    const currentEstimate = baseCost * surgMultiplier;
    const trend = this.predictPriceTrend(dates);
    const recommendation = this.generateBookingRecommendation(trend, factors);

    return of({
      base_cost: baseCost,
      surge_multiplier: surgMultiplier,
      current_estimate: Math.round(currentEstimate),
      price_trend: trend,
      surge_reasons: factors.reasons,
      booking_recommendation: recommendation,
      best_booking_window: this.getBestBookingWindow(dates)
    });
  }

  /**
   * Check if dates fall during festivals
   */
  getFestivalsDuringTrip(dates: string[]): Festival[] {
    return this.MAJOR_FESTIVALS.filter(festival => {
      const festivalDate = new Date(festival.date);
      return dates.some(date => {
        const tripDate = new Date(date);
        const daysDiff = Math.abs((festivalDate.getTime() - tripDate.getTime()) / (1000 * 3600 * 24));
        return daysDiff <= 3; // Within 3 days
      });
    });
  }

  /**
   * Check if travel dates include weekends
   */
  isWeekend(date: string): boolean {
    const d = new Date(date);
    const day = d.getDay();
    return day === 0 || day === 6; // Sunday or Saturday
  }

  /**
   * Check if dates fall in a long weekend
   */
  isLongWeekend(dates: string[]): boolean {
    return this.LONG_WEEKENDS_2024.some(lw => {
      return dates.some(date => {
        const d = new Date(date);
        const start = new Date(lw.start);
        const end = new Date(lw.end);
        return d >= start && d <= end;
      });
    });
  }

  /**
   * Check if dates fall in peak season
   */
  isPeakSeason(destination: string, date: string): boolean {
    const month = new Date(date).getMonth(); // 0-11
    
    // India-specific peak seasons by region
    const peakSeasons: { [key: string]: number[] } = {
      'Goa': [10, 11, 0, 1, 2], // Oct-Feb
      'Kerala': [10, 11, 0, 1], // Oct-Jan
      'Rajasthan': [10, 11, 0, 1], // Oct-Jan
      'Himachal': [4, 5, 9, 10], // May-Jun, Oct-Nov
      'Kashmir': [3, 4, 5, 9, 10], // Apr-Jun, Oct-Nov
      'Northeast': [9, 10, 11, 0, 1, 2, 3], // Oct-Apr
      'default': [10, 11, 0, 1, 2] // Oct-Feb
    };

    const region = this.getRegion(destination);
    const peaks = peakSeasons[region] || peakSeasons['default'];
    return peaks.includes(month);
  }

  /**
   * Get estimated booking window for best prices
   */
  getBestBookingWindow(dates: string[]): string {
    const firstDate = new Date(dates[0]);
    const today = new Date();
    const daysUntilTrip = Math.floor((firstDate.getTime() - today.getTime()) / (1000 * 3600 * 24));

    if (daysUntilTrip > 60) {
      return 'Book 45-60 days before travel for best flight prices';
    } else if (daysUntilTrip > 30) {
      return 'Good time to book - reasonable prices available';
    } else if (daysUntilTrip > 14) {
      return 'Prices may be rising - book soon';
    } else {
      return 'Last-minute booking - limited options, higher prices';
    }
  }

  // ===== PRIVATE METHODS =====

  private analyzePricingFactors(dates: string[]): {
    isFestival: boolean;
    isWeekend: boolean;
    isLongWeekend: boolean;
    isPeak: boolean;
    reasons: string[];
  } {
    const festivals = this.getFestivalsDuringTrip(dates);
    const hasWeekend = dates.some(d => this.isWeekend(d));
    const isLongWknd = this.isLongWeekend(dates);
    const reasons: string[] = [];

    if (festivals.length > 0) {
      reasons.push(`${festivals[0].name} festival period - expect ${Math.round((festivals[0].price_surge - 1) * 100)}% price increase`);
    }

    if (isLongWknd) {
      reasons.push('Long weekend - high demand, prices 30-40% higher');
    } else if (hasWeekend) {
      reasons.push('Weekend travel - 15-20% price premium');
    }

    return {
      isFestival: festivals.length > 0,
      isWeekend: hasWeekend,
      isLongWeekend: isLongWknd,
      isPeak: false, // Would check destination-specific peak season
      reasons
    };
  }

  private calculateSurgeMultiplier(factors: any): number {
    let multiplier = 1.0;

    if (factors.isFestival) multiplier *= 1.5;
    if (factors.isLongWeekend) multiplier *= 1.35;
    else if (factors.isWeekend) multiplier *= 1.2;
    if (factors.isPeak) multiplier *= 1.25;

    return Math.round(multiplier * 100) / 100; // Round to 2 decimals
  }

  private predictPriceTrend(dates: string[]): 'increasing' | 'stable' | 'decreasing' {
    const firstDate = new Date(dates[0]);
    const today = new Date();
    const daysUntilTrip = Math.floor((firstDate.getTime() - today.getTime()) / (1000 * 3600 * 24));

    if (daysUntilTrip < 14) return 'increasing';
    if (daysUntilTrip > 60) return 'stable';
    return 'increasing';
  }

  private generateBookingRecommendation(trend: string, factors: any): string {
    if (trend === 'increasing' && factors.isFestival) {
      return 'URGENT: Book immediately! Festival period pricing is rising rapidly.';
    }
    if (trend === 'increasing') {
      return 'Book soon - prices are trending upward.';
    }
    if (factors.isFestival) {
      return 'Festival period - book at least 30 days in advance for better rates.';
    }
    return 'Stable pricing - good time to book with flexible cancellation.';
  }

  private getRegion(destination: string): string {
    const regions: { [key: string]: string[] } = {
      'Goa': ['Goa', 'Panjim', 'Calangute'],
      'Kerala': ['Kerala', 'Kochi', 'Munnar', 'Alleppey', 'Kovalam'],
      'Rajasthan': ['Jaipur', 'Udaipur', 'Jodhpur', 'Jaisalmer'],
      'Himachal': ['Shimla', 'Manali', 'Dharamshala', 'Kullu'],
      'Kashmir': ['Srinagar', 'Gulmarg', 'Pahalgam'],
      'Northeast': ['Shillong', 'Gangtok', 'Tawang', 'Kaziranga']
    };

    for (const [region, cities] of Object.entries(regions)) {
      if (cities.some(city => destination.toLowerCase().includes(city.toLowerCase()))) {
        return region;
      }
    }

    return 'default';
  }
}
