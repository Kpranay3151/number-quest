import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-main-tabs',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="tabs">
      @for (tab of tabs; track tab.path) {
        <a
          [routerLink]="tab.path"
          routerLinkActive
          ariaCurrentWhenActive="page"
          [routerLinkActiveOptions]="{ exact: true }"
          >{{ tab.label }}</a
        >
      }
    </nav>
  `
})
export class MainTabsComponent {
  protected readonly tabs = [
    { label: 'Trail', path: '/' },
    { label: 'Practice', path: '/practice' },
    { label: 'Me', path: '/me' }
  ];
}
