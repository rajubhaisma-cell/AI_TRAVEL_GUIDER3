// intercity-transport.component.ts
// ─────────────────────────────────────────────────────────────────────────────
// Standalone Angular component that handles all intercity transport UI:
//   • Tab switching (recommended / flights / trains / buses)
//   • Booking sheet (passenger → seat → payment → confirmation)
//
// Usage in travel-planner.page.html (Step 4 — Transport):
//
//   <app-intercity-transport
//     [dayPlan]="activeDay"
//     [isFirstDay]="isFirstDay"
//     [isLastDay]="isLastDay"
//     [travelDate]="traveldata?.date"
//     [journeyFrom]="traveldata?.from"
//     [journeyTo]="traveldata?.to"
//     (transportSelected)="onIntercitySelected($event)">
//   </app-intercity-transport>
//
// In travel-planner.page.ts add:
//
//   onIntercitySelected(payload: IntercitySelectedPayload): void {
//     this.activeDay.intercityTransport = payload.option;
//     this.activeDay.budgetBreakdown.transport += payload.totalPrice;
//     this.bookingStore.saveTransportBooking(payload.booking, payload.storePayload);
//   }
// ─────────────────────────────────────────────────────────────────────────────

import {
  Component,
  Input,
  Output,
  EventEmitter,
  CUSTOM_ELEMENTS_SCHEMA,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  IonBadge, IonButton, IonIcon, IonSpinner,
} from '@ionic/angular/standalone';

import { addIcons } from 'ionicons';
import {
  trainOutline, airplaneOutline, arrowForwardOutline,
  checkmarkDoneOutline, closeOutline, chevronBackOutline,
  chevronForwardOutline, phonePortraitOutline, cardOutline,
  globeOutline, walletOutline,
} from 'ionicons/icons';

import { DayPlan, IntercityBookingState } from  'src/app/tab3/travel-planner/travel-planner.page';

// ── Payload emitted to parent when a booking is confirmed ─────────────────────
export interface IntercitySelectedPayload {
  option:       any;
  totalPrice:   number;
  booking:      any;   // the completedBooking snapshot
  storePayload: any;   // shape expected by BookingStoreService.saveTransportBooking
}

// ── Component ─────────────────────────────────────────────────────────────────
@Component({
  selector:    'app-intercity-transport',
  templateUrl: './intercity-transport.component.html',
  styleUrls:   ['./intercity-transport.component.scss'],
  standalone:  true,
  schemas:     [CUSTOM_ELEMENTS_SCHEMA],
  imports: [
    CommonModule,
    FormsModule,
    IonBadge, IonButton, IonIcon, IonSpinner,
  ],
})
export class IntercityTransportComponent {

  // ── Inputs ─────────────────────────────────────────────────────────────────
  @Input() dayPlan!:     DayPlan;
  @Input() isFirstDay:   boolean = false;
  @Input() isLastDay:    boolean = false;
  @Input() travelDate:   string  = '';
  @Input() journeyFrom:  string  = '';
  @Input() journeyTo:    string  = '';

  // ── Output ─────────────────────────────────────────────────────────────────
  @Output() transportSelected = new EventEmitter<IntercitySelectedPayload>();

  // ── Constructor ────────────────────────────────────────────────────────────
  constructor() {
    addIcons({
      trainOutline, airplaneOutline, arrowForwardOutline,
      checkmarkDoneOutline, closeOutline, chevronBackOutline,
      chevronForwardOutline, phonePortraitOutline, cardOutline,
      globeOutline, walletOutline,
    });
  }

  // ── Tab switching ──────────────────────────────────────────────────────────

  setTab(tab: IntercityBookingState['activeTransportTab']): void {
    this.dayPlan.booking.activeTransportTab = tab;
  }

  get activeList(): any[] {
    const d = this.dayPlan;
    if (!d?.intercityOptions?.length) return [];

    const tab = d.booking.activeTransportTab;
    if (tab === 'recommended') return [d.intercityOptions[0]];

    const typeMap: Record<string, string> = {
      flights: 'flight',
      trains:  'train',
      buses:   'bus',
    };
    return d.intercityOptions.filter(o => o.type === typeMap[tab]);
  }

  isBooked(option: any): boolean {
    return (
      this.dayPlan?.intercityTransport?.operator       === option.operator &&
      this.dayPlan?.intercityTransport?.departure_time === option.departure_time
    );
  }

