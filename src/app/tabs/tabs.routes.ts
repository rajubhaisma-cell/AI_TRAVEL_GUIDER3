import { Routes } from '@angular/router';
import { TabsPage } from './tabs.page';

export const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      {
        path: 'tab1',
        loadComponent: () =>
          import('../tab1/tab1.page').then((m) => m.Tab1Page),

      },
      {
        path: 'tab1/places/:id',
        loadComponent: () => import('../components/tourplace-detail/tourplace-detail.component').then(m => m.TourplaceDetailComponent)
      },
      {
        path: 'tab1/flight-booking',
        loadComponent: () => import('../pages/flight-booking/flight-booking.page').then(m => m.FlightBookingPage)
      },
      {
        path: 'tab1/car-booking',
        loadComponent: () => import('../pages/car-booking/car-booking.page').then(m => m.CarBookingPage)
      },
      {
        path: 'tab1/sub-tab',
        loadComponent: () => import('../tab1/sub-tab/sub-tab.page').then( m => m.SubTabPage)
      },
      {
        path: 'tab3/travel-planner',
        loadComponent: () => import('../tab3/travel-planner/travel-planner.page').then( m => m.ItineraryPage)
      },

      {
        path: 'tab2',
        loadComponent: () =>
          import('../tab2/tab2.page').then((m) => m.Tab2Page),
      },
      
      {
        path: 'tab3',
        loadComponent: () =>
          import('../tab3/tab3.page').then((m) => m.Tab3Page),
      },
      {
        path: 'tab4',
        loadComponent: () =>
          import('../tab4/tab4.page').then((m) => m.Tab4Page),
      },
      {
        path: 'tab5',
        loadComponent: () =>
          import('../tab5/tab5.page').then((m) => m.Tab5Page),
      },


      {
        path: '',
        redirectTo: '/tabs/tab1',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: '/tabs/tab1',
    pathMatch: 'full',
  },
  {
    path: 'subpage',
    loadComponent: () => import('./subpage/subpage.page').then( m => m.SubpagePage)
  }, 
];
