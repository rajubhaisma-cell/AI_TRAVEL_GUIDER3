import { Component, OnInit, OnDestroy } from '@angular/core';
import {
  IonHeader, IonToolbar, IonItem, IonLabel, IonText, IonRow,
  IonButton, IonIcon, IonCol, IonSearchbar, IonContent, IonSpinner
} from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import {OsmService} from '../service/osm/osm';

import { addIcons } from 'ionicons';
import { ChatbotComponent } from '../components/chatbot/chatbot/chatbot.component';
import { chevronDownOutline, location, cart, notifications, options, searchOutline, closeOutline } from 'ionicons/icons';
import { ListHeadingComponent } from '../components/list-heading/list-heading.component';
import { BannerComponent } from '../components/banner/banner.component';
import { CategoriesComponent } from '../components/categories/categories.component';
import { TourplaceComponent } from '../components/tourplace/tourplace.component';
import { Place, Package } from 'src/app/interfaces/place';
import { Placeservice } from 'src/app/service/placeservice/placeservice';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';

export interface SearchResult {
  place: Place;
  package: Package;
  matchedOn: 'place' | 'package' | 'type' | 'location';
}

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonItem, IonLabel, IonText, IonRow, IonButton,
    IonCol, IonIcon, IonSearchbar, IonContent, IonSpinner,
    ListHeadingComponent, BannerComponent, CategoriesComponent,
    TourplaceComponent, CommonModule, ChatbotComponent
  ],
})
export class Tab1Page implements OnInit, OnDestroy {

  places: Place[] = [];
  searchResults: SearchResult[] = [];
  isSearching: boolean = false;
  showDropdown: boolean = false;
  searchQuery: string = '';

  currentLocation: string = 'Detecting location...';
  locationLoading: boolean = false;

  private destroy$ = new Subject<void>();
  private locationTimeout: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private router: Router,
    private placeService: Placeservice,
    private osmService: OsmService
  ) {
    addIcons({ location, chevronDownOutline, cart, notifications, options, searchOutline, closeOutline });
  }

  ngOnInit() {
    this.places = this.placeService.getAllPlaces();
    this.detectLocation();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.locationTimeout) clearTimeout(this.locationTimeout);
  }

  // ─── Location ───────────────────────────────────────────────────────────────

  async detectLocation() {
    if (this.locationLoading) return;
    this.locationLoading = true;

    this.locationTimeout = setTimeout(() => {
      this.currentLocation = 'Location unavailable';
      this.locationLoading = false;
    }, 10000);

    try {
      const coords = await this.osmService.getCurrentLocation();
      clearTimeout(this.locationTimeout!);

      this.osmService.getCityFromCoordinates(coords.lat, coords.lon)
        .pipe(take(1), takeUntil(this.destroy$))
        .subscribe({
          next: (cityName) => {
            this.currentLocation = cityName;
            this.locationLoading = false;
          },
          error: () => {
            this.currentLocation = 'Location unavailable';
            this.locationLoading = false;
          }
        });

    } catch {
      clearTimeout(this.locationTimeout!);
      this.currentLocation = 'Location unavailable';
      this.locationLoading = false;
    }
  }

  onLocationClick() {
    this.detectLocation();
  }

  // ─── Search ─────────────────────────────────────────────────────────────────

  onSearchInput(event: CustomEvent) {
    const query = (event.detail.value ?? '').trim().toLowerCase();
    this.searchQuery = query;

    if (!query) {
      this.clearSearch();
      return;
    }

    this.isSearching = true;
    this.showDropdown = true;
    this.searchResults = this.buildSearchResults(query);
    this.isSearching = false;
  }

  onSearchClear() {
    this.clearSearch();
  }

  onSearchBlur() {
    // Small delay so tap on result registers before dropdown closes
    setTimeout(() => {
      this.showDropdown = false;
    }, 200);
  }

  onSearchFocus() {
    if (this.searchQuery) {
      this.showDropdown = true;
    }
  }

  clearSearch() {
    this.searchQuery = '';
    this.searchResults = [];
    this.showDropdown = false;
    this.isSearching = false;
  }

  navigateToPackage(result: SearchResult) {
  this.showDropdown = false;
  this.router.navigate(['/tabs/tab1/places', result.place.id]);
}

  getMatchLabel(matchedOn: string): string {
    switch (matchedOn) {
      case 'package':  return 'Package match';
      case 'type':     return 'Category match';
      case 'location': return 'Location match';
      default:         return 'Place match';
    }
  }

  // ─── Search Logic ────────────────────────────────────────────────────────────

  private buildSearchResults(query: string): SearchResult[] {
    const results: SearchResult[] = [];

    for (const place of this.places) {
      for (const pkg of place.packages ?? []) {
        const matchedOn = this.getMatchType(query, place, pkg);
        if (matchedOn) {
          results.push({ place, package: pkg, matchedOn });
        }
      }
    }

    // Sort: place name matches first, then package, then type, then location
    const order = { place: 0, package: 1, type: 2, location: 3 };
    return results.sort((a, b) => order[a.matchedOn] - order[b.matchedOn]);
  }

  private getMatchType(
    query: string,
    place: Place,
    pkg: Package
  ): SearchResult['matchedOn'] | null {
    if (
      place.name.toLowerCase().includes(query)
    ) return 'place';

    if (
      pkg.package_name.toLowerCase().includes(query)
    ) return 'package';

    if (
      place.type?.toLowerCase().includes(query)
    ) return 'type';

    if (
      place.city?.toLowerCase().includes(query) ||
      place.state?.toLowerCase().includes(query) ||
      place.country?.toLowerCase().includes(query)
    ) return 'location';

    return null;
  }
} 