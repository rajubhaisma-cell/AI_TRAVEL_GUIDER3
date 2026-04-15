import { Injectable } from '@angular/core';
import { CarOffer, CarSearchParams, CarBooking } from 'src/app/interfaces/car';

@Injectable({
  providedIn: 'root',
})
export class Carservice {
  // ─── CITIES (MAJOR INDIAN CITIES) ───────
  readonly cities: string[] = [
    'Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad',
    'Pune', 'Ahmedabad', 'Jaipur', 'Surat', 'Lucknow', 'Kanpur',
    'Nagpur', 'Indore', 'Thane', 'Bhopal', 'Visakhapatnam', 'Pimpri-Chinchwad',
    'Patna', 'Vadodara', 'Ghaziabad', 'Ludhiana', 'Agra', 'Nashik',
    'Faridabad', 'Meerut', 'Rajkot', 'Kalyan-Dombivali', 'Vasai-Virar',
    'Varanasi', 'Srinagar', 'Aurangabad', 'Dhanbad', 'Amritsar',
    'Navi Mumbai', 'Allahabad', 'Ranchi', 'Howrah', 'Coimbatore',
    'Jabalpur', 'Gwalior', 'Vijayawada', 'Jodhpur', 'Madurai',
    'Raipur', 'Kota', 'Guwahati', 'Chandigarh', 'Solapur', 'Goa',
    'Hubli', 'Mysore', 'Tiruchirappalli', 'Bareilly', 'Moradabad',
    'Mysuru', 'Tiruppur', 'Gurgaon', 'Aligarh', 'Jalandhar'
  ];

  // ─── CAR INVENTORY ─────────────────────────
  private carInventory: CarOffer[] = [];
  private nextCarId = 1;

  // ─── CAR TEMPLATES BY CATEGORY ────────────
  private carTemplates = {
    Hatchback: [
      { brand: 'Maruti Suzuki', model: 'Swift', seats: 5, luggage: 2, transmission: 'Manual' as const, fuelType: 'Petrol' as const },
      { brand: 'Maruti Suzuki', model: 'Baleno', seats: 5, luggage: 2, transmission: 'Automatic' as const, fuelType: 'Petrol' as const },
      { brand: 'Hyundai', model: 'i20', seats: 5, luggage: 2, transmission: 'Manual' as const, fuelType: 'Petrol' as const },
      { brand: 'Hyundai', model: 'Grand i10 Nios', seats: 5, luggage: 2, transmission: 'Automatic' as const, fuelType: 'Petrol' as const },
      { brand: 'Tata', model: 'Altroz', seats: 5, luggage: 2, transmission: 'Manual' as const, fuelType: 'Petrol' as const },
      { brand: 'Honda', model: 'Jazz', seats: 5, luggage: 2, transmission: 'Automatic' as const, fuelType: 'Petrol' as const },
    ],
    Sedan: [
      { brand: 'Honda', model: 'City', seats: 5, luggage: 3, transmission: 'Manual' as const, fuelType: 'Petrol' as const },
      { brand: 'Hyundai', model: 'Verna', seats: 5, luggage: 3, transmission: 'Automatic' as const, fuelType: 'Diesel' as const },
      { brand: 'Maruti Suzuki', model: 'Ciaz', seats: 5, luggage: 3, transmission: 'Manual' as const, fuelType: 'Petrol' as const },
      { brand: 'Skoda', model: 'Rapid', seats: 5, luggage: 3, transmission: 'Automatic' as const, fuelType: 'Petrol' as const },
      { brand: 'Volkswagen', model: 'Vento', seats: 5, luggage: 3, transmission: 'Manual' as const, fuelType: 'Diesel' as const },
      { brand: 'Toyota', model: 'Yaris', seats: 5, luggage: 3, transmission: 'Automatic' as const, fuelType: 'Petrol' as const },
    ],
    SUV: [
      { brand: 'Hyundai', model: 'Creta', seats: 5, luggage: 4, transmission: 'Automatic' as const, fuelType: 'Diesel' as const },
      { brand: 'Kia', model: 'Seltos', seats: 5, luggage: 4, transmission: 'Automatic' as const, fuelType: 'Petrol' as const },
      { brand: 'Mahindra', model: 'XUV700', seats: 7, luggage: 5, transmission: 'Automatic' as const, fuelType: 'Diesel' as const },
      { brand: 'Tata', model: 'Harrier', seats: 5, luggage: 4, transmission: 'Automatic' as const, fuelType: 'Diesel' as const },
      { brand: 'MG', model: 'Hector', seats: 5, luggage: 4, transmission: 'Automatic' as const, fuelType: 'Petrol' as const },
      { brand: 'Jeep', model: 'Compass', seats: 5, luggage: 4, transmission: 'Automatic' as const, fuelType: 'Diesel' as const },
      { brand: 'Mahindra', model: 'Scorpio', seats: 7, luggage: 5, transmission: 'Manual' as const, fuelType: 'Diesel' as const },
      { brand: 'Toyota', model: 'Fortuner', seats: 7, luggage: 5, transmission: 'Automatic' as const, fuelType: 'Diesel' as const },
    ],
    Luxury: [
      { brand: 'Mercedes-Benz', model: 'E-Class', seats: 5, luggage: 3, transmission: 'Automatic' as const, fuelType: 'Diesel' as const },
      { brand: 'BMW', model: '5 Series', seats: 5, luggage: 3, transmission: 'Automatic' as const, fuelType: 'Petrol' as const },
      { brand: 'Audi', model: 'A6', seats: 5, luggage: 3, transmission: 'Automatic' as const, fuelType: 'Diesel' as const },
      { brand: 'Mercedes-Benz', model: 'S-Class', seats: 5, luggage: 3, transmission: 'Automatic' as const, fuelType: 'Hybrid' as const },
      { brand: 'BMW', model: '7 Series', seats: 5, luggage: 3, transmission: 'Automatic' as const, fuelType: 'Petrol' as const },
      { brand: 'Jaguar', model: 'XF', seats: 5, luggage: 3, transmission: 'Automatic' as const, fuelType: 'Diesel' as const },
      { brand: 'Toyota', model: 'Camry', seats: 5, luggage: 3, transmission: 'Automatic' as const, fuelType: 'Hybrid' as const },
    ]
  };

