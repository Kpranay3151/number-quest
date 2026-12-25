import { Component } from '@angular/core';
import { InfoCard } from '../../../core/models';
import { StepBase } from './step.base';

@Component({
  selector: 'app-info-step',
  template: `
    <div class="card">
      <h2>{{ step().heading }}</h2>
      <p>{{ step().text }}</p>
    </div>
  `
})
export class InfoStepComponent extends StepBase<InfoCard> {}
