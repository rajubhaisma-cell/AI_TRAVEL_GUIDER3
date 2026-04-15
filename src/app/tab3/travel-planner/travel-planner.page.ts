import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { from, Subscription } from 'rxjs';
import { GroqService } from 'src/app/service/GroqService/groq-service';

import { IntercityTransportComponent, IntercitySelectedPayload } from 'src/app/components/IntercityTransport/intercity-transport/intercity-transport.component';
import {
  IonContent, IonHeader, IonTitle, IonToolbar,
  IonCard, IonCardContent, IonCardHeader, IonCardTitle,
  IonBadge, IonIcon, IonButton, IonButtons, IonBackButton,
  IonSpinner, IonChip, IonProgressBar
} from '@ionic/angular/standalone';

import { addIcons } from 'ionicons';
import {
  locationOutline, restaurantOutline, bedOutline, trainOutline,
  medkitOutline, shieldCheckmarkOutline, checkmarkCircleOutline,
  addCircleOutline, closeCircleOutline, refreshOutline,
  chevronForwardOutline, chevronBackOutline, timeOutline,
  cashOutline, starOutline, walkOutline, carOutline,
  bicycleOutline, alertCircleOutline, homeOutline,
  checkmarkDoneOutline, eyeOffOutline, arrowForwardOutline,
  warningOutline, closeOutline, airplaneOutline, phonePortraitOutline, cardOutline, globeOutline, walletOutline } from 'ionicons/icons';

import { Api } from 'src/app/service/api/api';
import { FoodService } from 'src/app/service/FoodService/food-service';
import { AccommodationService } from 'src/app/service/AccomadationService/accomadation-service';
import { TransportationService } from 'src/app/service/TransportationService/transportation-service';
import { OsmService } from 'src/app/service/osm/osm';
import { BookingStoreService } from 'src/app/service/BookingStore/booking-store';
import { ByTimeOfDayFilterPipe, PlaceNamesPipe } from 'src/app/pipes/travel-pipe';

// ── Types ──────────────────────────────────────────────────────────────────────

export type DayStep = 'places' | 'hotel' | 'restaurant' | 'transport' | 'safety';

export interface PlaceItem {
  name: string;
  type: string;
  duration_hours: number;
  area_zone: string;
  timeOfDay: 'morning' | 'afternoon' | 'evening';
  description?: string;
  experiences: string[];   // ← ADD THIS
  selected: boolean;
  removed: boolean;
  showActivities: boolean; // ← ADD THIS (controls expand/collapse)
}

export interface LocalTransportLeg {
  from: string;
  to: string;
  distanceKm: number;
  cabCost: number;
  autoCost: number;
  walkingMinutes: number;
  selectedMode: 'cab' | 'auto' | 'walking' | null;
}
// ADD after LocalTransportLeg interface

export interface IntercityBookingState {
  showBookingSheet: boolean;
  bookingStep: 'passenger' | 'seat' | 'payment' | 'confirmation';
  selectedOption: any | null;
  bookingProcessing: boolean;
  completedBooking: any | null;
  activeTransportTab: 'recommended' | 'flights' | 'trains' | 'buses';
  // Passenger form
  passengerCount: number;
  passenger: { name: string; age: number; gender: string; seatPreference: string };
  contactPhone: string;
  contactEmail: string;
  extraPassengers: { name: string; age: number }[];
  // Seat
  selectedSeats: string[];
  selectedCoach: string;
  // Payment
  paymentMethod: 'upi' | 'card' | 'netbanking' | 'wallet';
  upiId: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvv: string;
  cardName: string;
  selectedBank: string;
  selectedWallet: string;
}

export interface DayPlan {
  day: number;
  title: string;
  area_zone: string;
  currentStep: DayStep;
  completedSteps: DayStep[];

  // Step 1 — Places
  places: PlaceItem[];

  // Step 2 — Hotel
  hotel: any | null;
  hotelOptions: any[];
  hotelLoading: boolean;

  // Step 3 — Restaurant
  restaurant: any | null;
  restaurantOptions: any[];
  localSpecialties: string[];

  // Step 4 — Transport
  // 4a. Intercity (Day 1: home→dest, Last day: dest→home)
  intercityTransport: any | null;
  intercityOptions: any[];
  intercityLoading: boolean;
  showIntercityTransport: boolean;   // true only on Day 1 and last day
  // ADD as last field inside DayPlan interface
  booking: IntercityBookingState;
  // 4b. Local legs between chosen places
  localLegs: LocalTransportLeg[];

