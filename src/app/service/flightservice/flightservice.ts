// src/app/service/flight.service.ts

import { Injectable } from '@angular/core';
import {
  Airport,
  Airline,
  FlightOffer,
  FlightSearchParams,
  FlightClass,
  FlightBooking
} from 'src/app/interfaces/flight';

@Injectable({
  providedIn: 'root'
})
export class FlightService {

  // ─── AIRPORTS (COMPREHENSIVE LIST) ───────
  readonly airports: Airport[] = [
    // MAJOR METROS
    { code: 'DEL', name: 'Indira Gandhi International', city: 'Delhi', state: 'Delhi' },
    { code: 'BOM', name: 'Chhatrapati Shivaji Maharaj International', city: 'Mumbai', state: 'Maharashtra' },
    { code: 'BLR', name: 'Kempegowda International', city: 'Bangalore', state: 'Karnataka' },
    { code: 'CCU', name: 'Netaji Subhas Chandra Bose International', city: 'Kolkata', state: 'West Bengal' },
    { code: 'HYD', name: 'Rajiv Gandhi International', city: 'Hyderabad', state: 'Telangana' },
    
    // TAMIL NADU AIRPORTS (COMPLETE)
    { code: 'MAA', name: 'Chennai International Airport', city: 'Chennai', state: 'Tamil Nadu' },
    { code: 'CJB', name: 'Coimbatore International Airport', city: 'Coimbatore', state: 'Tamil Nadu' },
    { code: 'TRZ', name: 'Tiruchirappalli International Airport', city: 'Tiruchirappalli', state: 'Tamil Nadu' },
    { code: 'IXM', name: 'Madurai Airport', city: 'Madurai', state: 'Tamil Nadu' },
    { code: 'TCR', name: 'Tuticorin Airport', city: 'Tuticorin', state: 'Tamil Nadu' },
    { code: 'SXV', name: 'Salem Airport', city: 'Salem', state: 'Tamil Nadu' },
    { code: 'TJV', name: 'Thanjavur Air Force Station', city: 'Thanjavur', state: 'Tamil Nadu' },
    { code: 'NVY', name: 'Neyveli Airport', city: 'Neyveli', state: 'Tamil Nadu' },
    { code: 'PNY', name: 'Puducherry Airport', city: 'Puducherry', state: 'Tamil Nadu' },
    
    // OTHER MAJOR CITIES
    { code: 'AMD', name: 'Sardar Vallabhbhai Patel International', city: 'Ahmedabad', state: 'Gujarat' },
    { code: 'JAI', name: 'Jaipur International', city: 'Jaipur', state: 'Rajasthan' },
    { code: 'PUN', name: 'Pune International', city: 'Pune', state: 'Maharashtra' },
    { code: 'LUH', name: 'Chaudhary Charan Singh International', city: 'Lucknow', state: 'Uttar Pradesh' },
    { code: 'GOI', name: 'Dabolim Airport', city: 'Goa', state: 'Goa' },
    
    // KERALA AIRPORTS
    { code: 'COK', name: 'Cochin International Airport', city: 'Kochi', state: 'Kerala' },
    { code: 'TRV', name: 'Trivandrum International Airport', city: 'Thiruvananthapuram', state: 'Kerala' },
    { code: 'CCJ', name: 'Calicut International Airport', city: 'Kozhikode', state: 'Kerala' },
    { code: 'CNN', name: 'Kannur International Airport', city: 'Kannur', state: 'Kerala' },
    
    // KARNATAKA AIRPORTS
    { code: 'IXG', name: 'Belgaum Airport', city: 'Belgaum', state: 'Karnataka' },
    { code: 'HBX', name: 'Hubli Airport', city: 'Hubli', state: 'Karnataka' },
    { code: 'MYQ', name: 'Mysore Airport', city: 'Mysore', state: 'Karnataka' },
    { code: 'VGA', name: 'Vijayawada Airport', city: 'Vijayawada', state: 'Andhra Pradesh' },
    
    // NORTH EAST
    { code: 'IXB', name: 'Bagdogra International', city: 'Siliguri', state: 'West Bengal' },
    { code: 'GAU', name: 'Lokpriya Gopinath Bordoloi International', city: 'Guwahati', state: 'Assam' },
    { code: 'IMF', name: 'Imphal Airport', city: 'Imphal', state: 'Manipur' },
    
    // NORTH INDIA
    { code: 'SXR', name: 'Srinagar Airport', city: 'Srinagar', state: 'Jammu & Kashmir' },
    { code: 'IXL', name: 'Leh Ladakh Airport', city: 'Leh', state: 'Ladakh' },
    { code: 'IXC', name: 'Chandigarh Airport', city: 'Chandigarh', state: 'Chandigarh' },
    { code: 'ATQ', name: 'Sri Guru Ram Dass Jee International', city: 'Amritsar', state: 'Punjab' },
    
    // CENTRAL INDIA
    { code: 'NAG', name: 'Dr. Babasaheb Ambedkar International', city: 'Nagpur', state: 'Maharashtra' },
    { code: 'BHO', name: 'Raja Bhoj Airport', city: 'Bhopal', state: 'Madhya Pradesh' },
    { code: 'IDR', name: 'Devi Ahilya Bai Holkar Airport', city: 'Indore', state: 'Madhya Pradesh' },
    { code: 'RPR', name: 'Swami Vivekananda Airport', city: 'Raipur', state: 'Chhattisgarh' },
    
    // UTTAR PRADESH
    { code: 'GAY', name: 'Lal Bahadur Shastri Airport', city: 'Varanasi', state: 'Uttar Pradesh' },
    { code: 'KNU', name: 'Kanpur Airport', city: 'Kanpur', state: 'Uttar Pradesh' },
    { code: 'AGR', name: 'Agra Airport', city: 'Agra', state: 'Uttar Pradesh' },
    
    // RAJASTHAN
    { code: 'UDR', name: 'Maharana Pratap Airport', city: 'Udaipur', state: 'Rajasthan' },
    { code: 'JDH', name: 'Jodhpur Airport', city: 'Jodhpur', state: 'Rajasthan' },
    
    // EAST INDIA
    { code: 'BBI', name: 'Biju Patnaik International', city: 'Bhubaneswar', state: 'Odisha' },
    { code: 'PAT', name: 'Lok Nayak Jayaprakash Airport', city: 'Patna', state: 'Bihar' },
    { code: 'IXR', name: 'Birsa Munda Airport', city: 'Ranchi', state: 'Jharkhand' },
  ];

