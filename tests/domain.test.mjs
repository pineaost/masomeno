import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dailyConsumption, goalSpans } from '../src/lib/calorie-history.ts';
import { calorieProgress } from '../src/lib/calories.ts';
import { chartExtent, chartScale, observationSegments } from '../src/lib/chart-scale.ts';
import { chartPeriodStart, isCalendarDay, monthsBefore } from '../src/lib/dates.ts';
import { displayDistance, displayWeight, heightInFeetAndInches, weightInKg } from '../src/lib/units.ts';

test('el consumo usa el día local y deja huecos entre días sin registros', () => {
  const consumption = dailyConsumption([
    { consumed_at: '2026-12-03T15:00:00Z', manual_kcal: 0, components: [] },
    { consumed_at: '2026-12-02T01:15:00Z', manual_kcal: null, components: [{ kcal: 10.03 }, { kcal: 9.96 }] },
    { consumed_at: '2026-12-01T23:00:00Z', manual_kcal: 1.03, components: [] },
    { consumed_at: '2026-12-02T03:00:00Z', manual_kcal: 150, components: [] },
  ], 'America/Argentina/Buenos_Aires');
  assert.deepEqual(consumption, [
    { day: '2026-12-01', value: 21.02 }, { day: '2026-12-02', value: 150 }, { day: '2026-12-03', value: 0 },
  ]);
  const points = [...consumption, { day: '2026-12-05', value: 1200 }];
  assert.deepEqual(observationSegments(points), [[0, 1, 2], [3]]);
  assert.deepEqual(chartExtent(points.slice(-1), []), { min: 1140, max: 1260, first: '2026-12-05', last: '2026-12-05' });
});

test('el objetivo empieza en su fecha efectiva y deja huecos cuando se quita', () => {
  const changes = [
    { effective_on: '2026-10-01', kcal: 1800 },
    { effective_on: '2026-11-28', kcal: 1900 },
    { effective_on: '2026-12-02', kcal: null },
    { effective_on: '2026-12-05', kcal: 2050 },
    { effective_on: '2026-12-08', kcal: 2100 },
  ];
  const today = '2026-12-07';
  const spans = goalSpans(changes, today, chartPeriodStart(today, 1));
  assert.deepEqual(spans, [
    { day: '2026-11-07', end: '2026-11-28', value: 1800 },
    { day: '2026-11-28', end: '2026-12-02', value: 1900 },
    { day: '2026-12-05', end: today, value: 2050 },
  ]);
  assert.equal(goalSpans(changes, today, chartPeriodStart(today, 0))[0].day, '2026-10-01');
  const bounds = chartExtent([{ day: '2026-12-04', value: 2200 }], spans);
  assert.equal(bounds.first, '2026-11-07');
  assert.equal(bounds.last, today);
  assert.ok(bounds.min < 1800 && bounds.max > 2200);
});

test('el eje calórico escala con los consumos y objetivos y usa marcas enteras regulares', () => {
  const points = [{ day: '2026-12-05', value: 0 }, { day: '2026-12-06', value: 1799.75 }];
  assert.deepEqual(chartScale(points, [], 'calories').ticks, [2000, 1500, 1000, 500, 0]);
  const targets = [{ day: '2026-12-02', end: '2026-12-07', value: 3500 }];
  const { min, max, first, last, ticks } = chartScale(points, targets, 'calories');
  assert.deepEqual([min, first, last], [0, '2026-12-02', '2026-12-07']);
  assert.ok(max > 3500 && ticks.length >= 5 && ticks.length <= 7);
  assert.ok(ticks.every((tick) => tick % 250 === 0));
  assert.ok(ticks.slice(1).every((tick, index) => ticks[index] - tick === ticks[0] - ticks[1]));
  assert.equal(points[1].value, 1799.75);
});

test('peso y entrenamiento ajustan las marcas en sus unidades y conservan márgenes', () => {
  const weights = [{ day: '2026-12-05', value: 79.45 }, { day: '2026-12-06', value: 79.65, trend: 79.39 }];
  for (const unit of ['kg', 'lb']) {
    const scale = chartScale(weights, [], 'weight', displayWeight(1, unit));
    assert.ok(scale.min <= 78.39 && scale.max >= 80.65);
    assert.ok(scale.ticks.length >= 4 && scale.ticks.length <= 6);
    assert.ok(scale.ticks.every((tick) => Math.abs(displayWeight(tick, unit) * 2 - Math.round(displayWeight(tick, unit) * 2)) < 1e-9));
  }
  const loads = [{ day: '2026-12-05', value: 9.95 }, { day: '2026-12-06', value: 10 }];
  assert.deepEqual(chartScale(loads, [], 'training').ticks, [10.02, 10, 9.98, 9.96, 9.94]);
  const speed = [{ day: '2026-12-06', value: 15 }];
  assert.deepEqual(chartScale(speed, [], 'training').ticks, [16, 15.5, 15, 14.5, 14]);
  assert.deepEqual(chartScale([{ ...speed[0], value: 0 }], [], 'training').ticks, [0.2, 0.15, 0.1, 0.05, 0]);
});