  // Step 5 — Safety
  nearbyHospitals: any[];
  nearbyPoliceStations: any[];
  safetyLoading: boolean;

  // Budget for this day
  dayBudget: number;
  budgetBreakdown: {
    hotel: number;
    food: number;
    transport: number;
    activities: number;
  };
  showBudgetSummary: boolean;
}

// ── Component ──────────────────────────────────────────────────────────────────

@Component({
  selector: 'app-itinerary',
  templateUrl: './travel-planner.page.html',
  styleUrls: ['./travel-planner.page.scss'],
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [
    CommonModule, FormsModule,
    IonContent, IonHeader, IonTitle, IonToolbar,
    IonCard, IonCardContent, IonCardHeader, IonCardTitle,
    IonBadge, IonIcon, IonButton, IonButtons, IonBackButton,
    IonSpinner, IonChip, IonProgressBar,
    ByTimeOfDayFilterPipe, PlaceNamesPipe,IntercityTransportComponent,
  ],
})
export class ItineraryPage implements OnInit, OnDestroy {

  // ── State ──────────────────────────────────────────────────────────────────
  traveldata: any = null;
  dayPlans: DayPlan[] = [];
  activeDayIndex = 0;
  totalBudget = 0;
  spentBudget = 0;

  private gpsCity = '';
  private homeCity = '';
  private subscription!: Subscription;

  readonly STEPS: DayStep[] = ['places', 'hotel', 'restaurant', 'transport', 'safety'];

  readonly STEP_LABELS: Record<DayStep, string> = {
    places:     'Places',
    hotel:      'Hotel',
    restaurant: 'Restaurant',
    transport:  'Transport',
    safety:     'Safety',
  };

  readonly STEP_ICONS: Record<DayStep, string> = {
    places:     'location-outline',
    hotel:      'bed-outline',
    restaurant: 'restaurant-outline',
    transport:  'train-outline',
    safety:     'medkit-outline',
  };

  constructor(
    private travelService: Api,
    private foodService: FoodService,
    private accommodationService: AccommodationService,
    private transportationService: TransportationService,
    private osmService: OsmService,
    private bookingStore: BookingStoreService,
    private router: Router,
    private groqService: GroqService
  ) {
    addIcons({checkmarkCircleOutline,shieldCheckmarkOutline,timeOutline,closeCircleOutline,eyeOffOutline,refreshOutline,chevronForwardOutline,locationOutline,chevronBackOutline,trainOutline,arrowForwardOutline,checkmarkDoneOutline,closeOutline,airplaneOutline,phonePortraitOutline,cardOutline,globeOutline,walletOutline,carOutline,bicycleOutline,walkOutline,medkitOutline,bedOutline,restaurantOutline,cashOutline,warningOutline,addCircleOutline,starOutline,alertCircleOutline,homeOutline,});
  }

  // ── Lifecycle ──────────────────────────────────────────────────────────────

  ngOnInit() {
    this.subscription = this.travelService.currentData.subscribe(data => {
      if (!data?.days?.length) return;
      this.traveldata  = data;
      this.totalBudget = data.total_budget ?? 0;
      this.homeCity    = data.from ?? '';
      this.buildDayPlans(data.days);
      this.resolveGpsCity();
    });
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
  }

  // ── Build day plans from AI data ───────────────────────────────────────────