  // ─── AIRLINES ─────────────────────────────
  readonly airlines: Airline[] = [
    { id: 1, name: 'IndiGo', code: '6E', logo: 'assets/airlines/indigo.png' },
    { id: 2, name: 'Air India', code: 'AI', logo: 'assets/airlines/airindia.png' },
    { id: 3, name: 'SpiceJet', code: 'SG', logo: 'assets/airlines/spicejet.png' },
    { id: 4, name: 'Akasa Air', code: 'AS', logo: 'assets/airlines/akasa.png' },
    { id: 5, name: 'Vistara', code: 'UK', logo: 'assets/airlines/vistara.png' },
    { id: 6, name: 'Air India Express', code: 'IX', logo: 'assets/airlines/airindiaexpress.png' },
  ];

  // ─── FLIGHT TIMES AND DURATIONS TEMPLATES ─────
  private flightTemplates = {
    veryShort: { duration: '1h 15m', minutes: 75, priceMultiplier: 0.7 },
    short: { duration: '1h 45m', minutes: 105, priceMultiplier: 0.85 },
    medium: { duration: '2h 30m', minutes: 150, priceMultiplier: 1.0 },
    long: { duration: '3h 15m', minutes: 195, priceMultiplier: 1.2 },
    veryLong: { duration: '4h 30m', minutes: 270, priceMultiplier: 1.5 }
  };

  private timeSlots = [
    '05:00', '05:30', '06:00', '06:30', '07:00', '07:30', '08:00', '08:30',
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30',
    '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
    '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30',
    '21:00', '21:30', '22:00', '22:30', '23:00', '23:30'
  ];

  // ─── DUMMY FLIGHT OFFERS (GENERATED) ──────
  private flightOffers: FlightOffer[] = [];
  private nextFlightId = 1;

  constructor() {
    this.generateAllFlights();
  }

  // ─── GENERATE COMPREHENSIVE FLIGHT DATA ───
  private generateAllFlights(): void {
    const routeDistances = this.calculateRouteDistances();
    
    // Generate flights for each airport pair
    for (let i = 0; i < this.airports.length; i++) {
      for (let j = 0; j < this.airports.length; j++) {
        if (i !== j) {
          const from = this.airports[i];
          const to = this.airports[j];
          const distance = routeDistances[`${from.code}-${to.code}`] || this.estimateDistance(from, to);
          
          // Generate 2-6 flights per route depending on popularity
          const numFlights = this.getNumFlightsForRoute(from, to);
          
          for (let k = 0; k < numFlights; k++) {
            this.flightOffers.push(this.generateFlight(from, to, distance, k));
          }
        }
      }
    }
  }

