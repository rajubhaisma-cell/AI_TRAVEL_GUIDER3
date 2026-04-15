import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonCard, IonCardContent,
  IonCardHeader, IonCardTitle, IonNote, IonBadge, IonIcon, IonSpinner,
  IonButton, IonRange, IonButtons, IonBackButton, IonChip, IonSelect,
  IonSelectOption, IonModal, IonLabel
} from '@ionic/angular/standalone';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { Api } from 'src/app/service/api/api';
import { BookingStoreService } from 'src/app/service/BookingStore/booking-store';
import { AccommodationService } from 'src/app/service/AccomadationService/accomadation-service';
import { addIcons } from 'ionicons';
import {
  bedOutline, starOutline, locationOutline, cashOutline,
  wifiOutline, restaurantOutline, calendarOutline, arrowForwardOutline,
  swapVerticalOutline, filterOutline, businessOutline, refreshOutline,
  callOutline, openOutline, checkmarkCircleOutline, cardOutline,
  phonePortraitOutline, globeOutline, shieldCheckmarkOutline,
  chevronForwardOutline, closeOutline, peopleOutline, homeOutline
} from 'ionicons/icons';

// ─── Import all interfaces from shared file ───────────────────────────────────
import {
  AccommodationOption, RoomOption, TravelerType,
  HotelPaymentMethod, HotelBookingConfirmation
} from 'src/app/interfaces/accommodation';

// ─── Component ────────────────────────────────────────────────────────────────

@Component({
  selector: 'app-accommodation',
  templateUrl: './accommodation.page.html',
  styleUrls: ['./accommodation.page.scss'],
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar,
    CommonModule, FormsModule,
    IonCard, IonCardContent, IonBadge, IonIcon, IonButton,
    IonButtons, IonBackButton, 
    IonSelectOption, IonModal
  ],
})
export class AccommodationPage implements OnInit, OnDestroy {

  // ─── State ──────────────────────────────────────────────────────────────────
  accommodations: AccommodationOption[] = [];
  accommodationLoading = false;

  destination = '';
  checkIn = '';
  checkOut = '';
  nights = 1;
  travelerType: TravelerType = 'couple';

  itineraryDays: any[] = [];
  dayHotels: any[] = [];
  dayHotelsLoading = false;
  activeDayIndex: number = 0;
  selectedHotelPerDay: { [dayNum: number]: any } = {};

  // ─── Filters ────────────────────────────────────────────────────────────────
  sortBy: 'price' | 'rating' | 'distance' = 'price';
  budgetCategory: 'low' | 'medium' | 'high' = 'medium';
  filters = {
    priceRange: { min: 0, max: 50000 },
    minRating: 0,
    maxDistance: 20,
    selectedTypes: [] as string[],
    selectedAmenities: [] as string[]
  };
  displayLimit = 10;

  // ─── Booking Modal ──────────────────────────────────────────────────────────
  isBookingModalOpen = false;
  bookingStep: 1 | 2 | 3 | 4 = 1;
  selectedHotel: AccommodationOption | undefined = undefined;
  selectedRoom: RoomOption | undefined = undefined;
  availableRoomsForHotel: RoomOption[] = [];
  bookingNights: number = 1; // 1 for day hotels, full trip nights for general

  // Payment fields
  paymentMethod: HotelPaymentMethod = 'upi';
  upiId = '';
  cardNumber = '';
  cardHolder = '';
  expiryMonth = '';
  expiryYear = '';
  cvv = '';
  selectedBank = '';
  paymentProcessing = false;
  bookingConfirmation: HotelBookingConfirmation | undefined = undefined;