  private buildDayPlans(days: any[]): void {
    this.dayPlans = days.map((day, idx) => {
      const places = this.extractPlaces(day);
      const area   = day.day_checkpoint?.area_zone ?? day.day_checkpoint?.name ?? `Day ${idx + 1}`;
      const city   = this.extractCity(area);

      const plan: DayPlan = {
        day:           day.day ?? idx + 1,
        title:         day.title ?? `Day ${idx + 1}`,
        area_zone:     area,
        currentStep:   'places',
        completedSteps: [],

        places,

        hotel:         null,
        hotelOptions:  [],
        hotelLoading:  false,

        restaurant:        null,
        restaurantOptions: this.foodService.getRestaurants(city) ? [] : [],
        localSpecialties:  this.foodService.getLocalSpecialties(city),

        intercityTransport:    null,
        intercityOptions:      [],
        intercityLoading:      false,
        showIntercityTransport: idx === 0 || idx === days.length - 1,

        localLegs:   [],

        nearbyHospitals:      [],
        nearbyPoliceStations: [],
        safetyLoading:        false,

        dayBudget: 0,
        budgetBreakdown: { hotel: 0, food: 0, transport: 0, activities: 0 },
        showBudgetSummary: false,
        // ADD as last property of the plan object literal
        booking: {
          showBookingSheet: false,
          bookingStep: 'passenger',
          selectedOption: null,
          bookingProcessing: false,
          completedBooking: null,
          activeTransportTab: 'recommended',
          passengerCount: 1,
          passenger: { name: '', age: 0, gender: 'Male', seatPreference: '' },
          contactPhone: '',
          contactEmail: '',
          extraPassengers: [],
          selectedSeats: [],
          selectedCoach: '',
          paymentMethod: 'upi',
          upiId: '',
          cardNumber: '',
          cardExpiry: '',
          cardCvv: '',
          cardName: '',
          selectedBank: '',
          selectedWallet: '',
        },
      };

      // Pre-load restaurants (they come from local mock, fast)
      this.foodService.getRestaurants(city).subscribe(list => {
        plan.restaurantOptions = list.sort((a, b) => {
          if (a.must_try && !b.must_try) return -1;
          if (!a.must_try && b.must_try) return 1;
          return (b.rating ?? 0) - (a.rating ?? 0);
        });
      });

      return plan;
    });
  }

  private extractPlaces(day: any): PlaceItem[] {
    const places: PlaceItem[] = [];
    const area = day.day_checkpoint?.area_zone ?? '';

    (['morning', 'afternoon', 'evening'] as const).forEach(timeOfDay => {
      const schedule = day.schedule?.[timeOfDay];
      if (!schedule?.activity_checkpoints) return;
schedule.activity_checkpoints.forEach((cp: any) => {
        // Try to get rich description from Places.csv dataset
        const city = this.extractCity(area);
        const datasetDesc = this.groqService.getPlaceDescription(city, cp.name);

        places.push({
          name:           cp.name,
          type:           cp.type ?? 'sightseeing',
          duration_hours: cp.duration_hours ?? 1,
          area_zone:      cp.area_zone ?? area,
          timeOfDay,
          // Use dataset description if Groq gave nothing, or prepend it
          description:    datasetDesc || cp.description || '',
          experiences:    Array.isArray(cp.experiences) ? cp.experiences : [],
          selected:       true,
          removed:        false,
          showActivities: false,
        });
      });
    });

    return places;
  }

  private extractCity(area_zone: string): string {
    if (!area_zone) return '';
    const parts = area_zone.split(',').map(p => p.trim());
    return parts[parts.length - 1];
  }

  private async resolveGpsCity(): Promise<void> {
    try {
      const coords = await this.osmService.getCurrentLocation();
      this.osmService.getCityFromCoordinates(coords.lat, coords.lon).subscribe({
        next: city => { this.gpsCity = city; },
        error: ()  => { this.gpsCity = this.homeCity; },
      });
    } catch {
      this.gpsCity = this.homeCity;
    }
  }

  // ── Active day helpers ─────────────────────────────────────────────────────

  get activeDay(): DayPlan {
    return this.dayPlans[this.activeDayIndex];
  }

  get isFirstDay(): boolean { return this.activeDayIndex === 0; }
  get isLastDay():  boolean { return this.activeDayIndex === this.dayPlans.length - 1; }

  setActiveDay(index: number): void {
    // Can only navigate to a day that is unlocked
    if (index > 0 && !this.dayPlans[index - 1]?.completedSteps.includes('safety')) return;
    this.activeDayIndex = index;
  }

  isDayUnlocked(index: number): boolean {
    if (index === 0) return true;
    return this.dayPlans[index - 1]?.completedSteps.includes('safety') ?? false;
  }

  isDayCompleted(index: number): boolean {
    return this.dayPlans[index]?.completedSteps.includes('safety') ?? false;
  }

  // ── Step navigation ────────────────────────────────────────────────────────

  get currentStepIndex(): number {
    return this.STEPS.indexOf(this.activeDay?.currentStep ?? 'places');
  }

  isStepCompleted(step: DayStep): boolean {
    return this.activeDay?.completedSteps.includes(step) ?? false;
  }

