import { Component } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonButton,
  IonIcon, IonLabel, IonContent, IonSegment, IonSegmentButton,
  IonCard, IonCardHeader, IonCardContent, IonCardTitle, IonCardSubtitle,
  IonFab, IonFabButton, IonSkeletonText, IonChip,
  IonList, IonItem, IonAvatar, IonText, IonBadge
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  searchOutline, notificationsOutline, addOutline,
  heartOutline, heart, chatbubbleOutline, bookmarkOutline,
  airplaneOutline, flameOutline, trendingUpOutline,
  helpCircleOutline, bookmarkOutline as savedIcon
} from 'ionicons/icons';

@Component({
  selector: 'app-tab5',
  templateUrl: 'tab5.page.html',
  styleUrls: ['tab5.page.scss'],
  imports: [
    NgFor, NgIf, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonButtons, IonButton,
    IonIcon, IonLabel, IonContent, IonSegment, IonSegmentButton,
    IonCard, IonCardHeader, IonCardContent, IonCardTitle, IonCardSubtitle,
    IonFab, IonFabButton, IonSkeletonText, IonChip,
    IonList, IonItem, IonAvatar, IonText, IonBadge
  ],
})
export class Tab5Page {

  selectedSegment: string = 'feed';

  // These will be populated from API / Firestore later
  stories: any[] = [];
  posts: any[] = [];
  trendingDestinations: any[] = [];
  questions: any[] = [];
  savedPosts: any[] = [];

  // Loading states
  storiesLoading: boolean = false;
  feedLoading: boolean = false;
  trendingLoading: boolean = false;
  qaLoading: boolean = false;
  savedLoading: boolean = false;

  skeletonItems = [1, 2, 3]; // for skeleton repeat

  constructor() {
    addIcons({
      searchOutline, notificationsOutline, addOutline,
      heartOutline, heart, chatbubbleOutline, bookmarkOutline,
      airplaneOutline, flameOutline, trendingUpOutline,
      helpCircleOutline, savedIcon
    });
  }

  onSegmentChange(event: any) {
    this.selectedSegment = event.detail.value;
  }

  onLike(post: any) {
    post.liked = !post.liked;
  }

  onSave(post: any) {
    post.saved = !post.saved;
  }

  onShareTrip() {
    // TODO: open share trip modal
  }

  onAskQuestion() {
    // TODO: open ask question modal
  }
}