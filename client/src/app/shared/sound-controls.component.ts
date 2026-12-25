import { Component, inject } from '@angular/core';
import { AudioService, SoundSetting } from '../core/services/audio.service';

@Component({
  selector: 'app-sound-controls',
  template: `
    <div class="sounds" role="group" aria-label="Sound">
      @for (item of items; track item.key) {
        <button type="button" [attr.aria-pressed]="settings()[item.key]" (click)="audio.toggle(item.key)">
          {{ item.label }} {{ settings()[item.key] ? 'on' : 'off' }}
        </button>
      }
    </div>
  `
})
export class SoundControlsComponent {
  protected readonly audio = inject(AudioService);
  protected readonly settings = this.audio.settings;
  protected readonly items: { key: SoundSetting; label: string }[] = [
    { key: 'voice', label: 'Voice' },
    { key: 'effects', label: 'Sounds' },
    { key: 'music', label: 'Music' }
  ];
}
