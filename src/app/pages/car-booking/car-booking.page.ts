import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton,
  IonItem, IonInput, IonButton, IonIcon, IonCard, IonCardHeader,
  IonCardTitle, IonCardContent, IonBadge, IonSpinner
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  send, carSportOutline, peopleOutline, bagOutline,
  speedometerOutline, snowOutline, refreshOutline, checkmarkCircleOutline,
  locationOutline, starOutline, calendarOutline, checkmarkCircle, addCircleOutline
} from 'ionicons/icons';
import { Carservice } from 'src/app/service/carservice/carservice';
import { CarOffer, CarSearchParams } from 'src/app/interfaces/car';

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

@Component({
  selector: 'app-car-booking',
  templateUrl: './car-booking.page.html',
  styleUrls: ['./car-booking.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton,
    IonItem, IonInput, IonButton, IonIcon, IonCard, IonCardHeader,
    IonCardTitle, IonCardContent, IonBadge, 
  ]
})
export class CarBookingPage implements OnInit {

  userMessage: string = '';
  messages: ChatMessage[] = [];
  isLoading: boolean = false;
  carResults: CarOffer[] = [];
  showResults: boolean = false;

  // Search state
  searchParams: CarSearchParams = {
    pickupCity: '',
    dropoffCity: '',
    pickupDate: '',
    dropoffDate: '',
    carType: 'Any',
    rentalType: 'Self-Drive'
  };

  // track steps
  currentStep: 'pickup' | 'dropoff' | 'pickupDate' | 'dropoffDate' | 'carType' | 'rentalType' | 'searching' | 'done' | 'confirm' = 'pickup';
  
  selectedCar: CarOffer | null = null;
  bookingConfirmed: boolean = false;
  bookingReference: string = '';

  constructor(
    private carService: Carservice
  ) {
    addIcons({
      send, carSportOutline, peopleOutline, bagOutline,
      speedometerOutline, snowOutline, refreshOutline, checkmarkCircleOutline,
      locationOutline, starOutline, calendarOutline, checkmarkCircle, addCircleOutline
    });
  }

  ngOnInit() {
    this.messages.push({
      role: 'assistant',
      content: '🚗 Hi! Welcome to AI Car Rental! Where would you like to pick up your car?',
      timestamp: new Date()
    });
  }

  // ─── SEND MESSAGE ───────────────────────
  async sendMessage() {
    if (!this.userMessage.trim() || this.isLoading || this.showResults) return;

    const userMsg = this.userMessage.trim();
    this.messages.push({ role: 'user', content: userMsg, timestamp: new Date() });
    this.userMessage = '';
    this.isLoading = true;

    try {
      await this.processUserInput(userMsg);
    } catch (err) {
      this.messages.push({
        role: 'assistant',
        content: '⚠️ Something went wrong. Please try again.',
        timestamp: new Date()
      });
    } finally {
      this.isLoading = false;
      setTimeout(() => this.scrollToBottom(), 150);
    }
  }

  // ─── PROCESS INPUT STEP BY STEP ─────────
  private async processUserInput(input: string) {
    switch (this.currentStep) {
      case 'pickup':
        await this.handlePickup(input);
        break;
      case 'dropoff':
        await this.handleDropoff(input);
        break;
      case 'pickupDate':
        await this.handlePickupDate(input);
        break;
      case 'dropoffDate':
        await this.handleDropoffDate(input);
        break;
      case 'carType':
        await this.handleCarType(input);
        break;
      case 'rentalType':
        await this.handleRentalType(input);
        break;
      case 'confirm':
        await this.handleConfirmation(input);
        break;
    }
  }

  // ─── STEP: PICKUP ─────────────────────────
  private async handlePickup(input: string) {
    const cities = this.carService.searchCity(input);
    if (cities.length > 0) {
      this.searchParams.pickupCity = cities[0];
      this.messages.push({
        role: 'assistant',
        content: `Great! ✅ Pickup location set to ${cities[0]}. Where would you like to drop off?`,
        timestamp: new Date()
      });
      this.currentStep = 'dropoff';
    } else {
      this.messages.push({
        role: 'assistant',
        content: `😕 I couldn't find that city. Try cities like Delhi, Mumbai, Chennai, Bangalore, Kolkata, Hyderabad, Pune, or Goa.`,
        timestamp: new Date()
      });
    }
  }

  // ─── STEP: DROPOFF ───────────────────────────
  private async handleDropoff(input: string) {
    const cities = this.carService.searchCity(input);
    if (cities.length > 0) {
      this.searchParams.dropoffCity = cities[0];
      this.messages.push({
        role: 'assistant',
        content: `Perfect! ✅ ${this.searchParams.pickupCity} → ${cities[0]}. When would you like to pick up? (e.g. Feb 10, 2026)`,
        timestamp: new Date()
      });
      this.currentStep = 'pickupDate';
    } else {
      this.messages.push({
        role: 'assistant',
        content: `😕 City not found. Try: Delhi, Mumbai, Chennai, Bangalore, Kolkata, Hyderabad, Pune, or Goa.`,
        timestamp: new Date()
      });
    }
  }

