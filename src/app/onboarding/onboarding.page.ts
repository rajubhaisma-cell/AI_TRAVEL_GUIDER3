import { Component, OnInit, ViewChild, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonIcon, IonButton } from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { airplane, sparkles, calendar, people, chatbubbles, checkmarkCircleOutline } from 'ionicons/icons';
import { register } from 'swiper/element/bundle';

// Register Swiper web component
register();

interface OnboardingSlide {
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  description: string;
}

@Component({
  selector: 'app-onboarding',
  templateUrl: './onboarding.page.html',
  styleUrls: ['./onboarding.page.scss'],
  standalone: true,
  imports: [
    IonContent, 
   
    CommonModule, 
    FormsModule, 
    IonIcon,
    IonButton
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class OnboardingPage implements OnInit {
  @ViewChild('swiper') swiperRef: any;
  
  currentSlide = 0;
  
  slides: OnboardingSlide[] = [
    {
      title: 'AI Travel Planner',
      subtitle: 'Your Smart Journey Companion',
      icon: 'airplane',
      color: 'warning',
      description: 'Let Ruotoskope help craft personalized itineraries just for you'
    },
    {
      title: 'Plan Smarter, Travel Better',
      subtitle: 'AI-Powered Itineraries',
      icon: 'sparkles',
      color: 'warning',
      description: 'Get personalized travel plans powered by artificial intelligence'
    },
    {
      title: 'Make it your Craft',
      subtitle: 'Customize Your Journey',
      icon: 'checkmark-circle-outline',
      color: 'success',
      description: 'Add, remove or rearrange trip activities to match your style'
    },
    {
      title: 'Plan Together, Travel Better',
      subtitle: 'Collaborate with Friends',
      icon: 'people',
      color: 'primary',
      description: 'Send your itinerary, share your plans trips collaboratively'
    },
    {
      title: '24/7 Chatbot Support',
      subtitle: 'Always Here to Help',
      icon: 'chatbubbles',
      color: 'danger',
      description: 'Ask questions, get instant answers and enjoy round the clock AI support'
    }
  ];

  constructor(private router: Router) {
    addIcons({ 
      airplane, 
      sparkles, 
      calendar, 
      people, 
      chatbubbles, 
      checkmarkCircleOutline 
    });
  }

  ngOnInit() {
    // No auto-redirect anymore - user controls the flow
  }

  onSlideChange(event: any) {
  console.log('Slide changed!');
  console.log('Event:', event);
  
  // Get the swiper instance directly from the event or ViewChild
  const swiper = event?.detail?.[0] || this.swiperRef?.nativeElement?.swiper;
  
  if (swiper) {
    this.currentSlide = swiper.activeIndex;
    console.log('Current slide index:', this.currentSlide);
    console.log('Is last slide?', this.isLastSlide());
  }
}

  nextSlide() {
    this.swiperRef?.nativeElement.swiper.slideNext();
  }

  skipOnboarding() {
    // Navigate to sign in page
    this.router.navigateByUrl('/signin', { replaceUrl: true });
  }

 getStarted() {
  console.log('Get Started clicked!');
  console.log('Current slide:', this.currentSlide);
  console.log('Is last slide:', this.isLastSlide());
  
  // Navigate to sign up page
  this.router.navigateByUrl('/signup', { replaceUrl: true });
}
 isLastSlide(): boolean {
  const isLast = this.currentSlide === this.slides.length - 1;
  console.log('Checking isLastSlide - current:', this.currentSlide, 'total:', this.slides.length, 'result:', isLast);
  return isLast;
}
}