  isStepActive(step: DayStep): boolean {
    return this.activeDay?.currentStep === step;
  }

  canProceedFromStep(step: DayStep): boolean {
    const d = this.activeDay;
    if (!d) return false;
    switch (step) {
      case 'places':     return d.places.some(p => p.selected && !p.removed);
      case 'hotel':      return d.hotel !== null;
      case 'restaurant': return d.restaurant !== null;
      case 'transport':  return this.isTransportStepDone(d);
      case 'safety':     return true; // safety is always passable
      default:           return false;
    }
  }

  private isTransportStepDone(d: DayPlan): boolean {
    if (d.showIntercityTransport && !d.intercityTransport) return false;
    const localNeeded = d.localLegs.length > 0;
    if (localNeeded && d.localLegs.some(l => l.selectedMode === null)) return false;
    return true;
  }

  proceedToNextStep(): void {
    const d = this.activeDay;
    if (!d) return;

    const idx  = this.STEPS.indexOf(d.currentStep);
    const next = this.STEPS[idx + 1] as DayStep | undefined;

    if (!d.completedSteps.includes(d.currentStep)) {
      d.completedSteps.push(d.currentStep);
    }

    if (next) {
      d.currentStep = next;
      this.onStepEnter(next, d);
    } else {
      // All 5 steps done — show budget summary
      this.computeDayBudget(d);
      d.showBudgetSummary = true;
    }
  }

  goBackStep(): void {
    const d = this.activeDay;
    if (!d) return;
    const idx  = this.STEPS.indexOf(d.currentStep);
    if (idx > 0) {
      d.currentStep = this.STEPS[idx - 1];
    }
  }

  jumpToStep(step: DayStep): void {
    const d = this.activeDay;
    if (!d) return;
    const targetIdx  = this.STEPS.indexOf(step);
    const currentIdx = this.STEPS.indexOf(d.currentStep);
    // Can jump back freely; jump forward only to completed + 1
    if (targetIdx <= currentIdx || d.completedSteps.includes(this.STEPS[targetIdx - 1])) {
      d.currentStep = step;
    }
  }

  private onStepEnter(step: DayStep, d: DayPlan): void {
    switch (step) {
      case 'hotel':     this.loadHotels(d);     break;
      case 'transport': this.buildLocalLegs(d); this.loadIntercityTransport(d); break;
      case 'safety':    this.loadSafetyData(d); break;
    }
  }

  // ── STEP 1: Places ─────────────────────────────────────────────────────────

  togglePlace(place: PlaceItem): void {
    place.selected = !place.selected;
  }
  toggleActivities(place: PlaceItem): void {
    place.showActivities = !place.showActivities;
  }

  removePlace(place: PlaceItem): void {
    place.removed  = true;
    place.selected = false;
  }

  restorePlace(place: PlaceItem): void {
    place.removed  = false;
    place.selected = true;
  }

  get activePlaces(): PlaceItem[] {
    return this.activeDay?.places.filter(p => !p.removed) ?? [];
  }

  get removedPlaces(): PlaceItem[] {
    return this.activeDay?.places.filter(p => p.removed) ?? [];
  }

  get selectedPlaces(): PlaceItem[] {
    return this.activeDay?.places.filter(p => p.selected && !p.removed) ?? [];
  }

  getPlaceTypeColor(type: string): string {
    const map: Record<string, string> = {
      sightseeing: 'warning',
      cultural:    'tertiary',
      adventure:   'success',
      relaxation:  'primary',
    };
    return map[type] ?? 'medium';
  }

  getTimeOfDayLabel(t: string): string {
    const map: Record<string, string> = {
      morning:   '🌅 Morning',
      afternoon: '☀️ Afternoon',
      evening:   '🌆 Evening',
    };
    return map[t] ?? t;
  }

  // ── STEP 2: Hotel ──────────────────────────────────────────────────────────

  private loadHotels(d: DayPlan): void {
    if (d.hotelOptions.length > 0) return;
    d.hotelLoading = true;
    const city = this.extractCity(d.area_zone);

    this.accommodationService.getRecommendations(
      city,
      this.traveldata?.date ?? '',
      '',
      'medium',
      'couple',
    ).subscribe({
      next: list => {
        d.hotelOptions = list.sort((a, b) => a.price_per_night - b.price_per_night);
        d.hotelLoading = false;
      },
      error: () => { d.hotelLoading = false; },
    });
  }