  // ─── CALCULATE ROUTE DISTANCES ────────────
  private calculateRouteDistances(): { [key: string]: number } {
    const distances: { [key: string]: number } = {};
    
    // Major hub connections with Tamil Nadu airports
    const baseDistances = {
      // Major Metro to Tamil Nadu
      'DEL-MAA': 2180, 'DEL-CJB': 2300, 'DEL-TRZ': 2250, 'DEL-IXM': 2350,
      'DEL-TCR': 2500, 'DEL-SXV': 2400, 'BOM-MAA': 1340, 'BOM-CJB': 1450,
      'BOM-TRZ': 1280, 'BOM-IXM': 1270, 'BOM-TCR': 1400, 'BOM-SXV': 1500,
      'BLR-MAA': 350, 'BLR-CJB': 350, 'BLR-TRZ': 320, 'BLR-IXM': 380,
      'BLR-TCR': 450, 'BLR-SXV': 280, 'BLR-TJV': 360, 'BLR-NVY': 280,
      'CCU-MAA': 1670, 'CCU-CJB': 1850, 'CCU-TRZ': 1750, 'HYD-MAA': 630,
      'HYD-CJB': 650, 'HYD-TRZ': 550, 'HYD-IXM': 780, 'HYD-TCR': 850,
      
      // Within Tamil Nadu
      'MAA-CJB': 510, 'MAA-TRZ': 330, 'MAA-IXM': 160, 'MAA-TCR': 620,
      'MAA-SXV': 340, 'MAA-TJV': 310, 'MAA-NVY': 200, 'MAA-PNY': 150,
      'CJB-TRZ': 200, 'CJB-IXM': 180, 'CJB-TCR': 280, 'CJB-SXV': 160,
      'CJB-TJV': 220, 'TRZ-IXM': 130, 'TRZ-TCR': 180, 'TRZ-SXV': 150,
      'TRZ-TJV': 60, 'IXM-TCR': 120, 'IXM-SXV': 200, 'TCR-TJV': 150,
      
      // Tamil Nadu to Kerala
      'MAA-COK': 540, 'MAA-TRV': 700, 'MAA-CCJ': 480, 'MAA-CNN': 550,
      'CJB-COK': 120, 'CJB-TRV': 280, 'CJB-CCJ': 80, 'CJB-CNN': 150,
      'TRZ-COK': 150, 'TRZ-TRV': 320, 'IXM-COK': 180, 'IXM-TRV': 250,
      
      // Tamil Nadu to other states
      'MAA-GOI': 1050, 'CJB-GOI': 950, 'MAA-AMD': 1550, 'CJB-AMD': 1650,
      'MAA-PUN': 1180, 'CJB-PUN': 1080, 'MAA-JAI': 2100, 'MAA-LUH': 2050,
      'MAA-NAG': 1150, 'MAA-BBI': 1280, 'MAA-GAY': 1950, 'CJB-BLR': 350,
      
      // Other major routes
      'DEL-BOM': 1150, 'DEL-BLR': 2150, 'DEL-CCU': 1650, 'DEL-HYD': 1580,
      'DEL-AMD': 950, 'DEL-JAI': 280, 'DEL-PUN': 1420, 'DEL-LUH': 550,
      'DEL-GOI': 1850, 'BOM-BLR': 840, 'BOM-CCU': 2050, 'BOM-HYD': 710,
      'BOM-AMD': 530, 'BOM-JAI': 1150, 'BOM-PUN': 150, 'BOM-GOI': 440,
      'BLR-CCU': 1880, 'BLR-HYD': 570, 'BLR-GOI': 560, 'BLR-COK': 450,
      'BLR-TRV': 550, 'CCU-HYD': 1270, 'HYD-AMD': 1050, 'HYD-GOI': 650,
      'COK-TRV': 210, 'COK-CCJ': 120, 'TRV-CCJ': 280, 'AMD-JAI': 680,
      'AMD-PUN': 650, 'JAI-PUN': 1250, 'DEL-SXR': 670, 'DEL-IXL': 430,
      'DEL-IXC': 250, 'DEL-ATQ': 450, 'BOM-NAG': 680, 'DEL-BHO': 680,
      'DEL-IDR': 780, 'DEL-GAY': 820, 'DEL-AGR': 200, 'DEL-UDR': 650,
      'BOM-BBI': 1550, 'CCU-GAU': 1050, 'DEL-PAT': 980, 'CCU-PAT': 520,
    };
    
    // Fill in both directions
    for (const [key, value] of Object.entries(baseDistances)) {
      distances[key] = value;
      const [from, to] = key.split('-');
      distances[`${to}-${from}`] = value;
    }
    
    return distances;
  }