  // ─── STEP: PICKUP DATE ─────────────────────────
  private async handlePickupDate(input: string) {
    this.searchParams.pickupDate = input;
    this.messages.push({
      role: 'assistant',
      content: `📅 Pickup date noted! When would you like to drop off? (e.g. Feb 15, 2026)`,
      timestamp: new Date()
    });
    this.currentStep = 'dropoffDate';
  }

  // ─── STEP: DROPOFF DATE ─────────────────────────
  private async handleDropoffDate(input: string) {
    this.searchParams.dropoffDate = input;
    this.messages.push({
      role: 'assistant',
      content: `📅 Dropoff date noted! What type of car would you prefer?\n• Sedan\n• SUV\n• Hatchback\n• Luxury\n• Any`,
      timestamp: new Date()
    });
    this.currentStep = 'carType';
  }

  // ─── STEP: CAR TYPE ────────────────────────
  private async handleCarType(input: string) {
    const lower = input.toLowerCase();
    let carType: 'Sedan' | 'SUV' | 'Hatchback' | 'Luxury' | 'Any' | null = null;

    if (lower.includes('sedan')) carType = 'Sedan';
    else if (lower.includes('suv')) carType = 'SUV';
    else if (lower.includes('hatchback') || lower.includes('hatch')) carType = 'Hatchback';
    else if (lower.includes('luxury') || lower.includes('premium')) carType = 'Luxury';
    else if (lower.includes('any') || lower.includes('all')) carType = 'Any';

    if (carType) {
      this.searchParams.carType = carType;
      this.messages.push({
        role: 'assistant',
        content: `🚙 ${carType} selected. Would you prefer Self-Drive or With Driver?`,
        timestamp: new Date()
      });
      this.currentStep = 'rentalType';
    } else {
      this.messages.push({
        role: 'assistant',
        content: `Please pick one: Sedan, SUV, Hatchback, Luxury, or Any.`,
        timestamp: new Date()
      });
    }
  }

  // ─── STEP: RENTAL TYPE ────────────────────────
  private async handleRentalType(input: string) {
    const lower = input.toLowerCase();
    let rentalType: 'Self-Drive' | 'With Driver' | null = null;

    if (lower.includes('self') || lower.includes('drive myself')) rentalType = 'Self-Drive';
    else if (lower.includes('driver') || lower.includes('chauffeur')) rentalType = 'With Driver';

    if (rentalType) {
      this.searchParams.rentalType = rentalType;
      this.messages.push({
        role: 'assistant',
        content: `👤 ${rentalType} selected. Searching available cars...`,
        timestamp: new Date()
      });
      this.currentStep = 'searching';
      await this.runSearch();
    } else {
      this.messages.push({
        role: 'assistant',
        content: `Please choose: Self-Drive or With Driver.`,
        timestamp: new Date()
      });
    }
  }

  // ─── RUN SEARCH ─────────────────────────
  private async runSearch() {
    setTimeout(() => {
      this.carResults = this.carService.searchCars(this.searchParams);

      if (this.carResults.length > 0) {
        this.showResults = true;
        this.messages.push({
          role: 'assistant',
          content: `✅ Found ${this.carResults.length} car(s)! Starting from ₹${this.carResults[0].pricePerDay}/day. Pick one below! 👇`,
          timestamp: new Date()
        });
      } else {
        this.messages.push({
          role: 'assistant',
          content: `😔 No cars found for your search. Tap "New Search" to try different criteria!`,
          timestamp: new Date()
        });
      }
      this.currentStep = 'done';
      setTimeout(() => this.scrollToBottom(), 200);
    }, 1500);
  }

  // ─── SELECT CAR ──────────────────────
  selectCar(car: CarOffer) {
    const days = this.calculateDays();
    const totalPrice = car.pricePerDay * days;
    
    this.selectedCar = car;
    this.messages.push({
      role: 'assistant',
      content: `🎉 Great choice! ${car.brand} ${car.model}\n💰 Total: ₹${totalPrice} (${days} day${days > 1 ? 's' : ''})\n✅ Includes: ${car.features.join(', ')}\n⭐ Rating: ${car.rating}/5\n\n📋 Booking Summary:\n• Pickup: ${this.searchParams.pickupCity} on ${this.searchParams.pickupDate}\n• Dropoff: ${this.searchParams.dropoffCity} on ${this.searchParams.dropoffDate}\n• Security Deposit: ₹${car.securityDeposit}\n\nType "confirm" to complete your booking!`,
      timestamp: new Date()
    });
    this.showResults = false;
    this.currentStep = 'confirm';
    setTimeout(() => this.scrollToBottom(), 150);
  }

