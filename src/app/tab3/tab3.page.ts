import { Component } from '@angular/core';
import { IonSpinner } from '@ionic/angular/standalone';
// add IonSpinner to the imports: [...] array
import {
  IonButton, IonList, IonSelect, IonSelectOption, IonLabel,
  IonInput, IonItem, IonHeader, IonToolbar, IonTitle, IonContent,
  IonCol, IonGrid, IonRow, IonIcon, IonNote
} from '@ionic/angular/standalone';
import { ExploreContainerComponent } from '../explore-container/explore-container.component';
import { addIcons } from 'ionicons';
import {
  airplaneOutline, calendarOutline, logoUsd,
  informationCircleOutline, personOutline, heartOutline, sparklesOutline
} from 'ionicons/icons';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Api } from '../service/api/api';
import { Router } from '@angular/router';
import { GroqService } from '../service/GroqService/groq-service'; // ← NEW

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  imports: [
    IonButton, IonList, IonSelect, IonSelectOption, IonLabel,
    IonInput, IonItem, IonRow, IonCol, IonGrid,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonIcon, IonNote, ExploreContainerComponent,
    CommonModule, FormsModule,IonSpinner
  ],
})
export class Tab3Page {

  // ─── Form Fields ──────────────────────────────────────────────────────────
  CurrentLocation: string = '';
  Destination: string     = '';
  Budget: number          = 0;
  TravelStyle: string     = '';
  Intrests: string        = '';          // kept as-is to match your HTML [(ngModel)]

  // ─── Date Fields ──────────────────────────────────────────────────────────
  StartDate: string = '';
  EndDate: string   = '';

  // ─── Computed / UI State ──────────────────────────────────────────────────
  Days: number      = 0;
  DateError: string = '';
  isLoading: boolean = false;   // ← NEW: controls button spinner state

  constructor(
    private dataservice: Api,
    private router: Router,
    private groqService: GroqService  // ← NEW
  ) {
    addIcons({
      airplaneOutline, calendarOutline, logoUsd,
      informationCircleOutline, personOutline, heartOutline, sparklesOutline
    });
  }

  ngOnInit() {}

  // ─── Date Logic (unchanged) ───────────────────────────────────────────────
  onDateChange(): void {
    this.DateError = '';
    this.Days = 0;

    if (!this.StartDate || !this.EndDate) return;

    const start = new Date(this.StartDate);
    const end   = new Date(this.EndDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) {
      this.DateError = 'Start date cannot be in the past.';
      return;
    }
    if (end <= start) {
      this.DateError = 'End date must be after start date.';
      return;
    }

    const diffMs = end.getTime() - start.getTime();
    this.Days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  }

  get todayISO(): string {
    return new Date().toISOString().split('T')[0];
  }

  // ─── Submit: now calls Groq instead of Python backend ────────────────────
  async fetchPosts(): Promise<void> {
    if (this.Days <= 0 || this.DateError) return;

    this.isLoading = true;

    try {
      // Call Groq with dataset-enriched prompt
      const recommendation = await this.groqService.generateTravelPlan({
        currentLocation: this.CurrentLocation,
        destination:     this.Destination,
        budget:          this.Budget,
        travelStyle:     this.TravelStyle,
        interests:       this.Intrests,
        startDate:       this.StartDate,
        endDate:         this.EndDate,
        days:            this.Days
      });

      // Push to shared dataservice — same shape your travel-planner page expects
      this.dataservice.get_data({
        ...recommendation,
        from:        this.CurrentLocation,
        to:          this.Destination,
        date:        this.StartDate,
        travelStyle: this.TravelStyle
      });

      // Navigate to display page — same as before
      this.router.navigate(['tab3/travel-planner']);

    } catch (err) {
      console.error('[Tab3] Groq plan generation failed:', err);
      // Optional: show an alert or toast here
    } finally {
      this.isLoading = false;
    }
  }
}