  // ─── ESTIMATE DISTANCE (for routes not in table) ───
  private estimateDistance(from: Airport, to: Airport): number {
    // Simple estimation based on state proximity
    if (from.state === to.state) {
      return 150 + Math.random() * 300; // 150-450km within state
    }
    
    // Neighboring states
    const neighbors: { [key: string]: string[] } = {
      'Tamil Nadu': ['Kerala', 'Karnataka', 'Andhra Pradesh'],
      'Kerala': ['Tamil Nadu', 'Karnataka'],
      'Karnataka': ['Tamil Nadu', 'Kerala', 'Maharashtra', 'Andhra Pradesh', 'Telangana'],
      'Maharashtra': ['Karnataka', 'Gujarat', 'Madhya Pradesh', 'Chhattisgarh'],
    };
    
    if (neighbors[from.state]?.includes(to.state) || neighbors[to.state]?.includes(from.state)) {
      return 400 + Math.random() * 600; // 400-1000km for neighbors
    }
    
    // Default for distant states
    return 1200 + Math.random() * 1000; // 1200-2200km
  }

  // ─── GET NUMBER OF FLIGHTS FOR ROUTE ──────
  private getNumFlightsForRoute(from: Airport, to: Airport): number {
    const majorCities = ['DEL', 'BOM', 'BLR', 'MAA', 'HYD', 'CCU'];
    const tamilNaduHubs = ['MAA', 'CJB', 'TRZ', 'IXM'];
    const popularRoutes = ['GOI', 'AMD', 'PUN', 'JAI', 'COK', 'TRV'];
    
    // Major to major: 6 flights
    if (majorCities.includes(from.code) && majorCities.includes(to.code)) {
      return 6;
    }
    
    // Tamil Nadu hubs to major cities: 5 flights
    if ((tamilNaduHubs.includes(from.code) && majorCities.includes(to.code)) ||
        (majorCities.includes(from.code) && tamilNaduHubs.includes(to.code))) {
      return 5;
    }
    
    // Within Tamil Nadu: 4 flights
    if (from.state === 'Tamil Nadu' && to.state === 'Tamil Nadu') {
      return 4;
    }
    
    // One major city: 4 flights
    if (majorCities.includes(from.code) || majorCities.includes(to.code)) {
      return 4;
    }
    
    // Popular destinations: 3 flights
    if (popularRoutes.includes(from.code) || popularRoutes.includes(to.code)) {
      return 3;
    }
    
    // Other routes: 2 flights
    return 2;
  }

  // ─── GET FLIGHT TEMPLATE BY DISTANCE ──────
  private getFlightTemplate(distance: number): any {
    if (distance < 400) return this.flightTemplates.veryShort;
    if (distance < 800) return this.flightTemplates.short;
    if (distance < 1500) return this.flightTemplates.medium;
    if (distance < 2200) return this.flightTemplates.long;
    return this.flightTemplates.veryLong;
  }

