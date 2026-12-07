export type ChartPoint = { day: string; value: number; trend?: number };
export type ChartSpan = { day: string; end: string; value: number };

export function chartBounds(data: ChartPoint[], padding?: number) {
  const { min, max } = data.reduce(({ min, max }, { value, trend = value }) => ({
    min: Math.min(min, value, trend),
    max: Math.max(max, value, trend),
  }), { min: data[0]?.value ?? 0, max: data[0]?.value ?? 0 });
  const margin = padding ?? Math.max((max - min) * 0.2, Math.max(Math.abs(max), Math.abs(min)) * 0.05, 0.1);
  return { min: padding === undefined && min >= 0 ? Math.max(0, min - margin) : min - margin, max: max + margin };
}

export function trendSegments(data: ChartPoint[]) {
  const segments: number[][] = [];
  let current: number[] = [];
  for (const [index, point] of data.entries()) {
    if (point.trend === undefined) {
      if (current.length >= 2) segments.push(current);
      current = [];
    } else current.push(index);
  }
  if (current.length >= 2) segments.push(current);
  return segments;
}

export function chartExtent(data: ChartPoint[], targets: ChartSpan[], padding?: number) {
  const points = [...data, ...targets.flatMap(({ day, end, value }) => [{ day, value }, { day: end, value }])];
  const days = points.map(({ day }) => day).sort();
  return { ...chartBounds(points, padding), first: days[0], last: days.at(-1) };
}

export function chartScale(data: ChartPoint[], targets: ChartSpan[], kind: 'calories' | 'weight' | 'training', unitFactor = 1) {
  const extent = chartExtent(data, targets, 0);
  const low = extent.min * unitFactor;
  const high = extent.max * unitFactor;
  const range = high - low;
  const intervals = kind === 'calories' ? 5 : 4;
  const minimumStep = kind === 'calories' ? 1 : kind === 'weight' ? 0.5 : 0.01;
  const weightMargin = kind === 'weight' ? unitFactor : 0;
  const singleTrainingMargin = kind === 'training' && range === 0 ? Math.max(high * 0.05, 0.2) : 0;
  const margin = Math.max(range * 0.06, (intervals * minimumStep - range) / 2, weightMargin, singleTrainingMargin);
  const lower = low >= 0 ? Math.max(0, low - margin) : low - margin;
  const upper = Math.max(high + margin, lower + intervals * minimumStep);
  const span = upper - lower;
  const magnitude = 10 ** Math.floor(Math.log10(span / intervals));
  const factors = kind === 'calories' ? [1, 2, 2.5, 5, 7.5, 10] : [1, 2, 2.5, 5, 10];
  const precision = kind === 'calories' ? 0 : 2;

  const round = (value: number) => Number(value.toFixed(precision));
  const steps = [...new Set(factors.map((factor) => Math.max(minimumStep, round(factor * magnitude))))];
  const options = steps.map((step) => {
    const first = Math.floor(lower / step);
    const last = Math.ceil(upper / step);
    const count = last - first;
    const score = Math.abs(count - intervals) + (count * step - span) / span;
    return { first, last, step, score };
  });
  const { first, last, step } = options.reduce((best, option) => option.score < best.score ? option : best);
  const valueAt = (index: number) => round(index * step) / unitFactor;
  return {
    ...extent,
    min: valueAt(first),
    max: valueAt(last),
    ticks: Array.from({ length: last - first + 1 }, (_, index) => valueAt(last - index)),
  };
}

export function observationSegments(data: ChartPoint[]) {
  const segments: number[][] = [];
  for (const [index, point] of data.entries()) {
    if (!index || Date.parse(point.day) - Date.parse(data[index - 1].day) > 86400000) segments.push([]);
    segments.at(-1)?.push(index);
  }
  return segments;
}
