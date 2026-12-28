import { Routes } from '@angular/router';
import { ChapterComponent } from './features/chapter/chapter.component';
import { MeComponent } from './features/me/me.component';
import { PlanComponent } from './features/plan/plan.component';
import { PracticeComponent } from './features/practice/practice.component';
import { SessionComponent } from './features/session/session.component';
import { TrailComponent } from './features/trail/trail.component';
import { WarmupComponent } from './features/warmup/warmup.component';
import { warmupGuard } from './features/warmup/warmup.guard';

export const routes: Routes = [
  {
    path: '',
    canActivateChild: [warmupGuard],
    children: [
      { path: '', component: TrailComponent },
      { path: 'practice', component: PracticeComponent },
      { path: 'me', component: MeComponent },
      { path: 'plan', component: PlanComponent },
      { path: 'chapter/:id', component: ChapterComponent }
    ]
  },
  { path: 'warmup', component: WarmupComponent },
  { path: 'session', component: SessionComponent },
  { path: '**', redirectTo: '' }
];