  selectHotel(hotel: any): void {
    this.activeDay.hotel = hotel;
    this.activeDay.budgetBreakdown.hotel = hotel.price_per_night ?? 0;
  }

  // ── STEP 3: Restaurant ─────────────────────────────────────────────────────

  selectRestaurant(r: any): void {
    this.activeDay.restaurant = r;
    // Rough meal cost estimate: ₹ = 300, ₹₹ = 700, ₹₹₹ = 1400 (per person × 2)
    const priceMap: Record<string, number> = { '₹': 600, '₹₹': 1400, '₹₹₹': 2800 };
    this.activeDay.budgetBreakdown.food = priceMap[r.price_range ?? '₹₹'] ?? 1400;
  }

  // ── STEP 4: Transport ──────────────────────────────────────────────────────

  // 4a — Intercity (Day 1 and last day only)
  private loadIntercityTransport(d: DayPlan): void {
    if (!d.showIntercityTransport) return;
    if (d.intercityOptions.length > 0) return;
    d.intercityLoading = true;

    const from = this.isFirstDay ? (this.gpsCity || this.homeCity) : this.extractCity(d.area_zone);
    const to   = this.isLastDay  ? (this.gpsCity || this.homeCity) : this.extractCity(d.area_zone);
    const date = this.traveldata?.date ?? '';

    this.transportationService.getAllTransportOptions(from, to, date, null).subscribe({
      next: (bundle: any) => {
        const all = [
          ...(bundle.flights ?? []),
          ...(bundle.trains  ?? []),
          ...(bundle.buses   ?? []),
        ].sort((a, b) => a.price - b.price);
        d.intercityOptions = all;
        d.intercityLoading = false;
      },
      error: () => { d.intercityLoading = false; },
    });
  }

  selectIntercityTransport(option: any): void {
    this.activeDay.intercityTransport = option;
    this.activeDay.budgetBreakdown.transport += option.price ?? 0;
  }

  // 4b — Local legs between chosen places
  private buildLocalLegs(d: DayPlan): void {
    const chosen = d.places.filter(p => p.selected && !p.removed);
    if (chosen.length < 2) {
      d.localLegs = [];
      return;
    }

    d.localLegs = chosen.slice(0, -1).map((place, i) => {
      const next = chosen[i + 1];
      // Rough distance estimate — in a real app you'd call a routing API
      const distKm = parseFloat((Math.random() * 8 + 1).toFixed(1));
      return {
        from:           place.name,
        to:             next.name,
        distanceKm:     distKm,
        cabCost:        Math.round(distKm * 18),   // ₹18/km
        autoCost:       Math.round(distKm * 12),   // ₹12/km
        walkingMinutes: Math.round(distKm * 13),   // ~4.5 km/h
        selectedMode:   null,
      };
    });
  }

  selectLocalMode(leg: LocalTransportLeg, mode: 'cab' | 'auto' | 'walking'): void {
    leg.selectedMode = mode;
    // Recompute transport total from legs
    const legCost = this.activeDay.localLegs.reduce((sum, l) => {
      if (!l.selectedMode) return sum;
      if (l.selectedMode === 'cab')     return sum + l.cabCost;
      if (l.selectedMode === 'auto')    return sum + l.autoCost;
      return sum; // walking = free
    }, 0);
    this.activeDay.budgetBreakdown.transport =
      (this.activeDay.intercityTransport?.price ?? 0) + legCost;
  }

  getLegCost(leg: LocalTransportLeg, mode: 'cab' | 'auto' | 'walking'): number {
    if (mode === 'cab')     return leg.cabCost;
    if (mode === 'auto')    return leg.autoCost;
    return 0;
  }

  // ── STEP 5: Safety ─────────────────────────────────────────────────────────

