import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Place } from 'src/app/interfaces/place';
import { Package } from 'src/app/interfaces/package';
import { Placeservice } from 'src/app/service/placeservice/placeservice';
import { CommonModule } from '@angular/common';
import { addIcons } from 'ionicons';
import {
  arrowBackOutline,
  calendarOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  heart,
  locationOutline,
  openOutline,
  star,
  timeOutline,
  accessibilityOutline,
  restaurantOutline,
  bedOutline,
  starOutline,
  pricetagOutline,
  peopleOutline,
  checkmarkDoneOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-tourplace-detail',
  templateUrl: './tourplace-detail.component.html',
  styleUrls: ['./tourplace-detail.component.scss'],
  imports: [CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class TourplaceDetailComponent implements OnInit {

  currency = '₹';
  place!: Place;
  selectedPackage!: Package;
  pricingMode: 'per_person' | 'per_group' = 'per_person';

  constructor(
    private route: ActivatedRoute,
    private placeService: Placeservice,
    private router: Router
  ) {
    addIcons({
      arrowBackOutline,
      calendarOutline,
      checkmarkCircleOutline,
      closeCircleOutline,
      heart,
      locationOutline,
      openOutline,
      star,
      timeOutline,
      accessibilityOutline,
      restaurantOutline,
      bedOutline,
      starOutline,
      pricetagOutline,
      peopleOutline,
      checkmarkDoneOutline
    });
  }

  ngOnInit() {
    const id = +this.route.snapshot.paramMap.get('id')!;
    this.place = this.placeService.getPlaceById(id)!;
    this.selectedPackage = this.place.packages.find(p => p.is_default)!;
  }

  selectPackage(pkg: Package) {
    this.selectedPackage = pkg;
    // reset to per_person if group pricing not available
    if (!pkg.price_per_group) {
      this.pricingMode = 'per_person';
    }
  }

  setPricingMode(mode: 'per_person' | 'per_group') {
    this.pricingMode = mode;
  }

  getActivePrice(): number {
    if (this.pricingMode === 'per_group' && this.selectedPackage.price_per_group) {
      return this.selectedPackage.price_per_group;
    }
    return this.selectedPackage.price_per_person;
  }

  getStarArray(stars: number): number[] {
    return Array(stars).fill(0);
  }

  getTagColor(tag?: string): string {
    const map: { [key: string]: string } = {
      'Best Seller': 'success',
      'Most Popular': 'primary',
      'Premium': 'warning',
      'Best Value': 'tertiary'
    };
    return map[tag ?? ''] || 'medium';
  }

  getTypeColor(type: string): string {
    const colorMap: { [key: string]: string } = {
      'historical': 'tertiary',
      'beach': 'primary',
      'adventure': 'warning',
      'nature': 'success',
      'cultural': 'secondary',
      'religious': 'medium'
    };
    return colorMap[type] || 'medium';
  }

  goBack() {
    this.router.navigate(['/tabs/tab1']);
  }
}