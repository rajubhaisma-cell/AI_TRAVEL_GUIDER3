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
  LoadingController,
  ToastController
} from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { mailOutline, lockClosedOutline, eyeOutline, eyeOffOutline } from 'ionicons/icons';
import { AuthService } from '../../service/authService/auth-service';

@Component({
  selector: 'app-signin',
  templateUrl: './signin.page.html',
  styleUrls: ['./signin.page.scss'],
  standalone: true,
  imports: [
    IonContent, 
   
    CommonModule, 
    FormsModule,
    IonButton,
    IonInput,
    IonIcon
    
  ]
})
export class SigninPage implements OnInit {
  
  email: string = '';
  password: string = '';
  showPassword: boolean = false;

  constructor(
    private router: Router,
    private authService: AuthService,
    private loadingController: LoadingController,
    private toastController: ToastController
  ) {
    addIcons({ 
      mailOutline, 
      lockClosedOutline,
      eyeOutline,
      eyeOffOutline
    });
  }

  ngOnInit() {}

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  async onSignIn() {
    // Validation
    if (!this.email || !this.password) {
      this.showToast('Please fill in all fields', 'warning');
      return;
    }

    // Show loading
    const loading = await this.loadingController.create({
      message: 'Signing in...',
      spinner: 'crescent'
    });
    await loading.present();

    // Call Firebase Auth Service
    const result = await this.authService.signIn(this.email, this.password);

    await loading.dismiss();

    if (result.success) {
      this.showToast('Signed in successfully!', 'success');
      // Navigate to tabs
      this.router.navigateByUrl('/tabs', { replaceUrl: true });
    } else {
      this.showToast(result.error || 'Sign in failed', 'danger');
    }
  }

  goToSignUp() {
    this.router.navigateByUrl('/signup');
  }

  forgotPassword() {
  this.router.navigateByUrl('/forgot-password');
}

  async showToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      position: 'top',
      color: color
    });
    await toast.present();
  }

  async signInWithGoogle() {
  // Show loading
  const loading = await this.loadingController.create({
    message: 'Signing in with Google...',
    spinner: 'crescent'
  });
  await loading.present();

  // Call Firebase Auth Service
  const result = await this.authService.signInWithGoogle();

  await loading.dismiss();

  if (result.success) {
    this.showToast('Signed in successfully!', 'success');
    // Navigate to tabs
    this.router.navigateByUrl('/tabs', { replaceUrl: true });
  } else {
    this.showToast(result.error || 'Google sign in failed', 'danger');
  }
}
  
}