  private loadSafetyData(d: DayPlan): void {
    if (d.nearbyHospitals.length > 0) return;
    d.safetyLoading = true;
    const city = this.extractCity(d.area_zone);

    // Use OSM to geocode the city then find nearby hospitals/police
    this.osmService.geocodeLocation(city, d.area_zone).subscribe({
      next: (geo: any) => {
        if (!geo) { d.safetyLoading = false; return; }
        const lat = parseFloat(geo.lat);
        const lon = parseFloat(geo.lon);

        // hospitals
        this.osmService.searchNearby(lat, lon, 'hospital', 5000).subscribe({
          next: (results: any[]) => {
            d.nearbyHospitals = results.slice(0, 3).map(r => ({
              name:    r.display_name?.split(',')[0] ?? 'Hospital',
              address: r.display_name ?? '',
              lat:     r.lat,
              lon:     r.lon,
            }));
          },
        });

        // police stations
        this.osmService.searchNearby(lat, lon, 'police', 5000).subscribe({
          next: (results: any[]) => {
            d.nearbyPoliceStations = results.slice(0, 3).map(r => ({
              name:    r.display_name?.split(',')[0] ?? 'Police Station',
              address: r.display_name ?? '',
              lat:     r.lat,
              lon:     r.lon,
            }));
            d.safetyLoading = false;
          },
          error: () => { d.safetyLoading = false; },
        });
      },
      error: () => { d.safetyLoading = false; },
    });
  }

  // ── Budget summary ─────────────────────────────────────────────────────────

  private computeDayBudget(d: DayPlan): void {
    d.dayBudget =
      d.budgetBreakdown.hotel      +
      d.budgetBreakdown.food       +
      d.budgetBreakdown.transport  +
      d.budgetBreakdown.activities;

    this.spentBudget = this.dayPlans.reduce((sum, plan) => sum + plan.dayBudget, 0);
  }

  get budgetProgress(): number {
    if (!this.totalBudget) return 0;
    return Math.min(this.spentBudget / this.totalBudget, 1);
  }

  get isOverBudget(): boolean {
    return this.spentBudget > this.totalBudget;
  }

  get remainingBudget(): number {
    return this.totalBudget - this.spentBudget;
  }

  formatINR(amount: number): string {
    return `₹${Math.round(amount).toLocaleString('en-IN')}`;
  }

  // Called when user clicks "Confirm day & continue" from budget summary
  confirmDayAndContinue(): void {
    const d = this.activeDay;
    d.showBudgetSummary = false;

    if (!d.completedSteps.includes('safety')) {
      d.completedSteps.push('safety');
    }

    if (!this.isLastDay) {
      // Unlock and move to next day
      this.activeDayIndex++;
      this.dayPlans[this.activeDayIndex].currentStep = 'places';
    } else {
      // All days done — go to final summary
      this.router.navigate(['/tabs/tab2']);
    }
  }

  // ── Final plan completeness ────────────────────────────────────────────────

  get allDaysCompleted(): boolean {
    return this.dayPlans.every(d => d.completedSteps.includes('safety'));
  }

  get completedDaysCount(): number {
    return this.dayPlans.filter(d => d.completedSteps.includes('safety')).length;
  }

  // ── Misc helpers ───────────────────────────────────────────────────────────

  getRatingStars(r: number): string {
    const full  = Math.floor(r);
    const half  = r % 1 >= 0.5 ? 1 : 0;
    const empty = 5 - full - half;
    return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
  }

  getHotelTypeColor(type: string): string {
    const map: Record<string, string> = {
      hotel:      'primary',
      resort:     'success',
      guesthouse: 'tertiary',
      hostel:     'medium',
    };
    return map[type] ?? 'primary';
  }

  

  getPriceRangeColor(p: string): string {
    const map: Record<string, string> = { '₹': 'success', '₹₹': 'warning', '₹₹₹': 'danger' };
    return map[p] ?? 'medium';
  }

  openInMaps(lat: string, lon: string, name: string): void {
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`;
    window.open(url, '_blank');
  }

  // ── INTERCITY BOOKING (mirrors TransportationPage) ─────────────────────────




// Helpers reused from TransportationPage
getTransportIcon(type: string): string {
  const map: Record<string, string> = { flight: 'airplane-outline', train: 'train-outline', bus: 'bus-outline' };
  return map[type] ?? 'car-outline';
}
onIntercitySelected(payload: IntercitySelectedPayload): void {
this.activeDay.intercityTransport = payload.option;
this.activeDay.budgetBreakdown.transport += payload.totalPrice;
this.bookingStore.saveTransportBooking(payload.booking, payload.storePayload);
}

// Helper to get journeyFrom (used in booking store call)
private get journeyFrom(): string { return this.traveldata?.from ?? ''; }
private get journeyTo():   string { return this.traveldata?.to ?? ''; }
}