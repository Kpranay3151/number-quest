import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SyncService } from './core/services/sync.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `<main><router-outlet /></main>`
})
export class App implements OnInit {
  private readonly sync = inject(SyncService);

  ngOnInit(): void {
    void this.sync.start();
  }
}
