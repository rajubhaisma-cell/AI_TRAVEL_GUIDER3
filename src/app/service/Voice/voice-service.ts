import { Injectable, NgZone } from '@angular/core';
import { Subject, BehaviorSubject } from 'rxjs';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

export type VoiceState = 'idle' | 'listening' | 'processing' | 'speaking';

@Injectable({ providedIn: 'root' })
export class VoiceService {

  // ─── State Streams ─────────────────────────────────────────────────────────
  voiceState$ = new BehaviorSubject<VoiceState>('idle');
  transcript$ = new Subject<string>();
  amplitude$  = new BehaviorSubject<number[]>(Array(20).fill(2));

  private synth:          SpeechSynthesis | null = null;
  private preferredVoice: SpeechSynthesisVoice | null = null;
  private animFrameId:    number | null = null;
  private fakeAmpInterval: any = null;

  constructor(private zone: NgZone) {
    this.initTTS();
    this.requestPermissions();
  }

  get state(): VoiceState    { return this.voiceState$.value; }
  get isListening(): boolean { return this.state === 'listening'; }
  get isSpeaking():  boolean { return this.state === 'speaking'; }

  // ─── Permissions ───────────────────────────────────────────────────────────

  private async requestPermissions(): Promise<void> {
    try {
      await SpeechRecognition.requestPermissions();
    } catch (err) {
      console.error('Permission error:', err);
    }
  }

  // ─── TTS Setup ─────────────────────────────────────────────────────────────

  private initTTS(): void {
    if (!window.speechSynthesis) return;
    this.synth = window.speechSynthesis;

    const loadVoice = () => {
      const voices = this.synth!.getVoices();
      this.preferredVoice =
        voices.find(v => v.name.includes('Google UK English Female')) ||
        voices.find(v => v.lang === 'en-IN') ||
        voices.find(v => v.lang.startsWith('en')) ||
        voices[0] || null;
    };

    loadVoice();
    this.synth.onvoiceschanged = loadVoice;
  }

  // ─── STT Controls ──────────────────────────────────────────────────────────

  async startListening(): Promise<void> {
    if (this.isListening) return;
    this.stopSpeaking();

    try {
      // Check permission
      const { speechRecognition } = await SpeechRecognition.checkPermissions();
      if (speechRecognition !== 'granted') {
        await SpeechRecognition.requestPermissions();
      }

      this.voiceState$.next('listening');
      this.startFakeWaveform(); // animate waveform while listening

      const result = await SpeechRecognition.start({
        language:         'en-IN',
        maxResults:       1,
        prompt:           'Say something...',
        partialResults:   false,
        popup:            false,
      });

      this.zone.run(() => {
        this.stopFakeWaveform();
        const text = result?.matches?.[0];
        if (text) {
          this.voiceState$.next('processing');
          this.transcript$.next(text.trim());
        } else {
          this.voiceState$.next('idle');
        }
      });

    } catch (err) {
      console.error('STT error:', err);
      this.zone.run(() => {
        this.stopFakeWaveform();
        this.voiceState$.next('idle');
      });
    }
  }

  stopListening(): void {
    SpeechRecognition.stop().catch(() => {});
    this.stopFakeWaveform();
    if (this.state === 'listening') this.voiceState$.next('idle');
  }

  toggleListening(): void {
    this.isListening ? this.stopListening() : this.startListening();
  }

  // ─── TTS Controls ──────────────────────────────────────────────────────────

  async speak(text: string): Promise<void> {
  const clean = text
    .replace(/<[^>]+>/g, '')
    .replace(/[\u{1F600}-\u{1F6FF}]/gu, '')
    .replace(/\*/g, '')
    .trim();

  if (!clean) return;

  this.zone.run(() => this.voiceState$.next('speaking'));

  try {
    await TextToSpeech.speak({
      text: clean,
      lang: 'en-GB',
      rate: 1.0,
      pitch: 1.05,
      volume: 1.0,
      category: 'ambient',
    });
  } catch (err) {
    console.error('TTS error:', err);
  }

  this.zone.run(() => this.voiceState$.next('idle'));
}

// Replace stopSpeaking() method
async stopSpeaking(): Promise<void> {
  try {
    await TextToSpeech.stop();
  } catch {}
  this.voiceState$.next('idle');
}

  // ─── Fake Waveform (since no AudioContext on Capacitor native) ─────────────

  private startFakeWaveform(): void {
    this.fakeAmpInterval = setInterval(() => {
      const bars = Array.from({ length: 20 }, () =>
        Math.max(2, Math.random() * 40)
      );
      this.zone.run(() => this.amplitude$.next(bars));
    }, 100);
  }

  private stopFakeWaveform(): void {
    if (this.fakeAmpInterval) {
      clearInterval(this.fakeAmpInterval);
      this.fakeAmpInterval = null;
    }
    this.amplitude$.next(Array(20).fill(2));
  }

  // ─── Cleanup ───────────────────────────────────────────────────────────────

  destroy(): void {
    this.stopListening();
    this.stopSpeaking();
    this.stopFakeWaveform();
  }
}