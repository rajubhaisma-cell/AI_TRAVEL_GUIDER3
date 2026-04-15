import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OsmService } from 'src/app/service/osm/osm';
import { BookingStoreService } from 'src/app/service/BookingStore/booking-store';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonCard, IonCardContent,
  IonCardHeader, IonCardTitle, IonNote, IonBadge, IonIcon, IonSpinner,
  IonButton, IonRange, IonButtons, IonBackButton, IonInput, IonSelect,
  IonSelectOption, IonLabel, IonItem
} from '@ionic/angular/standalone';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { Api } from 'src/app/service/api/api';
import { TransportationService } from 'src/app/service/TransportationService/transportation-service';
import { TransportOption, Passenger, BookingDetails } from 'src/app/interfaces/travel';
import { addIcons } from 'ionicons';
import {
  trainOutline, airplaneOutline, busOutline, locationOutline,
  checkmarkCircleOutline, alertCircleOutline, flashOutline,
  walletOutline, openOutline, swapVerticalOutline, sunnyOutline,
  cashOutline, businessOutline, listOutline, refreshOutline, timeOutline,
  calendarOutline, arrowForwardOutline, cardOutline, phonePortraitOutline,
  globeOutline, logoGoogle, closeOutline, checkmarkDoneOutline,
  arrowBackOutline, swapHorizontalOutline, homeOutline, peopleOutline
} from 'ionicons/icons';

// ─── Interfaces ───────────────────────────────────────────────────────────────

interface TransportBundle {
  trains: TransportOption[];
  flights: TransportOption[];
  buses: TransportOption[];
  recommended: TransportOption;
}

// NEW: Extra passenger only needs name & age
interface ExtraPassenger {
  name: string;
  age: number;
}

type BookingStep = 'passenger' | 'seat' | 'payment' | 'confirmation';
type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'wallet';

// ─── Component ────────────────────────────────────────────────────────────────

@Component({
  selector: 'app-transportation',
  templateUrl: './transportation.page.html',
  styleUrls: ['./transportation.page.scss'],
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar,
    CommonModule, FormsModule,
    IonCard, IonCardContent, IonCardTitle, IonCardHeader,
    IonNote, IonBadge, IonIcon, IonSpinner, IonButton,
    IonRange, IonButtons, IonBackButton, 
   
  ],
})
export class TransportationPage implements OnInit, OnDestroy {

  // ─── Transport State ──────────────────────────────────────────────────────
  transportBundle: TransportBundle | null = null;
  transportLoading: boolean = false;
  activeTransportTab: 'recommended' | 'flights' | 'trains' | 'buses' = 'recommended';

  journeyFrom: string = '';
  journeyTo: string   = '';
  journeyDate: string = '';
  private gpsFrom: string = '';

  // ─── Sorting & Filtering ──────────────────────────────────────────────────
  sortBy: 'price' | 'duration' | 'departure' = 'price';
  filters = {
    priceRange: { min: 0, max: 100000 },
    timeWindow: 'all' as 'all' | 'morning' | 'afternoon' | 'evening' | 'night',
    selectedOperators: [] as string[]
  };
  displayLimit: number = 10;

  // ─── Booking State ────────────────────────────────────────────────────────
  showBookingSheet: boolean              = false;
  bookingStep: BookingStep               = 'passenger';
  selectedOption: TransportOption | null = null;
  bookingProcessing: boolean             = false;
  completedBooking: BookingDetails | null = null;

  // Return journey
  showReturnPrompt: boolean  = false;
  isReturnJourney: boolean   = false;
  returnBookingDone: boolean = false;

  // ─── Passenger Form ───────────────────────────────────────────────────────
  // NEW: passenger count (1–10)
  passengerCount: number = 1;
  // Primary passenger — full details
  passenger: Passenger = { name: '', age: 0, gender: 'Male', seatPreference: '' };
  contactPhone: string = '';
  contactEmail: string = '';
  // NEW: extra passengers (count - 1) — only name & age
  extraPassengers: ExtraPassenger[] = [];

  // ─── Seat Selection ───────────────────────────────────────────────────────
  // NEW: array of selected seats (one per passenger)
  selectedSeats: string[] = [];
  selectedCoach: string   = '';

  // ─── Payment ──────────────────────────────────────────────────────────────
  paymentMethod: PaymentMethod = 'upi';
  upiId: string          = '';
  cardNumber: string     = '';
  cardExpiry: string     = '';
  cardCvv: string        = '';
  cardName: string       = '';
  selectedBank: string   = '';
  selectedWallet: string = '';

