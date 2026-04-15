
import { Category } from 'src/app/interfaces/category';
import { Component, CUSTOM_ELEMENTS_SCHEMA, input, OnInit } from '@angular/core';
import { IonicSlides, IonCol } from '@ionic/angular/standalone';
import {  Router } from '@angular/router'; 
import { addIcons } from 'ionicons';
import { airplaneOutline, carSportOutline, ellipsisHorizontalCircleOutline, homeOutline } from 'ionicons/icons';

@Component({
  selector: 'app-categories',
  templateUrl: './categories.component.html',        
  styleUrls: ['./categories.component.scss'],
  imports: [IonCol, ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CategoriesComponent  implements OnInit {
  swiperModules = [IonicSlides];
  categories = input<Category[]>([
     {
      id: 1,
      name: 'Cars',
      icon: 'car-sport-outline',
     
    },
    {
      id: 2,
      name: 'Flights',
      icon: 'airplane-outline',
      
    },
    {
      id: 3,
      name: 'Hotels',
      icon: 'home-outline',
    
    },
    {
      id: 4,
      name: 'More',
      icon: 'ellipsis-horizontal-circle-outline',
    },
  ]);
  
  constructor(private router:Router) {
    addIcons({
      airplaneOutline,carSportOutline,homeOutline,ellipsisHorizontalCircleOutline
    }
)
   }

  ngOnInit() {}
  navigateTo(path: string) {
    this.router.navigate([path]);
  }

}
