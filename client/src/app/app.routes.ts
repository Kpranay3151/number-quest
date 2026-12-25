import { Routes } from '@angular/router';
import { ChapterComponent } from './features/chapter/chapter.component';
import { MeComponent } from './features/me/me.component';
import { PlanComponent } from './features/plan/plan.component';
import { PracticeComponent } from './features/practice/practice.component';
import { SessionComponent } from './features/session/session.component';
import { TrailComponent } from './features/trail/trail.component';

export const routes: Routes = [
  { path: '', component: TrailComponent },
  { path: 'practice', component: PracticeComponent },
  { path: 'me', component: MeComponent },
  { path: 'plan', component: PlanComponent },
  { path: 'chapter/:id', component: ChapterComponent },
  { path: 'session', component: SessionComponent },
  { path: '**', redirectTo: '' }
];