  // Helper array for passenger count selector (1–10)
  readonly passengerCountOptions: number[] = [1,2,3,4,5,6,7,8,9,10];

  private subscription!: Subscription;

  constructor(
    private travelservice: Api,
    private transportService: TransportationService,
    private bookingStore: BookingStoreService,
    private osmService: OsmService,
    private router: Router
  ) {
    addIcons({
      trainOutline, airplaneOutline, busOutline, locationOutline,
      checkmarkCircleOutline, alertCircleOutline, flashOutline,
      walletOutline, openOutline, swapVerticalOutline, sunnyOutline,
      cashOutline, businessOutline, listOutline, refreshOutline, timeOutline,
      calendarOutline, arrowForwardOutline, cardOutline, phonePortraitOutline,
      globeOutline, logoGoogle, closeOutline, checkmarkDoneOutline,
      arrowBackOutline, swapHorizontalOutline, homeOutline, peopleOutline
    });
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  ngOnInit() {
    this.subscription = this.travelservice.currentData.subscribe(data => {
      if (data && data.from && data.to && data.date) {
        this.journeyFrom = data.from;
        this.journeyTo   = data.to;
        this.journeyDate = data.date;
        this.loadTransportOptions(data.from, data.to, data.date);
        this.resolveGpsAndLoad(data.to, data.date);
      }
    });
  }

  ngOnDestroy() {
    if (this.subscription) this.subscription.unsubscribe();
  }

  // ─── Navigation ───────────────────────────────────────────────────────────

  goToItinerary() {
    this.router.navigate(['accommodation']);
  }

  // ─── Transport Logic ──────────────────────────────────────────────────────

  private loadTransportOptions(from: string, to: string, date: string, gpsFrom: string | null = null): void {
    this.transportLoading = true;
    this.transportBundle  = null;

    this.transportService.getAllTransportOptions(from, to, date, gpsFrom).subscribe({
      next: (bundle) => {
        this.transportBundle  = bundle as TransportBundle;
        this.transportLoading = false;
        this.resetFilters();
      },
      error: () => { this.transportLoading = false; }
    });
  }

  private async resolveGpsAndLoad(to: string, date: string): Promise<void> {
    try {
      const coords = await this.osmService.getCurrentLocation();
      this.osmService.getCityFromCoordinates(coords.lat, coords.lon).subscribe({
        next: (gpsCity) => {
          this.gpsFrom = gpsCity;
          this.loadTransportOptions(this.journeyFrom, to, date, gpsCity);
        },
        error: () => {
          this.loadTransportOptions(this.journeyFrom, to, date, null);
        }
      });
    } catch {
      this.loadTransportOptions(this.journeyFrom, to, date, null);
    }
  }

  setTransportTab(tab: 'recommended' | 'flights' | 'trains' | 'buses'): void {
    this.activeTransportTab = tab;
    this.resetFilters();
  }

  get activeTransportList(): TransportOption[] {
    if (!this.transportBundle) return [];
    let options: TransportOption[] = [];
    switch (this.activeTransportTab) {
      case 'flights':     options = [...this.transportBundle.flights]; break;
      case 'trains':      options = [...this.transportBundle.trains];  break;
      case 'buses':       options = [...this.transportBundle.buses];   break;
      case 'recommended': return [this.transportBundle.recommended];
    }
    return this.getProcessedTransportList(options);
  }

  // ─── Filtering & Sorting ──────────────────────────────────────────────────

  private getProcessedTransportList(options: TransportOption[]): TransportOption[] {
    let p = [...options];
    p = this.filterByPrice(p);
    p = this.filterByTimeWindow(p);
    p = this.filterByOperator(p);
    p = this.sortTransportOptions(p);
    return p.slice(0, this.displayLimit);
  }

  private sortTransportOptions(options: TransportOption[]): TransportOption[] {
    return options.sort((a, b) => {
      switch (this.sortBy) {
        case 'price':     return a.price - b.price;
        case 'duration':  return a.duration_hours - b.duration_hours;
        case 'departure': return this.compareTime(a.departure_time, b.departure_time);
        default:          return 0;
      }
    });
  }

  private filterByPrice(options: TransportOption[]): TransportOption[] {
    return options.filter(o => o.price >= this.filters.priceRange.min && o.price <= this.filters.priceRange.max);
  }

  private filterByTimeWindow(options: TransportOption[]): TransportOption[] {
    if (this.filters.timeWindow === 'all') return options;
    return options.filter(o => {
      const h = parseInt(o.departure_time.split(':')[0]);
      switch (this.filters.timeWindow) {
        case 'morning':   return h >= 6  && h < 12;
        case 'afternoon': return h >= 12 && h < 17;
        case 'evening':   return h >= 17 && h < 21;
        case 'night':     return h >= 21 || h < 6;
        default:          return true;
      }
    });
  }

  private filterByOperator(options: TransportOption[]): TransportOption[] {
    if (this.filters.selectedOperators.length === 0) return options;
    return options.filter(o => this.filters.selectedOperators.includes(o.operator));
  }

  private compareTime(t1: string, t2: string): number {
    const [h1, m1] = t1.split(':').map(Number);
    const [h2, m2] = t2.split(':').map(Number);
    return (h1 * 60 + m1) - (h2 * 60 + m2);
  }

  get availableOperators(): string[] {
    if (!this.transportBundle) return [];
    let options: TransportOption[] = [];
    switch (this.activeTransportTab) {
      case 'flights': options = this.transportBundle.flights; break;
      case 'trains':  options = this.transportBundle.trains;  break;
      case 'buses':   options = this.transportBundle.buses;   break;
      default: return [];
    }
    return [...new Set(options.map(o => o.operator))].sort();
  }

  get priceRange(): { min: number, max: number } {
    if (!this.transportBundle) return { min: 0, max: 100000 };
    let options: TransportOption[] = [];
    switch (this.activeTransportTab) {
      case 'flights': options = this.transportBundle.flights; break;
      case 'trains':  options = this.transportBundle.trains;  break;
      case 'buses':   options = this.transportBundle.buses;   break;
      default: return { min: 0, max: 100000 };
    }
    if (options.length === 0) return { min: 0, max: 100000 };
    const prices = options.map(o => o.price);
    return { min: Math.min(...prices), max: Math.max(...prices) };
  }

  resetFilters(): void {
    const range = this.priceRange;
    this.filters = { priceRange: { min: range.min, max: range.max }, timeWindow: 'all', selectedOperators: [] };
    this.sortBy = 'price';
    this.displayLimit = 10;
  }

  setSortBy(s: 'price' | 'duration' | 'departure'): void { this.sortBy = s; }
  setDisplayLimit(l: number): void { this.displayLimit = l; }

  toggleOperatorFilter(op: string): void {
    const i = this.filters.selectedOperators.indexOf(op);
    if (i > -1) this.filters.selectedOperators.splice(i, 1);
    else this.filters.selectedOperators.push(op);
  }

  isOperatorSelected(op: string): boolean {
    return this.filters.selectedOperators.includes(op);
  }

  // ─── Booking Flow ─────────────────────────────────────────────────────────

  openBooking(option: TransportOption): void {
    if (option.availability === 'sold_out') return;
    this.selectedOption   = option;
    this.bookingStep      = 'passenger';
    this.showBookingSheet = true;
    this.completedBooking = null;
    this.resetBookingForm();
  }

  closeBooking(): void {
    this.showBookingSheet = false;
    this.selectedOption   = null;
    this.showReturnPrompt = false;
  }

  private resetBookingForm(): void {
    this.passengerCount  = 1;
    this.passenger       = { name: '', age: 0, gender: 'Male', seatPreference: '' };
    this.contactPhone    = '';
    this.contactEmail    = '';
    this.extraPassengers = [];
    this.selectedSeats   = [];
    this.selectedCoach   = '';
    this.paymentMethod   = 'upi';
    this.upiId           = '';
    this.cardNumber      = '';
    this.cardExpiry      = '';
    this.cardCvv         = '';
    this.cardName        = '';
    this.selectedBank    = '';
    this.selectedWallet  = '';
  }

  // ─── NEW: Passenger Count Change ─────────────────────────────────────────
  // Called whenever the user changes the passenger count selector.
  // Grows or shrinks the extraPassengers array and trims selectedSeats.

  onPassengerCountChange(): void {
    const extraNeeded = this.passengerCount - 1;
    // Grow
    while (this.extraPassengers.length < extraNeeded) {
      this.extraPassengers.push({ name: '', age: 0 });
    }
    // Shrink (preserve existing entries)
    this.extraPassengers = this.extraPassengers.slice(0, extraNeeded);
    // Trim seats if count reduced
    this.selectedSeats = this.selectedSeats.slice(0, this.passengerCount);
  }

  // ─── Step 1: Passenger Validation ─────────────────────────────────────────

  get passengerValid(): boolean {
    // Primary passenger validation
    const primaryOk =
      this.passenger.name.trim().length > 0 &&
      this.passenger.age > 0 && this.passenger.age < 120 &&
      !!this.passenger.gender &&
      this.contactPhone.length === 10 &&
      this.contactEmail.includes('@');

    // Extra passengers — only name & age required
    const extrasOk = this.extraPassengers.every(
      p => p.name.trim().length > 0 && p.age > 0 && p.age < 120
    );

    return primaryOk && extrasOk;
  }

  proceedToSeat(): void {
    if (!this.passengerValid) return;
    this.bookingStep = 'seat';
  }

  // ─── Step 2: Seat Selection ───────────────────────────────────────────────

  get seatList(): any[] {
    if (!this.selectedOption) return [];
    const o = this.selectedOption;
    if (o.type === 'train'  && o.trainSeatLayout)  return o.trainSeatLayout.seats;
    if (o.type === 'flight' && o.flightSeatLayout) return o.flightSeatLayout.seats;
    if (o.type === 'bus'    && o.busSeatLayout)    return o.busSeatLayout.seats;
    return [];
  }

  get filteredSeats(): any[] {
    if (!this.selectedOption) return [];
    if (this.selectedOption.type === 'train' && this.selectedCoach) {
      return this.seatList.filter((s: any) => s.coach === this.selectedCoach);
    }
    return this.seatList;
  }

  get coaches(): string[] {
    if (this.selectedOption?.type === 'train' && this.selectedOption.trainSeatLayout) {
      return this.selectedOption.trainSeatLayout.coaches;
    }
    return [];
  }

  // NEW: Toggle seat in/out of selectedSeats array (up to passengerCount)
 selectSeat(seat: any): void {
    if (!seat.isAvailable) return;
    const uniqueKey = `${seat.coach ?? ''}-${seat.seatNumber}-${seat.berth ?? seat.position ?? seat.deck ?? ''}`;
    const idx = this.selectedSeats.indexOf(uniqueKey);
    if (idx > -1) {
      this.selectedSeats.splice(idx, 1);
    } else if (this.selectedSeats.length < this.passengerCount) {
      this.selectedSeats.push(uniqueKey);
      if (seat.coach) this.selectedCoach = seat.coach;
    }
  }

  isSeatSelected(seat: any): boolean {
    const uniqueKey = `${seat.coach ?? ''}-${seat.seatNumber}-${seat.berth ?? seat.position ?? seat.deck ?? ''}`;
    return this.selectedSeats.includes(uniqueKey);
  }

  getSeatPassengerLabel(seat: any): string {
    const uniqueKey = `${seat.coach ?? ''}-${seat.seatNumber}-${seat.berth ?? seat.position ?? seat.deck ?? ''}`;
    const idx = this.selectedSeats.indexOf(uniqueKey);
    return idx > -1 ? `P${idx + 1}` : '';
  }

  getSeatLabel(seat: any): string {
    if (this.selectedOption?.type === 'train')  return `${seat.coach}-${seat.seatNumber} (${seat.berth})`;
    if (this.selectedOption?.type === 'flight') return `${seat.seatNumber} (${seat.position})`;
    if (this.selectedOption?.type === 'bus')    return `${seat.seatNumber} (${seat.deck} Deck)`;
    return seat.seatNumber;
  }

  // NEW: How many more seats the user still needs to pick
  get seatsStillNeeded(): number {
    return this.passengerCount - this.selectedSeats.length;
  }

  // NEW: All seats selected when selectedSeats.length === passengerCount
  proceedToPayment(): void {
    if (this.selectedSeats.length < this.passengerCount) return;
    this.bookingStep = 'payment';
  }

  // NEW: Auto-assign a seat label for each passenger
  skipSeatSelection(): void {
    this.selectedSeats = Array.from(
      { length: this.passengerCount },
      (_, i) => `Auto ${i + 1}`
    );
    this.bookingStep = 'payment';
  }

  // ─── Step 3: Payment Validation ───────────────────────────────────────────

  setPaymentMethod(method: PaymentMethod): void {
    this.paymentMethod = method;
  }

  // NEW: Total price = per-seat price × passenger count
  get totalPrice(): number {
    return (this.selectedOption?.price ?? 0) * this.passengerCount;
  }

  get paymentValid(): boolean {
    switch (this.paymentMethod) {
      case 'upi':        return this.upiId.includes('@') && this.upiId.length > 4;
      case 'card':       return this.cardNumber.length === 16 && this.cardExpiry.length === 5 && this.cardCvv.length === 3 && this.cardName.trim().length > 0;
      case 'netbanking': return this.selectedBank.length > 0;
      case 'wallet':     return this.selectedWallet.length > 0;
      default:           return false;
    }
  }

  // ─── Step 4: Confirm Booking ──────────────────────────────────────────────

  confirmBooking(): void {
    if (!this.paymentValid || !this.selectedOption) return;
    this.bookingProcessing = true;

    setTimeout(() => {
      this.completedBooking = {
        bookingId:       this.generateBookingId(),
        status:          'confirmed',
        passenger:       { ...this.passenger },
        // NEW: store extra passengers and total seat list
        extraPassengers: this.extraPassengers.map(p => ({ ...p })),
        passengerCount:  this.passengerCount,
        contactPhone:    this.contactPhone,
        contactEmail:    this.contactEmail,
        paymentMethod:   this.paymentMethod,
        amountPaid:      this.totalPrice,             // total for all passengers
        bookedAt:        new Date().toISOString(),
        selectedSeat:    this.selectedSeats.join(', ') // all seat numbers
      };

      this.selectedOption!.bookingDetails = this.completedBooking;
      this.bookingStore.saveTransportBooking(this.completedBooking!, {
        type: this.selectedOption!.type as 'flight' | 'train' | 'bus',
        operator: this.selectedOption!.operator,
        from: this.selectedOption!.origin?.airport_name ?? this.journeyFrom,
        fromDistrict: this.selectedOption!.origin?.district ?? '',
        fromState: this.selectedOption!.origin?.state ?? '',
        fromIata: this.selectedOption!.origin?.iata_code ?? '',
        to: this.selectedOption!.destination?.airport_name ?? this.journeyTo,
        toDistrict: this.selectedOption!.destination?.district ?? '',
        toState: this.selectedOption!.destination?.state ?? '',
        toIata: this.selectedOption!.destination?.iata_code ?? '',
        departureTime: this.selectedOption!.departure_time,
        arrivalTime: this.selectedOption!.arrival_time,
        journeyDate: this.journeyDate,
        duration_hours: this.selectedOption!.duration_hours,
        price: this.totalPrice,
        destination: this.journeyTo,
        tripEndDate: this.journeyDate,
        journeyType: this.isReturnJourney ? 'return' : 'departure'  // ← this line must be present
      });
      this.bookingProcessing = false;
      this.bookingStep       = 'confirmation';
    }, 2000);
  }

  private generateBookingId(): string {
    const prefix = this.selectedOption?.type === 'train'  ? 'TRN' :
                   this.selectedOption?.type === 'flight' ? 'FLT' : 'BUS';
    return `${prefix}${Date.now().toString().slice(-8).toUpperCase()}`;
  }

  // ─── Return Journey ───────────────────────────────────────────────────────

  bookReturnJourney(): void {
    this.isReturnJourney  = true;
    this.showReturnPrompt = false;
    const tempFrom = this.journeyFrom;
    this.journeyFrom = this.journeyTo;
    this.journeyTo   = tempFrom;
    this.loadTransportOptions(this.journeyFrom, this.journeyTo, this.journeyDate);
    this.resetBookingForm();  // ← clears selectedSeats, passengerCount, everything
    this.closeBooking();
  }
  skipReturnJourney(): void {
    this.showReturnPrompt = false;
    this.goToItinerary();
  }

  proceedToReturnPrompt(): void {
    this.bookingStep      = 'confirmation';
    this.showBookingSheet = false;
    this.showReturnPrompt = true;
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────

  getTransportIcon(type: string): string {
    switch (type) {
      case 'flight': return 'airplane-outline';
      case 'train':  return 'train-outline';
      case 'bus':    return 'bus-outline';
      default:       return 'location-outline';
    }
  }

  getAvailabilityColor(availability: string): string {
    switch (availability) {
      case 'available': return 'success';
      case 'waitlist':  return 'warning';
      case 'rac':       return 'warning';
      case 'sold_out':  return 'danger';
      default:          return 'medium';
    }
  }

  getAvailabilityLabel(availability: string): string {
    switch (availability) {
      case 'available': return '✓ Available';
      case 'waitlist':  return '⏳ Waitlist';
      case 'rac':       return '~ RAC';
      case 'sold_out':  return '✕ Sold Out';
      default:          return availability;
    }
  }

  formatDuration(hours: number): string {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }

  getSeatCountLabel(option: TransportOption): string {
    if (option.trainSeatLayout)  return `${option.trainSeatLayout.availableSeats} seats left`;
    if (option.flightSeatLayout) return `${option.flightSeatLayout.availableSeats} seats left`;
    if (option.busSeatLayout)    return `${option.busSeatLayout.availableSeats} seats left`;
    return '';
  }

  isBooked(option: TransportOption): boolean {
    return !!option.bookingDetails && option.bookingDetails.status === 'confirmed';
  }
}