import { Component, CUSTOM_ELEMENTS_SCHEMA, input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Place } from 'src/app/interfaces/place';
import { addIcons } from 'ionicons';
import { ActivatedRoute } from '@angular/router';
import { calendarOutline, heart, locationOutline, star, timeOutline } from 'ionicons/icons';
import { RouterLink } from '@angular/router';

// add RouterLink to imports array

@Component({
  selector: 'app-tourplace',
  templateUrl: './tourplace.component.html',
  styleUrls: ['./tourplace.component.scss'],
  imports: [CommonModule,RouterLink],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class TourplaceComponent  implements OnInit {
  
  
  
  place = input<Place>();

  currency = '₹';

  item = this.place;
  

  constructor(private route: ActivatedRoute) { 
    addIcons({
      star,heart,locationOutline,timeOutline,calendarOutline
      
    }
)
  }

  ngOnInit() {
    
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
  
  
  

}
