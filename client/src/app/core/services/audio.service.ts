import { Injectable, signal } from '@angular/core';
import { readStorage, writeStorage } from '../utils/storage';
import { speakable } from '../utils/speech';

const STORAGE_KEY = 'numberquest-audio';

export type SoundSetting = 'voice' | 'effects' | 'music';
export type Cue = 'step' | 'correct' | 'wrong' | 'win';

type Settings = Record<SoundSetting, boolean>;

/** Notes in hertz for each cue, played one after another. */
const CUES: Record<Cue, number[]> = {
  step: [660],
  correct: [523, 659, 784],
  wrong: [330, 247],
  win: [523, 659, 784, 1047]
};
/** A calm pentatonic loop. */
const MELODY = [262, 330, 392, 440, 392, 330, 294, 330];
const BEAT_MS = 620;

/** Narration, sound effects and background music, all made by the browser. */
@Injectable({ providedIn: 'root' })
export class AudioService {
  private readonly state = signal<Settings>({
    voice: true,
    effects: true,
    music: true,
    ...readStorage<Partial<Settings>>(STORAGE_KEY)
  });
  readonly settings = this.state.asReadonly();
  readonly speaking = signal(false);

  private context: AudioContext | null = null;
  private musicTimer: ReturnType<typeof setInterval> | null = null;
  private fallbackTimer: ReturnType<typeof setTimeout> | null = null;
  private wantsMusic = false;
  private utterance = 0;

  toggle(setting: SoundSetting): void {
    this.state.update((settings) => ({ ...settings, [setting]: !settings[setting] }));
    writeStorage(STORAGE_KEY, this.state());
    if (setting === 'voice' && !this.state().voice) this.hush();
    if (setting === 'music') this.syncMusic();
  }

  /** Call from a tap: browsers only allow sound that a person started. */
  unlock(): void {
    if (typeof AudioContext === 'undefined') return;
    this.context ??= new AudioContext();
    void this.context.resume();
    if (this.state().voice) window.speechSynthesis?.speak(new SpeechSynthesisUtterance(''));
  }

  /**
   * Reads text aloud. `done` runs once, when the reading ends or, with the voice
   * off or unavailable, after the time it takes to read the text.
   */
  say(text: string, done?: () => void): void {
    this.hush();
    const current = this.utterance;
    const finish = () => {
      if (current !== this.utterance) return;
      this.hush();
      done?.();
    };
    const readingMs = 1400 + text.split(' ').length * 340;
    const voice = this.state().voice ? window.speechSynthesis : undefined;
    this.speaking.set(true);
    if (!voice) {
      this.fallbackTimer = setTimeout(finish, readingMs);
      return;
    }
    const speech = new SpeechSynthesisUtterance(speakable(text));
    speech.lang = 'en-IN';
    speech.rate = 0.95;
    speech.onend = finish;
    voice.speak(speech);
    // Some browsers never report the end of speech.
    this.fallbackTimer = setTimeout(finish, readingMs * 2);
  }

  /** Stops the narration and forgets its callback. */
  hush(): void {
    this.utterance++;
    if (this.fallbackTimer) clearTimeout(this.fallbackTimer);
    window.speechSynthesis?.cancel();
    this.speaking.set(false);
  }

  cue(name: Cue): void {
    if (!this.state().effects) return;
    CUES[name].forEach((note, i) => this.tone(note, i * 0.11, 0.18, 0.12));
  }

  playMusic(): void {
    this.wantsMusic = true;
    this.syncMusic();
  }

  stopMusic(): void {
    this.wantsMusic = false;
    this.syncMusic();
  }

  private syncMusic(): void {
    const play = this.wantsMusic && this.state().music;
    if (play && !this.musicTimer) {
      let beat = 0;
      this.musicTimer = setInterval(() => this.tone(MELODY[beat++ % MELODY.length], 0, 0.55, 0.025), BEAT_MS);
    } else if (!play && this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private tone(frequency: number, delay: number, seconds: number, volume: number): void {
    const context = this.context;
    if (!context) return;
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds);
  }
}
