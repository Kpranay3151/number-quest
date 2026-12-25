/* Builders for every kind of question. */
import { ChoiceQuestion, InfoCard, NumberQuestion, OrderQuestion } from '../core/models';

export const numberQuestion = (text: string, answer: number, explanation: string): NumberQuestion => ({
  kind: 'num',
  text,
  answer,
  explanation
});

export const choiceQuestion = (
  text: string,
  correct: string | number,
  wrong: (string | number)[],
  explanation: string
): ChoiceQuestion => ({ kind: 'mcq', text, options: [correct, ...wrong].map(String), explanation });

export const orderQuestion = (text: string, steps: string[]): OrderQuestion => ({
  kind: 'order',
  text,
  steps
});

export const infoCard = (heading: string, text: string): InfoCard => ({ kind: 'info', heading, text });
