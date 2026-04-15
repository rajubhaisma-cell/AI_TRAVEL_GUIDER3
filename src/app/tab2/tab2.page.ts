import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonCard, IonCardContent, IonCardHeader, IonCardTitle,
  IonBadge, IonIcon, IonButton, IonSpinner, IonNote
} from '@ionic/angular/standalone';
import { Subscription, interval } from 'rxjs';
import { addIcons } from 'ionicons';
import {
  airplaneOutline, trainOutline, busOutline,
  bedOutline, locationOutline, timeOutline,
  calendarOutline, checkmarkCircleOutline,
  cardOutline, refreshOutline, navigateOutline
} from 'ionicons/icons';
import { BookingStoreService, ActiveTrip } from 'src/app/service/BookingStore/booking-store';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonCard, IonCardContent, IonCardTitle, IonCardHeader,
    IonBadge, IonIcon, IonButton]
})
export class Tab2Page implements OnInit, OnDestroy {

  trip: ActiveTrip | null = null;

  // Countdown
  countdown = { days: 0, hours: 0, minutes: 0, seconds: 0 };
  countdownLabel = '';

  // Progress
  tripProgressPercent = 0;
  tripStatus: 'upcoming' | 'ongoing' | 'completed' = 'upcoming';

  private tripSub!: Subscription;
  private timerSub!: Subscription;

  constructor(
    private bookingStore: BookingStoreService,
    private router: Router
  ) {
    addIcons({
      airplaneOutline, trainOutline, busOutline,
      bedOutline, locationOutline, timeOutline,
      calendarOutline, checkmarkCircleOutline,
      cardOutline, refreshOutline, navigateOutline
    });
  }

  // ─── Lifecycle ──────────────────────────────────────────────────────────────

  ngOnInit() {
    this.tripSub = this.bookingStore.currentTrip$.subscribe(trip => {
      this.trip = trip;
      if (trip) {
        this.calculateProgress();
        this.startCountdown();
      }
    });
  }

  ngOnDestroy() {
    if (this.tripSub)  this.tripSub.unsubscribe();
    if (this.timerSub) this.timerSub.unsubscribe();
  }

  // ─── Countdown ──────────────────────────────────────────────────────────────

  private startCountdown(): void {
    if (this.timerSub) this.timerSub.unsubscribe();

    this.timerSub = interval(1000).subscribe(() => {
      this.updateCountdown();
      this.calculateProgress();
    });

    this.updateCountdown();
  }

  private updateCountdown(): void {
    if (!this.trip) return;

    const now  = new Date().getTime();

    // Countdown to departure
    const departureDate = new Date(
      `${this.trip.departureTransport?.journeyDate}T${this.trip.departureTransport?.departureTime || '00:00'}`
    ).getTime();

    const tripEnd = new Date(this.trip.tripEndDate).getTime();

    if (now < departureDate) {
      // Before departure — count down to it
      this.tripStatus    = 'upcoming';
      this.countdownLabel = 'Departure in';
      const diff = departureDate - now;
      this.countdown = this.msToCountdown(diff);

    } else if (now >= departureDate && now < tripEnd) {
      // Trip is ongoing
      this.tripStatus     = 'ongoing';
      this.countdownLabel = 'Trip ends in';
      const diff = tripEnd - now;
      this.countdown = this.msToCountdown(diff);

    } else {
      // Trip completed
      this.tripStatus     = 'completed';
      this.countdownLabel = 'Trip completed';
      this.countdown      = { days: 0, hours: 0, minutes: 0, seconds: 0 };
      if (this.timerSub) this.timerSub.unsubscribe();
    }
  }

  private msToCountdown(ms: number) {
    const totalSeconds = Math.floor(ms / 1000);
    return {
      days:    Math.floor(totalSeconds / 86400),
      hours:   Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60
    };
  }

  // ─── Progress ───────────────────────────────────────────────────────────────

  private calculateProgress(): void {
    if (!this.trip) return;

    const now   = new Date().getTime();
    const start = new Date(this.trip.tripStartDate).getTime();
    const end   = new Date(this.trip.tripEndDate).getTime();

    if (now <= start) {
      this.tripProgressPercent = 0;
    } else if (now >= end) {
      this.tripProgressPercent = 100;
    } else {
      this.tripProgressPercent = Math.round(((now - start) / (end - start)) * 100);
    }
  }

  // ─── Helpers ────────────────────────────────────────────────────────────────

  getTransportIcon(type: string): string {
    switch (type) {
      case 'flight': return 'airplane-outline';
      case 'train':  return 'train-outline';
      case 'bus':    return 'bus-outline';
      default:       return 'navigate-outline';
    }
  }

  getStatusColor(): string {
    switch (this.tripStatus) {
      case 'upcoming':  return 'primary';
      case 'ongoing':   return 'success';
      case 'completed': return 'medium';
    }
  }

  getStatusLabel(): string {
    switch (this.tripStatus) {
      case 'upcoming':  return 'Upcoming';
      case 'ongoing':   return 'Ongoing';
      case 'completed': return 'Completed';
    }
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric'
    });
  }

  clearTrip(): void {
    this.bookingStore.clearTrip();
    this.tripProgressPercent = 0;
    this.tripStatus = 'upcoming';
  }

  goToPlanner(): void {
    this.router.navigate(['/tabs/tab1']);
  }
}