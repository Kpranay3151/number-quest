import { inject } from '@angular/core';
import { CanActivateChildFn, Router } from '@angular/router';
import { WarmupService } from '../../core/services/warmup.service';

/** Sends the learner to the day's warm-up before any other screen. */
export const warmupGuard: CanActivateChildFn = () =>
  inject(WarmupService).stage() ? inject(Router).parseUrl('/warmup') : true;