  // ─── STEP: CONFIRMATION ──────────────────
  private async handleConfirmation(input: string) {
    const lower = input.toLowerCase();
    
    if (lower.includes('confirm') || lower.includes('yes') || lower.includes('book')) {
      // Generate booking reference
      this.bookingReference = this.generateBookingReference();
      this.bookingConfirmed = true;
      
      const days = this.calculateDays();
      const totalPrice = this.selectedCar!.pricePerDay * days;
      
      this.messages.push({
        role: 'system',
        content: '🎊 Processing your booking...',
        timestamp: new Date()
      });
      
      setTimeout(() => {
        this.messages.push({
          role: 'assistant',
          content: `✅ BOOKING CONFIRMED! 🎉\n\n📝 Booking Reference: ${this.bookingReference}\n🚗 Car: ${this.selectedCar!.brand} ${this.selectedCar!.model}\n📍 Pickup: ${this.searchParams.pickupCity}\n📅 Date: ${this.searchParams.pickupDate}\n⏰ Time: 10:00 AM\n💵 Total Paid: ₹${totalPrice}\n💳 Security Deposit: ₹${this.selectedCar!.securityDeposit} (Refundable)\n\n📧 Confirmation email sent!\n📱 You'll receive pickup details via SMS.\n\n✨ Thank you for choosing us! Have a great trip! 🚗✨`,
          timestamp: new Date()
        });
        this.currentStep = 'done';
        setTimeout(() => this.scrollToBottom(), 150);
      }, 1500);
      
    } else if (lower.includes('cancel') || lower.includes('no')) {
      this.messages.push({
        role: 'assistant',
        content: '❌ Booking cancelled. Would you like to search for different cars? Type "yes" to start a new search.',
        timestamp: new Date()
      });
      this.selectedCar = null;
      this.currentStep = 'done';
    } else {
      this.messages.push({
        role: 'assistant',
        content: 'Please type "confirm" to complete booking or "cancel" to go back.',
        timestamp: new Date()
      });
    }
  }

  // ─── GENERATE BOOKING REFERENCE ──────────
  private generateBookingReference(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let reference = 'CAR';
    for (let i = 0; i < 8; i++) {
      reference += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return reference;
  }

  // ─── CALCULATE DAYS ─────────────────────
  calculateDays(): number {
    // Simple calculation - in real app parse dates properly
    return 3; // Default 3 days
  }

  // ─── RESET ──────────────────────────────
  resetBooking() {
    this.messages = [{
      role: 'assistant',
      content: '🚗 Hi! Welcome to AI Car Rental! Where would you like to pick up your car?',
      timestamp: new Date()
    }];
    this.carResults = [];
    this.showResults = false;
    this.currentStep = 'pickup';
    this.selectedCar = null;
    this.bookingConfirmed = false;
    this.bookingReference = '';
    this.searchParams = { 
      pickupCity: '', 
      dropoffCity: '', 
      pickupDate: '', 
      dropoffDate: '', 
      carType: 'Any', 
      rentalType: 'Self-Drive' 
    };
  }

  // ─── QUICK SELECT (chips) ───────────────
  quickSelect(value: string) {
    this.userMessage = value;
    this.sendMessage();
  }

  // ─── SUGGESTIONS based on step ──────────
  get suggestions(): string[] {
    switch (this.currentStep) {
      case 'pickup':
        return ['Delhi', 'Mumbai', 'Bangalore', 'Chennai'];
      case 'dropoff':
        return this.carService.getAllCities()
          .filter(c => c !== this.searchParams.pickupCity)
          .slice(0, 4);
      case 'pickupDate':
        return ['Feb 10, 2026', 'Feb 12, 2026', 'Feb 15, 2026'];
      case 'dropoffDate':
        return ['Feb 13, 2026', 'Feb 15, 2026', 'Feb 20, 2026'];
      case 'carType':
        return ['Sedan', 'SUV', 'Hatchback', 'Luxury', 'Any'];
      case 'rentalType':
        return ['Self-Drive', 'With Driver'];
      case 'confirm':
        return ['Confirm', 'Cancel'];
      default:
        return [];
    }
  }

  // ─── POPULAR ROUTES ─────────────────────
  get popularRoutes() {
    return this.carService.getPopularRoutes();
  }

  // ─── HELPERS ────────────────────────────
  private scrollToBottom() {
    const content = document.querySelector('ion-content');
    content?.scrollToBottom(300);
  }

  getBookingSummary(): string {
    const parts: string[] = [];
    if (this.searchParams.pickupCity) parts.push(this.searchParams.pickupCity);
    if (this.searchParams.dropoffCity) parts.push(this.searchParams.dropoffCity);
    if (this.searchParams.pickupDate) parts.push(this.searchParams.pickupDate);
    if (this.searchParams.dropoffDate) parts.push(`to ${this.searchParams.dropoffDate}`);
    if (this.searchParams.carType && this.searchParams.carType !== 'Any') parts.push(this.searchParams.carType);
    if (this.searchParams.rentalType) parts.push(this.searchParams.rentalType);
    return parts.join(' • ');
  }
}