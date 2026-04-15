import {
  Component, OnInit, OnDestroy,
  ViewChild, ElementRef, CUSTOM_ELEMENTS_SCHEMA
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonIcon, IonSpinner } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  chatbubbleEllipsesOutline, closeOutline, sendOutline,
  sparklesOutline, refreshOutline, micOutline, micOffOutline,
  volumeHighOutline, volumeMuteOutline
} from 'ionicons/icons';
import { Subscription } from 'rxjs';
import { ChatbotService, ChatMessage } from 'src/app/service/chatbot/chatbot-service';
import { VoiceService, VoiceState }    from 'src/app/service/Voice/voice-service';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule, FormsModule, IonIcon],
  templateUrl: './chatbot.component.html',
  styleUrls:   ['./chatbot.component.scss']
})
export class ChatbotComponent implements OnInit, OnDestroy {

  @ViewChild('messagesEnd') messagesEnd!: ElementRef;
  @ViewChild('inputField')  inputField!:  ElementRef;

  // ─── Chat State ───────────────────────────────────────────────────────────
  isOpen        = false;
  isTyping      = false;
  userInput     = '';
  messages:     ChatMessage[] = [];
  suggestions:  string[]      = [];
  hasNewMessage = false;

  // ─── Voice State ──────────────────────────────────────────────────────────
  voiceState:   VoiceState = 'idle';
  waveformBars: number[]   = Array(20).fill(2);
  isMuted       = false;
  interimText   = '';   // live transcript preview

  private subs: Subscription[] = [];

  constructor(
    private chatbotService: ChatbotService,
    public  voiceService:   VoiceService
  ) {
    addIcons({
      chatbubbleEllipsesOutline, closeOutline, sendOutline,
      sparklesOutline, refreshOutline, micOutline, micOffOutline,
      volumeHighOutline, volumeMuteOutline
    });
  }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  ngOnInit(): void {
    this.suggestions = this.chatbotService.getSuggestions();
    this.addWelcomeMessage();
    this.subscribeToVoice();
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
    this.voiceService.destroy();
  }

  // ─── Voice Subscriptions ──────────────────────────────────────────────────

  private subscribeToVoice(): void {

    // Track voice state for UI
    this.subs.push(
      this.voiceService.voiceState$.subscribe(state => {
        this.voiceState = state;

        // Clear interim text when done listening
        if (state !== 'listening') this.interimText = '';
      })
    );

    // Live waveform bars
    this.subs.push(
      this.voiceService.amplitude$.subscribe(bars => {
        this.waveformBars = bars;
      })
    );

    // Final transcript → auto send
    this.subs.push(
      this.voiceService.transcript$.subscribe(text => {
        if (text) {
          this.userInput = text;
          this.sendMessage();
        }
      })
    );
  }

  // ─── Voice Controls ───────────────────────────────────────────────────────

  toggleMic(): void {
    if (this.isTyping) return;
    this.voiceService.toggleListening();
  }

  toggleMute(): void {
    this.isMuted = !this.isMuted;
    if (this.isMuted) this.voiceService.stopSpeaking();
  }

  stopSpeaking(): void {
    this.voiceService.stopSpeaking();
  }

  // ─── Open / Close ─────────────────────────────────────────────────────────

  toggleChat(): void {
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      this.hasNewMessage = false;
      setTimeout(() => {
        this.scrollToBottom();
        this.inputField?.nativeElement?.focus();
      }, 350);
    } else {
      this.voiceService.stopSpeaking();
      this.voiceService.stopListening();
    }
  }

  closeChat(): void {
    this.isOpen = false;
    this.voiceService.stopSpeaking();
    this.voiceService.stopListening();
  }

  // ─── Messaging ────────────────────────────────────────────────────────────

  private addWelcomeMessage(): void {
    const msg: ChatMessage = {
      role:      'assistant',
      content:   `Namaste! 🙏 I'm your AI travel guide for India.\n\nAsk me anything — best places to visit, travel tips, itinerary ideas, or hidden gems. You can also tap the 🎤 mic and just speak!`,
      timestamp: new Date()
    };
    this.messages.push(msg);

    // Speak welcome after a short delay
    setTimeout(() => {
      if (!this.isMuted) this.voiceService.speak(msg.content);
    }, 800);
  }

  async sendMessage(text?: string): Promise<void> {
    const content = (text ?? this.userInput).trim();
    if (!content || this.isTyping) return;

    // Stop any ongoing speech before replying
    this.voiceService.stopSpeaking();

    this.messages.push({ role: 'user', content, timestamp: new Date() });
    this.userInput   = '';
    this.suggestions = [];
    this.isTyping    = true;
    this.scrollToBottom();

    try {
      const reply = await this.chatbotService.sendMessage(content, this.messages);

      const assistantMsg: ChatMessage = {
        role:      'assistant',
        content:   reply,
        timestamp: new Date()
      };

      this.messages.push(assistantMsg);

      // Speak the reply automatically
      if (!this.isMuted) {
        this.voiceService.speak(reply);
      }

      if (!this.isOpen) this.hasNewMessage = true;

    } catch {
      const errMsg: ChatMessage = {
        role:      'assistant',
        content:   '⚠️ Sorry, I ran into an issue. Please try again in a moment.',
        timestamp: new Date()
      };
      this.messages.push(errMsg);
    } finally {
      this.isTyping = false;
      this.scrollToBottom();
    }
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  useSuggestion(s: string): void {
    this.sendMessage(s);
  }

  clearChat(): void {
    this.voiceService.stopSpeaking();
    this.messages    = [];
    this.suggestions = this.chatbotService.getSuggestions();
    this.addWelcomeMessage();
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────

  private scrollToBottom(): void {
    setTimeout(() => {
      this.messagesEnd?.nativeElement?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }

  formatMessage(content: string): string {
    return content
      .replace(/\n/g, '<br>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>');
  }

  getTime(date: Date): string {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  // ─── Voice State Helpers (for template) ──────────────────────────────────

  get isListening(): boolean  { return this.voiceState === 'listening'; }
  get isSpeakingNow(): boolean { return this.voiceState === 'speaking'; }
  get isProcessing(): boolean  { return this.voiceState === 'processing'; }
}