  // ─── PRICING MULTIPLIERS BY CITY ──────────
  private cityPriceMultipliers: { [city: string]: number } = {
    'Mumbai': 1.3,
    'Delhi': 1.2,
    'Bangalore': 1.2,
    'Hyderabad': 1.1,
    'Chennai': 1.1,
    'Pune': 1.15,
    'Kolkata': 1.1,
    'Goa': 1.4,
    'Gurgaon': 1.25,
    'Chandigarh': 1.15,
  };

  constructor() {
    this.generateCarInventory();
  }

  // ─── GENERATE CAR INVENTORY ───────────────
  private generateCarInventory(): void {
    // Major cities get all car types
    const majorCities = ['Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Goa'];
    
    // Generate cars for each category
    Object.entries(this.carTemplates).forEach(([category, templates]) => {
      templates.forEach(template => {
        // Create multiple instances of each car in different cities
        majorCities.forEach(city => {
          this.carInventory.push(this.generateCar(category as any, template, [city]));
        });
        
        // Also create cars available in multiple cities (one-way options)
        const multiCityCombos = [
          ['Delhi', 'Jaipur', 'Agra'],
          ['Mumbai', 'Pune', 'Goa'],
          ['Bangalore', 'Chennai', 'Mysore'],
          ['Hyderabad', 'Vijayawada', 'Visakhapatnam'],
        ];
        
        multiCityCombos.forEach(combo => {
          this.carInventory.push(this.generateCar(category as any, template, combo));
        });
      });
    });
  }

  // ─── GENERATE SINGLE CAR ───────────────────
  private generateCar(
    category: 'Sedan' | 'SUV' | 'Hatchback' | 'Luxury',
    template: any,
    availableIn: string[]
  ): CarOffer {
    
    // Base pricing by category
    const basePrices = {
      'Hatchback': 1200,
      'Sedan': 1800,
      'SUV': 2500,
      'Luxury': 6000
    };

    // Calculate price with city multiplier
    const cityMultiplier = this.cityPriceMultipliers[availableIn[0]] || 1.0;
    const transmissionMultiplier = template.transmission === 'Automatic' ? 1.2 : 1.0;
    const basePrice = basePrices[category];
    const finalPrice = Math.round(basePrice * cityMultiplier * transmissionMultiplier * (0.9 + Math.random() * 0.2));

    // Features based on category
    const features = this.getFeaturesByCategory(category, template.transmission);

    // Rating
    const rating = +(3.8 + Math.random() * 1.2).toFixed(1);

    // Rental type availability
    const rentalType = category === 'Luxury' ? 'Both' : (Math.random() > 0.3 ? 'Both' : 'Self-Drive');

    const car: CarOffer = {
      id: this.nextCarId++,
      brand: template.brand,
      model: template.model,
      category,
      year: 2020 + Math.floor(Math.random() * 4), // 2020-2023
      seats: template.seats,
      luggage: template.luggage,
      transmission: template.transmission,
      fuelType: template.fuelType,
      ac: true, // All cars have AC
      pricePerDay: finalPrice,
      availableIn,
      rentalType: rentalType as any,
      features,
      rating,
      imageUrl: `assets/cars/${template.brand.toLowerCase()}-${template.model.toLowerCase()}.jpg`,
      kmLimit: category === 'Luxury' ? 200 : 300,
      extraKmCharge: category === 'Luxury' ? 20 : 10,
      securityDeposit: category === 'Luxury' ? 20000 : (category === 'SUV' ? 10000 : 5000)
    };

    return car;
  }

