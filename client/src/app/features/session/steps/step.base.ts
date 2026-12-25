import { Directive, input, output } from '@angular/core';
import { Step } from '../../../core/models';

/** What every step view receives and reports. */
@Directive()
export abstract class StepBase<T extends Step> {
  readonly step = input.required<T>();
  /** One attempt only. */
  readonly strict = input(false);
  readonly booster = input(false);

  readonly solved = output<string>();
  readonly missed = output<string | undefined>();
  /** The step is over and the answer is shown. */
  readonly revealed = output<string>();
}