  // ─── GENERATE SINGLE FLIGHT ───────────────
  private generateFlight(from: Airport, to: Airport, distance: number, index: number): FlightOffer {
    const template = this.getFlightTemplate(distance);
    const airline = this.airlines[index % this.airlines.length];
    const basePrice = 2000 + (distance * 1.5);
    
    // Vary departure times throughout the day
    const departureTime = this.timeSlots[Math.floor(index * 38 / 6) % this.timeSlots.length];
    const arrivalTime = this.calculateArrivalTime(departureTime, template.minutes);
    
    const flightNumber = `${airline.code}-${Math.floor(100 + Math.random() * 900)}`;
    
    // Calculate prices with some variation
    const priceVariation = 0.85 + (Math.random() * 0.3);
    const economyPrice = Math.round(basePrice * template.priceMultiplier * priceVariation);
    const premiumEconomyPrice = Math.round(economyPrice * 1.75);
    const businessPrice = Math.round(economyPrice * 2.8);
    const firstPrice = Math.round(economyPrice * 4.5);
    const taxes = Math.round(economyPrice * 0.15);
    const baseFare = economyPrice - taxes;
    
    // Seat availability varies
    const economySeats = 8 + Math.floor(Math.random() * 20);
    const premiumSeats = 3 + Math.floor(Math.random() * 8);
    const businessSeats = 1 + Math.floor(Math.random() * 5);
    const firstSeats = Math.floor(Math.random() * 3);
    
    const refundable = index % 3 !== 0;
    
    const flight: FlightOffer = {
      id: this.nextFlightId++,
      legs: [
        {
          flightNumber,
          airline,
          departureAirport: from,
          arrivalAirport: to,
          departureTime,
          arrivalTime,
          duration: template.duration
        }
      ],
      totalDuration: template.duration,
      price: {
        economy: economyPrice,
        premiumEconomy: premiumEconomyPrice,
        business: businessPrice,
        first: firstPrice,
        taxes,
        baseFare
      },
      classes: [
        {
          type: 'Economy',
          price: economyPrice,
          seatsLeft: economySeats,
          includes: this.getEconomyIncludes(airline.name)
        },
        {
          type: 'Premium Economy',
          price: premiumEconomyPrice,
          seatsLeft: premiumSeats,
          includes: this.getPremiumEconomyIncludes(airline.name)
        },
        {
          type: 'Business',
          price: businessPrice,
          seatsLeft: businessSeats,
          includes: this.getBusinessIncludes(airline.name)
        },
        {
          type: 'First',
          price: firstPrice,
          seatsLeft: firstSeats,
          includes: this.getFirstIncludes(airline.name)
        }
      ],
      availableSeats: economySeats + premiumSeats + businessSeats + firstSeats,
      refundable,
      date: '2026-02-10'
    };
    
    return flight;
  }

  // ─── CALCULATE ARRIVAL TIME ───────────────
  private calculateArrivalTime(departureTime: string, durationMinutes: number): string {
    const [hours, minutes] = departureTime.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes + durationMinutes;
    const arrivalHours = Math.floor(totalMinutes / 60) % 24;
    const arrivalMinutes = totalMinutes % 60;
    return `${String(arrivalHours).padStart(2, '0')}:${String(arrivalMinutes).padStart(2, '0')}`;
  }

  // ─── GET INCLUDES BY CLASS AND AIRLINE ────
  private getEconomyIncludes(airlineName: string): string[] {
    const baseIncludes = ['Carry-on bag', 'Snacks'];
    if (airlineName === 'Air India' || airlineName === 'Vistara') {
      baseIncludes.push('Checked bag 15kg', 'Meal');
    }
    return baseIncludes;
  }

  private getPremiumEconomyIncludes(airlineName: string): string[] {
    const includes = ['Carry-on bag', 'Checked bag 23kg', 'Snacks', 'Extra legroom'];
    if (airlineName === 'Air India' || airlineName === 'Vistara') {
      includes.push('Meal', 'Priority boarding');
    }
    return includes;
  }

  private getBusinessIncludes(airlineName: string): string[] {
    const includes = ['Carry-on bag', 'Checked bag 32kg', 'Meal', 'Lounge access', 'Priority boarding'];
    if (airlineName === 'Air India' || airlineName === 'Vistara') {
      includes.push('Flat bed', 'Gourmet meal');
    }
    return includes;
  }

  private getFirstIncludes(airlineName: string): string[] {
    const includes = ['All Business perks', 'Private suite', 'Gourmet meal'];
    if (airlineName === 'Air India' || airlineName === 'Vistara') {
      includes.push('Spa voucher', 'Driver service', 'Premium amenity kit');
    }
    return includes;
  }

  // ─── GET ALL AIRPORTS ───────────────────
  getAllAirports(): Airport[] {
    return this.airports;
  }

  // ─── GET TAMIL NADU AIRPORTS ────────────
  getTamilNaduAirports(): Airport[] {
    return this.airports.filter(a => a.state === 'Tamil Nadu');
  }

  // ─── SEARCH AIRPORT BY CITY NAME ────────
  searchAirport(query: string): Airport[] {
    const q = query.toLowerCase().trim();
    return this.airports.filter(a =>
      a.city.toLowerCase().includes(q) ||
      a.code.toLowerCase().includes(q) ||
      a.name.toLowerCase().includes(q) ||
      a.state.toLowerCase().includes(q)
    );
  }

  // ─── GET AIRPORT BY CODE ────────────────
  getAirportByCode(code: string): Airport | undefined {
    return this.airports.find(a => a.code === code);
  }