  // ─── GET FEATURES BY CATEGORY ──────────────
  private getFeaturesByCategory(category: string, transmission: string): string[] {
    const baseFeatures = ['GPS', 'Bluetooth'];
    
    if (transmission === 'Automatic') {
      baseFeatures.push('Auto Transmission');
    }

    switch (category) {
      case 'Hatchback':
        return [...baseFeatures, 'Fuel Efficient', 'Compact'];
      case 'Sedan':
        return [...baseFeatures, 'Spacious', 'Comfortable'];
      case 'SUV':
        return [...baseFeatures, 'Spacious', '4WD', 'High Ground Clearance'];
      case 'Luxury':
        return [...baseFeatures, 'Premium Interior', 'Advanced Safety', 'Sunroof', 'Leather Seats'];
      default:
        return baseFeatures;
    }
  }

  // ─── SEARCH CARS ────────────────────────────
  searchCars(params: CarSearchParams): CarOffer[] {
    return this.carInventory.filter(car => {
      // Check if car is available in pickup city
      const cityMatch = car.availableIn.includes(params.pickupCity);
      
      // Check category match
      const categoryMatch = params.carType === 'Any' || car.category === params.carType;
      
      // Check rental type match
      const rentalMatch = car.rentalType === 'Both' || car.rentalType === params.rentalType;

      return cityMatch && categoryMatch && rentalMatch;
    }).sort((a, b) => a.pricePerDay - b.pricePerDay); // Sort by price
  }

  // ─── GET ALL CITIES ─────────────────────────
  getAllCities(): string[] {
    return this.cities;
  }

  // ─── SEARCH CITY ────────────────────────────
  searchCity(query: string): string[] {
    const q = query.toLowerCase().trim();
    return this.cities.filter(city => 
      city.toLowerCase().includes(q)
    );
  }

  // ─── GET CAR BY ID ──────────────────────────
  getCarById(id: number): CarOffer | undefined {
    return this.carInventory.find(car => car.id === id);
  }

  // ─── GET POPULAR ROUTES ─────────────────────
  getPopularRoutes(): { from: string; to: string }[] {
    return [
      { from: 'Delhi', to: 'Jaipur' },
      { from: 'Mumbai', to: 'Pune' },
      { from: 'Bangalore', to: 'Chennai' },
      { from: 'Delhi', to: 'Agra' },
      { from: 'Mumbai', to: 'Goa' },
      { from: 'Bangalore', to: 'Mysore' },
      { from: 'Hyderabad', to: 'Vijayawada' },
      { from: 'Chennai', to: 'Bangalore' },
      { from: 'Delhi', to: 'Chandigarh' },
      { from: 'Pune', to: 'Goa' },
    ];
  }

  // ─── GET CARS BY CATEGORY ───────────────────
  getCarsByCategory(category: 'Sedan' | 'SUV' | 'Hatchback' | 'Luxury'): CarOffer[] {
    return this.carInventory.filter(car => car.category === category);
  }

  // ─── GET CARS BY CITY ───────────────────────
  getCarsByCity(city: string): CarOffer[] {
    return this.carInventory.filter(car => car.availableIn.includes(city));
  }

  // ─── GET CHEAPEST CAR ───────────────────────
  getCheapestCar(offers: CarOffer[]): CarOffer | undefined {
    if (!offers || offers.length === 0) return undefined;
    return offers.sort((a, b) => a.pricePerDay - b.pricePerDay)[0];
  }

  // ─── GET LUXURY CARS ────────────────────────
  getLuxuryCars(): CarOffer[] {
    return this.carInventory.filter(car => car.category === 'Luxury');
  }

  // ─── GET TOTAL CARS COUNT ───────────────────
  getTotalCarsCount(): number {
    return this.carInventory.length;
  }

  // ─── GET CARS WITH DRIVER ───────────────────
  getCarsWithDriver(): CarOffer[] {
    return this.carInventory.filter(car => 
      car.rentalType === 'With Driver' || car.rentalType === 'Both'
    );
  }

  // ─── GET SELF DRIVE CARS ────────────────────
  getSelfDriveCars(): CarOffer[] {
    return this.carInventory.filter(car => 
      car.rentalType === 'Self-Drive' || car.rentalType === 'Both'
    );
  }

  // ─── CALCULATE RENTAL PRICE ─────────────────
  calculateRentalPrice(car: CarOffer, days: number, extraKm: number = 0): number {
    const basePrice = car.pricePerDay * days;
    const extraKmPrice = extraKm * (car.extraKmCharge || 0);
    return basePrice + extraKmPrice;
  }
  
}
