import type { ChartPoint, ChartSpan } from './chart-scale.ts';
import { localDayFormatter } from './dates.ts';
import { mealCalories, totalCalories } from './food.ts';

export type GoalChange = { effective_on: string; kcal: number | null };

export function dailyConsumption(meals: (Parameters<typeof mealCalories>[0] & { consumed_at: string })[], zone: string): ChartPoint[] {
  const dayFor = localDayFormatter(zone);
  const totals = new Map<string, number[]>();
  for (const meal of meals) {
    const day = dayFor(meal.consumed_at);
    const values = totals.get(day) ?? [];
    values.push(mealCalories(meal));
    totals.set(day, values);
  }
  return [...totals].sort(([a], [b]) => a.localeCompare(b)).map(([day, values]) => ({ day, value: totalCalories(values) }));
}

export function goalSpans(changes: GoalChange[], today: string, start: string | null): ChartSpan[] {
  return changes.flatMap(({ effective_on: effective, kcal }, index) => {
    const day = start && effective < start ? start : effective;
    const next = changes[index + 1]?.effective_on;
    const end = next && next <= today ? next : today;
    if (kcal === null || day > today || (next && next <= day)) return [];
    return [{ day, end, value: kcal }];
  });
}
