import { Component,CUSTOM_ELEMENTS_SCHEMA, input,  OnInit } from '@angular/core';
import { IonRow, IonicSlides } from '@ionic/angular/standalone';
import { Banner } from 'src/app/interfaces/banner';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-banner',
  templateUrl: './banner.component.html',
  styleUrls: ['./banner.component.scss'],
  imports: [IonRow,CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class BannerComponent  implements OnInit {
 swiperModules = [IonicSlides];
 bannerImages = input<Banner[]>([
    { id: '1', banner: 'assets/banners/1.png', active: true },
    { id: '2', banner: 'assets/banners/2.png', active: true },
    { id: '3', banner: 'assets/banners/3.png', active: true },
  ]);
  constructor() { }

  ngOnInit() {}

}