  // ── Booking sheet ──────────────────────────────────────────────────────────

  openBooking(option: any): void {
    if (option.availability === 'sold_out') return;
    const b = this.dayPlan.booking;
    b.selectedOption   = option;
    b.bookingStep      = 'passenger';
    b.showBookingSheet = true;
    b.completedBooking = null;
    this.resetForm();
  }

  closeBooking(): void {
    this.dayPlan.booking.showBookingSheet = false;
    this.dayPlan.booking.selectedOption   = null;
  }

  private resetForm(): void {
    const b = this.dayPlan.booking;
    b.passengerCount  = 1;
    b.passenger       = { name: '', age: 0, gender: 'Male', seatPreference: '' };
    b.contactPhone    = '';
    b.contactEmail    = '';
    b.extraPassengers = [];
    b.selectedSeats   = [];
    b.selectedCoach   = '';
    b.paymentMethod   = 'upi';
    b.upiId           = '';
    b.cardNumber      = '';
    b.cardExpiry      = '';
    b.cardCvv         = '';
    b.cardName        = '';
    b.selectedBank    = '';
    b.selectedWallet  = '';
  }

  // ── Passenger count ────────────────────────────────────────────────────────

  decrementPassengers(): void {
    const b = this.dayPlan.booking;
    if (b.passengerCount > 1) {
      b.passengerCount--;
      this.syncExtraPassengers();
    }
  }

  incrementPassengers(): void {
    const b = this.dayPlan.booking;
    if (b.passengerCount < 10) {
      b.passengerCount++;
      this.syncExtraPassengers();
    }
  }

  private syncExtraPassengers(): void {
    const b         = this.dayPlan.booking;
    const extraNeed = b.passengerCount - 1;
    while (b.extraPassengers.length < extraNeed) {
      b.extraPassengers.push({ name: '', age: 0 });
    }
    b.extraPassengers = b.extraPassengers.slice(0, extraNeed);
    b.selectedSeats   = b.selectedSeats.slice(0, b.passengerCount);
  }

  // ── Passenger validation ───────────────────────────────────────────────────

  get passengerValid(): boolean {
    const b = this.dayPlan.booking;
    const primaryOk =
      b.passenger.name.trim().length > 0         &&
      b.passenger.age  > 0 && b.passenger.age < 120 &&
      !!b.passenger.gender                         &&
      b.contactPhone.length === 10                 &&
      b.contactEmail.includes('@');
    const extrasOk = b.extraPassengers.every(
      p => p.name.trim().length > 0 && p.age > 0 && p.age < 120,
    );
    return primaryOk && extrasOk;
  }

  // ── Seat selection ─────────────────────────────────────────────────────────

  get seatList(): any[] {
    const opt = this.dayPlan?.booking.selectedOption;
    if (!opt) return [];
    if (opt.type === 'train'  && opt.trainSeatLayout)  return opt.trainSeatLayout.seats;
    if (opt.type === 'flight' && opt.flightSeatLayout) return opt.flightSeatLayout.seats;
    if (opt.type === 'bus'    && opt.busSeatLayout)    return opt.busSeatLayout.seats;
    return [];
  }

  get filteredSeats(): any[] {
    const b = this.dayPlan?.booking;
    if (!b) return [];
    if (b.selectedOption?.type === 'train' && b.selectedCoach) {
      return this.seatList.filter((s: any) => s.coach === b.selectedCoach);
    }
    return this.seatList;
  }

  get coaches(): string[] {
    const opt = this.dayPlan?.booking.selectedOption;
    return (opt?.type === 'train' && opt.trainSeatLayout)
      ? opt.trainSeatLayout.coaches
      : [];
  }

  selectSeat(seat: any): void {
    if (!seat.isAvailable) return;
    const b   = this.dayPlan.booking;
    const key = `${seat.coach ?? ''}-${seat.seatNumber}-${seat.berth ?? seat.position ?? seat.deck ?? ''}`;
    const idx = b.selectedSeats.indexOf(key);
    if (idx > -1) {
      b.selectedSeats.splice(idx, 1);
    } else if (b.selectedSeats.length < b.passengerCount) {
      b.selectedSeats.push(key);
      if (seat.coach) b.selectedCoach = seat.coach;
    }
  }

