import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar,
  IonCard, IonCardContent, IonCardHeader, IonCardTitle,
  IonIcon, IonItem, IonLabel, IonList, IonButton,
  AlertController, LoadingController
} from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { 
  personOutline, mailOutline, logOutOutline, settingsOutline,
  helpCircleOutline, shieldCheckmarkOutline, notificationsOutline, languageOutline
} from 'ionicons/icons';
import { AuthService } from '../service/authService/auth-service';
import { LanguageService } from '../service/LanguageService/language-service'; 

@Component({
  selector: 'app-tab4',
  templateUrl: './tab4.page.html',
  styleUrls: ['./tab4.page.scss'],
  standalone: true,
  imports: [
    IonHeader, IonContent, IonToolbar, IonTitle,
    IonCard, IonCardContent, IonCardHeader, IonCardTitle,
    IonIcon, IonItem, IonLabel, IonList, IonButton,
    CommonModule, FormsModule
  ]
})
export class Tab4Page implements OnInit {

  userName = '';
  userEmail = '';
  userInitials = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private alertController: AlertController,
    private loadingController: LoadingController,
    public lang: LanguageService   // public so template can call lang.t()
  ) {
    addIcons({ 
      personOutline, mailOutline, logOutOutline, settingsOutline,
      helpCircleOutline, shieldCheckmarkOutline, notificationsOutline, languageOutline
    });
  }

  ngOnInit() { this.loadUserProfile(); }
  ionViewWillEnter() { this.loadUserProfile(); }

  loadUserProfile() {
    const user = this.authService.getCurrentUser();
    if (user) {
      this.userName = user.displayName || 'User';
      this.userEmail = user.email || '';
      const names = this.userName.split(' ');
      this.userInitials = (names.length >= 2
        ? names[0][0] + names[1][0]
        : this.userName.slice(0, 2)
      ).toUpperCase();
    } else {
      this.router.navigateByUrl('/signin', { replaceUrl: true });
    }
  }

  async openLanguage() {
  const inputs = this.lang.supported.map(l => ({
    type: 'radio' as const,
    label: `${l.native}  (${l.label})`,
    value: l.code,
    checked: l.code === this.lang.currentLang()
  }));

  const alert = await this.alertController.create({
    header: this.lang.t('ACCOUNT.LANGUAGE'),
    inputs,
    buttons: [
      { text: this.lang.t('COMMON.CANCEL'), role: 'cancel' },
      {
        text: this.lang.t('COMMON.OK'),
        handler: async (code: string) => {
          if (code) {
            await this.lang.setLanguage(code);
            // Toggle RTL for Arabic
            document.documentElement.setAttribute('dir', code === 'ar' ? 'rtl' : 'ltr');
          }
        }
      }
    ]
  });
  await alert.present();
}

  async confirmLogout() {
    const alert = await this.alertController.create({
      header: this.lang.t('ACCOUNT.LOGOUT'),
      message: this.lang.t('COMMON.LOGOUT_CONFIRM'),
      buttons: [
        { text: this.lang.t('COMMON.CANCEL'), role: 'cancel' },
        { text: this.lang.t('ACCOUNT.LOGOUT'), role: 'confirm', handler: () => this.logout() }
      ]
    });
    await alert.present();
  }

  async logout() {
    const loading = await this.loadingController.create({
      message: this.lang.t('COMMON.LOGGING_OUT'),
      spinner: 'crescent'
    });
    await loading.present();
    const result = await this.authService.logout();
    await loading.dismiss();
    if (result.success) this.router.navigateByUrl('/signin', { replaceUrl: true });
  }

  openSettings() { console.log('Settings clicked'); }
  openNotifications() { console.log('Notifications clicked'); }
  openPrivacy() { console.log('Privacy clicked'); }
  openHelp() { console.log('Help clicked'); }
}