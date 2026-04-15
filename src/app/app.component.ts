import { Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { register } from 'swiper/element/bundle';
import { LanguageService } from './service/LanguageService/language-service';
register();



@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {
  constructor(private languageService: LanguageService) {}
  async ngOnInit() {
    await this.languageService.init();
  }
}