  readonly banks = ['SBI', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Bank', 'PNB', 'Bank of Baroda', 'Canara Bank'];
  readonly months = ['01','02','03','04','05','06','07','08','09','10','11','12'];
  readonly years = ['2025','2026','2027','2028','2029','2030'];

  private subscription!: Subscription;

  constructor(
    private travelservice: Api,
    private accommodationService: AccommodationService,
    private bookingStore: BookingStoreService,
    private router: Router
  ) {
    addIcons({
      bedOutline, starOutline, locationOutline, cashOutline,
      wifiOutline, restaurantOutline, calendarOutline, arrowForwardOutline,
      swapVerticalOutline, filterOutline, businessOutline, refreshOutline,
      callOutline, openOutline, checkmarkCircleOutline, cardOutline,
      phonePortraitOutline, globeOutline, shieldCheckmarkOutline,
      chevronForwardOutline, closeOutline, peopleOutline, homeOutline
    });
  }

  // ─── Lifecycle ──────────────────────────────────────────────────────────────

  ngOnInit() {
    this.subscription = this.travelservice.currentData.subscribe(data => {
      if (data && data.to && data.date) {
        this.destination  = data.to;
        this.checkIn      = data.date;
        this.travelerType = this.parseTravelerType(data.travelStyle || '');

        if (data.days && data.days.length > 0) {
          this.nights        = data.days.length;
          this.checkOut      = this.calculateCheckout(data.date, this.nights);
          this.itineraryDays = data.days;
          this.loadHotelsByItinerary();
        } else {
          this.nights   = 3;
          this.checkOut = this.calculateCheckout(data.date, 3);
        }

        this.loadAccommodations();
      }
    });
  }

  ngOnDestroy() {
    if (this.subscription) this.subscription.unsubscribe();
  }

  // ─── Helpers ────────────────────────────────────────────────────────────────

  private parseTravelerType(style: string): TravelerType {
    const s = style.toLowerCase();
    if (s.includes('couple')) return 'couple';
    if (s.includes('group'))  return 'group';
    if (s.includes('family')) return 'family';
    return 'solo';
  }

  private capitalizeCity(city: string): string {
    return city.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
  }

  private calculateCheckout(date: string, nights: number): string {
    const d = new Date(date);
    d.setDate(d.getDate() + nights);
    return d.toISOString().split('T')[0];
  }

  goToItinerary() { this.router.navigate(['tab3/travel-planner']); }

  // ─── Load Hotels by Itinerary ────────────────────────────────────────────────

  private loadHotelsByItinerary(): void {
    if (!this.itineraryDays.length) return;
    this.dayHotelsLoading = true;

    this.accommodationService.getHotelsByItinerary(this.itineraryDays).subscribe({
      next: (days) => {
        this.dayHotels        = days;
        this.dayHotelsLoading = false;
      },
      error: () => {
        this.dayHotelsLoading = false;
      }
    });
  }

  setActiveDay(index: number): void {
    this.activeDayIndex = index;
  }

  selectHotelForDay(dayNum: number, hotel: any): void {
    this.selectedHotelPerDay[dayNum] = hotel;
  }

  isHotelSelectedForDay(dayNum: number, hotel: any): boolean {
    return this.selectedHotelPerDay[dayNum]?.name === hotel.name;
  }

  getBookedDaysCount(): number {
    return Object.keys(this.selectedHotelPerDay).length;
  }

  isDayBooked(dayNum: number): boolean {
    return !!this.selectedHotelPerDay[dayNum];
  }

  // ─── FIXED: Flatten day_checkpoint fields for template access ────────────────
  get activeDayData(): any {
    const day = this.dayHotels[this.activeDayIndex] ?? null;
    if (!day) return null;

    return {
      ...day,
      area_zone:       day.day_checkpoint?.area_zone || day.day_checkpoint?.name || '',
      checkpoint_name: day.day_checkpoint?.name || '',
      hotels:          day.hotels || []
    };
  }

  getHotelTypeColor(type: string): string {
    const m: any = {
      hotel:      'primary',
      guesthouse: 'tertiary',
      hostel:     'medium',
      resort:     'success'
    };
    return m[type] || 'primary';
  }

  openBookingForDayHotel(hotel: any, dayNum: number): void {
    this.bookingNights = 1; // ← day hotel = 1 night only
    const basePrice = hotel.price_per_night ?? 1500;

    const rooms: RoomOption[] = [
      {
        id:              `${hotel.name}-std`,
        type:            'Standard Room',
        bed_type:        'Double Bed',
        size_sqft:       250,
        capacity:        2,
        price_per_night: basePrice,
        amenities:       hotel.amenities ?? ['WiFi', 'AC'],
        suitable_for:    ['solo', 'couple'],
        available:       true
      },
      {
        id:              `${hotel.name}-fam`,
        type:            'Family Room',
        bed_type:        'King + Single Beds',
        size_sqft:       400,
        capacity:        4,
        price_per_night: Math.round(basePrice * 1.5),
        amenities:       hotel.amenities ?? ['WiFi', 'AC'],
        suitable_for:    ['family', 'group'],
        available:       true
      },
      {
        id:              `${hotel.name}-grp`,
        type:            'Group Suite',
        bed_type:        'Multiple Beds',
        size_sqft:       600,
        capacity:        6,
        price_per_night: Math.round(basePrice * 2),
        amenities:       hotel.amenities ?? ['WiFi', 'AC'],
        suitable_for:    ['group', 'family'],
        available:       true
      }
    ];

    const mockHotel: AccommodationOption = {
      name:                    hotel.name,
      type:                    hotel.type,
      price_per_night:         basePrice,
      rating:                  hotel.rating,
      location:                hotel.address,
      distance_from_center_km: 0,
      amenities:               hotel.amenities ?? ['WiFi', 'AC'],
      contact:                 '',
      rooms:                   rooms
    };

    this.selectHotelForDay(dayNum, hotel);
    this.openBooking(mockHotel);
  }

  // ─── Load Accommodations ─────────────────────────────────────────────────────

  private loadAccommodations(): void {
    this.accommodationLoading = true;
    this.accommodationService.getRecommendations(
      this.capitalizeCity(this.destination),
      this.checkIn, this.checkOut,
      this.budgetCategory, this.travelerType
    ).subscribe({
      next: (list) => { this.accommodations = list; this.accommodationLoading = false; this.resetFilters(); },
      error: ()    => { this.accommodationLoading = false; }
    });
  }

  // ─── Processed list ──────────────────────────────────────────────────────────

  get processedAccommodations(): AccommodationOption[] {
    let list = [...this.accommodations]
      .filter(o => o.price_per_night >= this.filters.priceRange.min && o.price_per_night <= this.filters.priceRange.max)
      .filter(o => o.rating >= this.filters.minRating)
      .filter(o => o.distance_from_center_km <= this.filters.maxDistance)
      .filter(o => this.filters.selectedTypes.length === 0 || this.filters.selectedTypes.includes(o.type))
      .filter(o => this.filters.selectedAmenities.length === 0 || this.filters.selectedAmenities.every(a => o.amenities.includes(a)));

    list.sort((a, b) =>
      this.sortBy === 'price'  ? a.price_per_night - b.price_per_night :
      this.sortBy === 'rating' ? b.rating - a.rating :
      a.distance_from_center_km - b.distance_from_center_km
    );

    return list.slice(0, this.displayLimit);
  }

  // ─── Booking Modal ──────────────────────────────────────────────────────────

  openBooking(hotel: AccommodationOption): void {
    this.selectedHotel       = hotel;
    this.selectedRoom        = undefined;
    this.bookingStep         = 1;
    this.paymentMethod       = 'upi';
    this.upiId               = '';
    this.cardNumber          = '';
    this.cardHolder          = '';
    this.expiryMonth         = '';
    this.expiryYear          = '';
    this.cvv                 = '';
    this.selectedBank        = '';
    this.bookingConfirmation = undefined;
    this.paymentProcessing   = false;

    this.availableRoomsForHotel = hotel.rooms.filter(r =>
      r.suitable_for.includes(this.travelerType) && r.available
    );

    this.isBookingModalOpen = true;
  }

  closeBooking()               { this.isBookingModalOpen = false; }
  selectRoom(room: RoomOption) { this.selectedRoom = room; }
  goToStep(step: 1|2|3|4)     { this.bookingStep = step; }
  nextStep()                   { if (this.bookingStep < 4) this.bookingStep = (this.bookingStep + 1) as 1|2|3|4; }

  get bookingTotal(): number {
    return this.selectedRoom ? this.selectedRoom.price_per_night * this.bookingNights : 0;
  }

  get paymentValid(): boolean {
    if (this.paymentMethod === 'upi')         return this.upiId.includes('@');
    if (this.paymentMethod === 'net_banking') return !!this.selectedBank;
    return this.cardNumber.length === 16 && !!this.cardHolder && !!this.expiryMonth && !!this.expiryYear && this.cvv.length === 3;
  }

  confirmPayment(): void {
    if (!this.paymentValid || !this.selectedHotel || !this.selectedRoom) return;
    this.paymentProcessing = true;

    setTimeout(() => {
      this.paymentProcessing   = false;
      this.bookingConfirmation = {
        bookingId:     'HB' + Math.random().toString(36).substring(2, 10).toUpperCase(),
        hotel:         this.selectedHotel!.name,
        room:          this.selectedRoom!.type,
        checkIn:       this.checkIn,
        checkOut:      this.checkOut,
        nights:        this.bookingNights,
        totalAmount:   this.bookingTotal,
        paymentMethod: this.paymentMethod,
        status:        'confirmed',
        timestamp:     new Date().toLocaleString('en-IN')
      };
      this.bookingStore.saveHotelBooking(
        this.bookingConfirmation,
        this.destination
      );
      this.bookingStep = 4;
    }, 1500);
  }

  formatCardNumber(event: any): void {
    this.cardNumber = event.target.value.replace(/\D/g, '').substring(0, 16);
  }

  // ─── Filters ────────────────────────────────────────────────────────────────

  resetFilters(): void {
    const prices = this.accommodations.map(o => o.price_per_night);
    this.filters = {
      priceRange: { min: Math.min(...prices, 0), max: Math.max(...prices, 50000) },
      minRating: 0, maxDistance: 20, selectedTypes: [], selectedAmenities: []
    };
    this.sortBy       = 'price';
    this.displayLimit = 10;
  }

  setSortBy(s: 'price'|'rating'|'distance')  { this.sortBy = s; }
  setDisplayLimit(l: number)                  { this.displayLimit = l; }
  setBudgetCategory(c: 'low'|'medium'|'high') { this.budgetCategory = c; this.loadAccommodations(); }

  toggleTypeFilter(t: string)    { const i = this.filters.selectedTypes.indexOf(t);     i > -1 ? this.filters.selectedTypes.splice(i, 1)     : this.filters.selectedTypes.push(t); }
  isTypeSelected(t: string)      { return this.filters.selectedTypes.includes(t); }
  toggleAmenityFilter(a: string) { const i = this.filters.selectedAmenities.indexOf(a); i > -1 ? this.filters.selectedAmenities.splice(i, 1) : this.filters.selectedAmenities.push(a); }
  isAmenitySelected(a: string)   { return this.filters.selectedAmenities.includes(a); }

  // ─── Display helpers ─────────────────────────────────────────────────────────

  get priceRange()         { const p = this.accommodations.map(o => o.price_per_night); return { min: Math.min(...p, 0), max: Math.max(...p, 50000) }; }
  get availableTypes()     { return [...new Set(this.accommodations.map(o => o.type))].sort(); }
  get availableAmenities() { const s = new Set<string>(); this.accommodations.forEach(o => o.amenities.forEach(a => s.add(a))); return [...s].sort(); }

  getTypeColor(type: string): string {
    const m: any = { hotel:'primary', resort:'success', heritage:'warning', boutique:'tertiary', hostel:'medium', guesthouse:'medium', houseboat:'secondary', treehouse:'success' };
    return m[type] || 'primary';
  }

  getRatingStars(r: number): string {
    return '★'.repeat(Math.floor(r)) + (r % 1 >= 0.5 ? '½' : '') + '☆'.repeat(5 - Math.floor(r) - (r % 1 >= 0.5 ? 1 : 0));
  }

  formatPrice(p: number): string   { return `₹${Math.round(p).toLocaleString('en-IN')}`; }
  getTotalPrice(p: number): number  { return p * this.nights; }

  getBudgetLabel(c: string): string {
    const m: any = { low:'₹500–₹1,500', medium:'₹1,500–₹4,000', high:'₹4,000+' };
    return m[c] || '';
  }

  getTravelerLabel(): string {
    const m: any = { couple:'Couple', group:'Group', family:'Family', solo:'Solo' };
    return m[this.travelerType] || 'Traveler';
  }

  getPaymentLabel(m: HotelPaymentMethod): string {
    const map: any = { upi:'UPI / GPay', debit_card:'Debit Card', credit_card:'Credit Card', net_banking:'Net Banking' };
    return map[m] || m;
  }
}