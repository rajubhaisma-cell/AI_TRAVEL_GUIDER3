import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar,
  IonButton,
  IonInput,
  IonIcon,
  IonText,
  IonBackButton,
  IonButtons,
  LoadingController,
  ToastController
} from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { mailOutline, arrowBack } from 'ionicons/icons';
import { AuthService } from '../../service/authService/auth-service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.page.html',
  styleUrls: ['./forgot-password.page.scss'],
  standalone: true,
  imports: [
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar, 
    CommonModule, 
    FormsModule,
    IonButton,
    IonInput,
    IonIcon,
    IonText,
    IonBackButton,
    IonButtons
  ]
})
export class ForgotPasswordPage implements OnInit {
  
  email: string = '';

  constructor(
    private router: Router,
    private authService: AuthService,
    private loadingController: LoadingController,
    private toastController: ToastController
  ) {
    addIcons({ 
      mailOutline,
      arrowBack
    });
  }

  ngOnInit() {}

  async onResetPassword() {
    // Validation
    if (!this.email) {
      this.showToast('Please enter your email address', 'warning');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.email)) {
      this.showToast('Please enter a valid email address', 'warning');
      return;
    }

    // Show loading
    const loading = await this.loadingController.create({
      message: 'Sending reset email...',
      spinner: 'crescent'
    });
    await loading.present();

    // Call Firebase Auth Service
    const result = await this.authService.resetPassword(this.email);

    await loading.dismiss();

    if (result.success) {
      this.showToast('Password reset email sent! Check your inbox.', 'success');
      // Wait 2 seconds then navigate back to sign in
      setTimeout(() => {
        this.router.navigateByUrl('/signin');
      }, 2000);
    } else {
      this.showToast(result.error || 'Failed to send reset email', 'danger');
    }
  }

  goBack() {
    this.router.navigateByUrl('/signin');
  }

  async showToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 4000,
      position: 'top',
      color: color
    });
    await toast.present();
  }
}