  // ─── GET AIRPORTS BY STATE ──────────────
  getAirportsByState(state: string): Airport[] {
    return this.airports.filter(a => a.state === state);
  }

  // ─── GET ALL AIRLINES ───────────────────
  getAllAirlines(): Airline[] {
    return this.airlines;
  }

  // ─── SEARCH FLIGHTS ─────────────────────
  searchFlights(params: FlightSearchParams): FlightOffer[] {
    return this.flightOffers.filter(offer => {
      const firstLeg = offer.legs[0];
      const lastLeg = offer.legs[offer.legs.length - 1];

      const fromMatch = firstLeg.departureAirport.code === params.from?.code;
      const toMatch = lastLeg.arrivalAirport.code === params.to?.code;
      const hasClass = offer.classes.some(c => c.type === params.classType && c.seatsLeft >= params.passengers);

      return fromMatch && toMatch && hasClass;
    });
  }

  // ─── GET FLIGHT BY ID ───────────────────
  getFlightById(id: number): FlightOffer | undefined {
    return this.flightOffers.find(f => f.id === id);
  }

  // ─── GET PRICE FOR SELECTED CLASS ───────
  getPriceForClass(offer: FlightOffer, classType: string): number {
    const cls = offer.classes.find(c => c.type === classType);
    return cls ? cls.price : 0;
  }

  // ─── GET INCLUDES FOR SELECTED CLASS ────
  getIncludesForClass(offer: FlightOffer, classType: string): string[] {
    const cls = offer.classes.find(c => c.type === classType);
    return cls ? cls.includes : [];
  }

  // ─── GET POPULAR ROUTES ─────────────────
  getPopularRoutes(): { from: Airport; to: Airport }[] {
    return [
      // Major metro routes
      { from: this.getAirportByCode('DEL')!, to: this.getAirportByCode('BOM')! },
      { from: this.getAirportByCode('BOM')!, to: this.getAirportByCode('DEL')! },
      { from: this.getAirportByCode('DEL')!, to: this.getAirportByCode('BLR')! },
      { from: this.getAirportByCode('BLR')!, to: this.getAirportByCode('DEL')! },
      
      // Tamil Nadu popular routes
      { from: this.getAirportByCode('MAA')!, to: this.getAirportByCode('BLR')! },
      { from: this.getAirportByCode('BLR')!, to: this.getAirportByCode('MAA')! },
      { from: this.getAirportByCode('MAA')!, to: this.getAirportByCode('DEL')! },
      { from: this.getAirportByCode('CJB')!, to: this.getAirportByCode('BLR')! },
      { from: this.getAirportByCode('MAA')!, to: this.getAirportByCode('COK')! },
      { from: this.getAirportByCode('MAA')!, to: this.getAirportByCode('HYD')! },
    ];
  }

  // ─── GET CHEAPEST FLIGHT ────────────────
  getCheapestFlight(offers: FlightOffer[], classType: string): FlightOffer | undefined {
    if (!offers || offers.length === 0) return undefined;
    return offers.sort((a, b) => {
      return this.getPriceForClass(a, classType) - this.getPriceForClass(b, classType);
    })[0];
  }

  // ─── GET FASTEST FLIGHT ─────────────────
  getFastestFlight(offers: FlightOffer[]): FlightOffer | undefined {
    if (!offers || offers.length === 0) return undefined;
    return offers.sort((a, b) => {
      const timeA = this.parseDuration(a.totalDuration);
      const timeB = this.parseDuration(b.totalDuration);
      return timeA - timeB;
    })[0];
  }

  // ─── PARSE DURATION ─────────────────────
  private parseDuration(duration: string): number {
    const match = duration.match(/(\d+)h\s*(\d+)m/);
    if (match) {
      return parseInt(match[1]) * 60 + parseInt(match[2]);
    }
    return 0;
  }

  // ─── GET TOTAL FLIGHTS COUNT ────────────
  getTotalFlightsCount(): number {
    return this.flightOffers.length;
  }

  // ─── GET FLIGHTS BY DATE ────────────────
  getFlightsByDate(date: string): FlightOffer[] {
    return this.flightOffers.filter(f => f.date === date);
  }

  // ─── GET FLIGHTS BY AIRLINE ─────────────
  getFlightsByAirline(airlineCode: string): FlightOffer[] {
    return this.flightOffers.filter(f => 
      f.legs.some(leg => leg.airline.code === airlineCode)
    );
  }
}