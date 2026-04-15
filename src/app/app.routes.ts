import { Routes } from '@angular/router';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'onboarding',
    pathMatch: 'full',
  },
  {
    path: 'tabs',
    loadChildren: () => import('./tabs/tabs.routes').then((m) => m.routes),
  },
  {
    path: 'tab3/travel-planner',
    loadComponent: () => import('./tab3/travel-planner/travel-planner.page').then( m => m.ItineraryPage)
  },
  
  {
    path: 'onboarding',
    loadComponent: () => import('./onboarding/onboarding.page').then( m => m.OnboardingPage)
  },
  {
    path: 'flight-booking',
    loadComponent: () => import('./pages/flight-booking/flight-booking.page').then( m => m.FlightBookingPage)
  },
  {
    path: 'car-booking',
    loadComponent: () => import('./pages/car-booking/car-booking.page').then( m => m.CarBookingPage)
  },
  {
    path: 'transportation',
    loadComponent: () => import('./pages/transportation/transportation.page').then( m => m.TransportationPage)
  },
  {
    path: 'accommodation',
    loadComponent: () => import('./pages/accommodation/accommodation.page').then( m => m.AccommodationPage)
  },
  {
    path: 'signup',
    loadComponent: () => import('./Account/signup/signup.page').then( m => m.SignupPage)
  },
  {
    path: 'signin',
    loadComponent: () => import('./Account/signin/signin.page').then( m => m.SigninPage)
  },
  {
    path: 'forgot-password',
    loadComponent: () => import('./Account/forgot-password/forgot-password.page').then( m => m.ForgotPasswordPage)
  },
  
  
  
  
];
