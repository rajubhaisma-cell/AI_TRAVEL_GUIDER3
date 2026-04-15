import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonContent, 
  
  IonButton,
  IonInput,
  IonIcon,
 
  IonItem,
  
  LoadingController,
  ToastController
} from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { mailOutline, lockClosedOutline, personOutline, eyeOutline, eyeOffOutline } from 'ionicons/icons';
import { AuthService } from '../../service/authService/auth-service';

@Component({
  selector: 'app-signup',
  templateUrl: './signup.page.html',
  styleUrls: ['./signup.page.scss'],
  standalone: true,
  imports: [
    IonContent, 
   
    CommonModule, 
    FormsModule,
    IonButton,
    IonInput,
    IonIcon,
    
    IonItem,
    
  ]
})
export class SignupPage implements OnInit {
  
  fullName: string = '';
  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;
  isLoading: boolean = false;

  constructor(
    private router: Router,
    private authService: AuthService,
    private loadingController: LoadingController,
    private toastController: ToastController
  ) {
    addIcons({ 
      mailOutline, 
      lockClosedOutline, 
      personOutline,
      eyeOutline,
      eyeOffOutline
    });
  }

  ngOnInit() {}

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  async onSignUp() {
    // Validation
    if (!this.fullName || !this.email || !this.password || !this.confirmPassword) {
      this.showToast('Please fill in all fields', 'warning');
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.showToast('Passwords do not match', 'danger');
      return;
    }

    if (this.password.length < 6) {
      this.showToast('Password must be at least 6 characters', 'warning');
      return;
    }

    // Show loading
    const loading = await this.loadingController.create({
      message: 'Creating account...',
      spinner: 'crescent'
    });
    await loading.present();

    // Call Firebase Auth Service
    const result = await this.authService.signUp(this.email, this.password, this.fullName);

    await loading.dismiss();

    if (result.success) {
      this.showToast('Account created successfully!', 'success');
      // Navigate to tabs
      this.router.navigateByUrl('/tabs', { replaceUrl: true });
    } else {
      this.showToast(result.error || 'Sign up failed', 'danger');
    }
  }

  goToSignIn() {
    this.router.navigateByUrl('/signin');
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
  async signUpWithGoogle() {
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
    this.showToast('Account created successfully!', 'success');
    // Navigate to tabs
    this.router.navigateByUrl('/tabs', { replaceUrl: true });
  } else {
    this.showToast(result.error || 'Google sign up failed', 'danger');
  }
  }
}