  isSeatSelected(seat: any): boolean {
    const key = `${seat.coach ?? ''}-${seat.seatNumber}-${seat.berth ?? seat.position ?? seat.deck ?? ''}`;
    return this.dayPlan.booking.selectedSeats.includes(key);
  }

  get seatsStillNeeded(): number {
    const b = this.dayPlan.booking;
    return b.passengerCount - b.selectedSeats.length;
  }

  skipSeatSelection(): void {
    const b = this.dayPlan.booking;
    b.selectedSeats = Array.from(
      { length: b.passengerCount },
      (_, i) => `Auto ${i + 1}`,
    );
    b.bookingStep = 'payment';
  }

  // ── Payment ────────────────────────────────────────────────────────────────

  get totalPrice(): number {
    const b = this.dayPlan.booking;
    return (b.selectedOption?.price ?? 0) * b.passengerCount;
  }

  get paymentValid(): boolean {
    const b = this.dayPlan.booking;
    switch (b.paymentMethod) {
      case 'upi':        return b.upiId.includes('@') && b.upiId.length > 4;
      case 'card':       return b.cardNumber.length === 16 && b.cardExpiry.length === 5 && b.cardCvv.length === 3 && b.cardName.trim().length > 0;
      case 'netbanking': return b.selectedBank.length > 0;
      case 'wallet':     return b.selectedWallet.length > 0;
      default:           return false;
    }
  }

  confirmBooking(): void {
    const b   = this.dayPlan.booking;
    const opt = b.selectedOption;
    if (!this.paymentValid || !opt) return;

    b.bookingProcessing = true;

    setTimeout(() => {
      const prefix = opt.type === 'flight' ? 'FLT' :
                     opt.type === 'train'  ? 'TRN' : 'BUS';

      const completedBooking = {
        bookingId:       `${prefix}${Date.now().toString().slice(-8).toUpperCase()}`,
        status:          'confirmed',
        passenger:       { ...b.passenger },
        extraPassengers: b.extraPassengers.map((p: any) => ({ ...p })),
        passengerCount:  b.passengerCount,
        contactPhone:    b.contactPhone,
        contactEmail:    b.contactEmail,
        paymentMethod:   b.paymentMethod,
        amountPaid:      this.totalPrice,
        bookedAt:        new Date().toISOString(),
        selectedSeat:    b.selectedSeats.join(', '),
      };

      b.completedBooking = completedBooking;

      // Build the store payload expected by BookingStoreService
      const storePayload = {
        type:          opt.type,
        operator:      opt.operator,
        from:          opt.origin?.airport_name ?? this.journeyFrom,
        fromDistrict:  opt.origin?.district     ?? '',
        fromState:     opt.origin?.state        ?? '',
        fromIata:      opt.origin?.iata_code    ?? '',
        to:            opt.destination?.airport_name ?? this.journeyTo,
        toDistrict:    opt.destination?.district     ?? '',
        toState:       opt.destination?.state        ?? '',
        toIata:        opt.destination?.iata_code    ?? '',
        departureTime: opt.departure_time,
        arrivalTime:   opt.arrival_time,
        journeyDate:   this.travelDate,
        duration_hours: opt.duration_hours,
        price:          this.totalPrice,
        destination:    this.journeyTo,
        tripEndDate:    this.travelDate,
        journeyType:    this.isLastDay ? 'return' : 'departure',
      };

      // Notify parent
      this.transportSelected.emit({
        option:       opt,
        totalPrice:   this.totalPrice,
        booking:      completedBooking,
        storePayload,
      });

      b.bookingProcessing = false;
      b.bookingStep       = 'confirmation';
    }, 2000);
  }

  // ── Display helpers ────────────────────────────────────────────────────────

  getTransportIcon(type: string): string {
    const map: Record<string, string> = {
      flight: 'airplane-outline',
      train:  'train-outline',
      bus:    'bus-outline',
    };
    return map[type] ?? 'car-outline';
  }

  getAvailabilityColor(a: string): string {
    const map: Record<string, string> = {
      available: 'success',
      waitlist:  'warning',
      rac:       'warning',
      sold_out:  'danger',
    };
    return map[a] ?? 'medium';
  }

  getAvailabilityLabel(a: string): string {
    const map: Record<string, string> = {
      available: '✓ Available',
      waitlist:  '⏳ Waitlist',
      rac:       '~ RAC',
      sold_out:  '✕ Sold Out',
    };
    return map[a] ?? a;
  }

  formatDuration(hours: number): string {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }
}