test('la barra usa una escala fija y respeta ambos límites de la zona objetivo', () => {
  const cases = [
    // Consumo, tramo naranja, porcentaje de la zona completado, tramo coral.
    [0, 0, 0, 0], [1500, 60, 0, 0], [1899, 75.96, 0, 0], [1900, 76, 0, 0],
    [1950, 76, 25, 0], [2000, 76, 50, 0], [2050, 76, 75, 0], [2100, 76, 100, 0],
    [2100.01, 76, 100, .0004], [2101, 76, 100, .04], [2300, 76, 100, 8], [40000, 76, 100, 16],
  ];
  const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} ≈ ${expected}`);
  for (const [consumed, orange, green, coral] of cases) {
    const progress = calorieProgress(consumed, 2000);
    assert.deepEqual([progress.lower, progress.upper, progress.scale, progress.goalMark], [1900, 2100, 2500, 80]);
    assert.deepEqual([progress.zoneStart, progress.zoneWidth, progress.excessStart], [76, 8, 84]);
    assert.equal(progress.visible, Math.min(consumed, 2500));
    near(progress.percentage, consumed / 20);
    near(progress.baseFill, orange);
    near(progress.zoneFill, green);
    near(progress.excessFill, coral);
  }
});

test('la zona se recalcula al cambiar la meta y admite metas pequeñas y datos inválidos', () => {
  const changed = calorieProgress(1750.5, 1600);
  assert.deepEqual([changed.lower, changed.upper, changed.scale, changed.goalMark, changed.zoneWidth], [1500, 1700, 2000, 80, 10]);
  assert.equal(changed.distanceToRange, 50.5);
  const small = calorieProgress(85, 50);
  assert.deepEqual([small.lower, small.upper, small.scale, small.baseFill, small.excessFill], [0, 150, 175, 0, 0]);
  assert.ok(small.zoneWidth < 100 && small.zoneFill > 0 && small.zoneFill < 100);
  for (const invalid of [null, 0, -100, NaN, Infinity, Number.MAX_VALUE]) assert.equal(calorieProgress(250, invalid), null);
  for (const invalid of [NaN, -1, Infinity]) assert.equal(calorieProgress(invalid, 2000), null);
});

test('Hoy y Comidas interpretan los límites inclusivos y la distancia al rango de cada meta', () => {
  for (const goal of [1600, 2100]) {
    for (const [offset, status, distance] of [
      [-650, 'belowRange', 550], [-100.25, 'belowRange', 0.25],
      [-100, 'withinRange', 0], [-50, 'withinRange', 0], [0, 'withinRange', 0],
      [50, 'withinRange', 0], [100, 'withinRange', 0],
      [100.25, 'aboveRange', 0.25], [350, 'aboveRange', 250],
    ]) {
      const balance = calorieProgress(goal + offset, goal);
      assert.deepEqual([balance.status, balance.distanceToRange], [status, distance]);
    }
  }
  assert.equal(calorieProgress(0, 50).status, 'withinRange');
});

test('las conversiones mantienen como base las unidades métricas', () => {
  const kg = 78.4;
  assert.equal(displayWeight(kg, 'kg'), kg);
  assert.ok(Math.abs(weightInKg(displayWeight(kg, 'lb'), 'lb') - kg) < 1e-10);
  assert.equal(displayDistance(1.609344, 'mi'), 1);
  assert.deepEqual(heightInFeetAndInches(182.8), { feet: 6, inches: 0 });
});

test('el rango mensual se ajusta al último día del mes y respeta bisiestos', () => {
  assert.equal(monthsBefore('2024-03-31', 1), '2024-02-29');
  assert.equal(monthsBefore('2026-03-31', 1), '2026-02-28');
  assert.equal(monthsBefore('2026-01-10', 1), '2025-12-10');
  assert.ok(isCalendarDay('2024-02-29'));
  assert.equal(isCalendarDay('2026-02-29'), false);
});
