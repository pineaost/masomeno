import { useId, type MouseEvent } from 'react';
import { observationSegments, trendSegments, type chartScale, type ChartPoint, type ChartSpan } from '@/lib/chart-scale';

export function LineChart({
  data,
  label,
  compact = false,
  scale,
  targets,
  highlightedDay,
  selection,
}: {
  data: ChartPoint[];
  label: string;
  compact?: boolean;
  scale: ReturnType<typeof chartScale>;
  targets?: ChartSpan[];
  highlightedDay?: string;
  selection?: { index: number; select: (index: number) => void };
}) {
  const fillId = useId();
  const { min, max, first, last, ticks } = scale;
  if (!first || !last) return null;

  const width = 640;
  const height = compact ? 83 : 220;
  const inset = 9;
  const range = max - min;
  const start = Date.parse(first);
  const duration = Date.parse(last) - start;
  const yForValue = (value: number) => inset + (range ? 1 - (value - min) / range : 0.5) * (height - 2 * inset);
  const xForDay = (day: string) => duration ? inset + (Date.parse(day) - start) / duration * (width - 2 * inset) : width / 2;
  const points = data.map(({ day, value }, index) => {
    return {
      day,
      x: !duration && !selection && data.length > 1 ? inset + index / (data.length - 1) * (width - 2 * inset) : xForDay(day),
      y: yForValue(value),
    };
  });
  const line = points.map(({ x, y }) => `${x},${y}`).join(' ');
  const trends = trendSegments(data).map((segment) => segment.map((index) =>
    `${points[index].x},${yForValue(data[index].trend ?? data[index].value)}`).join(' '));
  const endpoint = points.at(-1);
  const selected = selection && points[selection.index];
  const segments = targets ? observationSegments(data) : [data.map((_, index) => index)];

  function inspect(event: MouseEvent<SVGSVGElement>) {
    if (!selection || !points.length) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    let closest = 0;
    let nearest = Infinity;
    for (const [index, { x, y }] of points.entries()) {
      const distance = Math.hypot(x / width * bounds.width + bounds.left - event.clientX,
        y / height * bounds.height + bounds.top - event.clientY);
      if (distance < nearest) {
        nearest = distance;
        closest = index;
      }
    }
    selection.select(closest);
  }

  const plot = (
    <svg className={compact ? 'trend-chart compact' : 'trend-chart'} role="img" aria-label={label}
      viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none"
      onClick={selection ? inspect : undefined}
      onPointerMove={selection ? (event) => { if (event.pointerType === 'mouse') inspect(event); } : undefined}>
      <defs>
        <linearGradient id={fillId} x2="0" y2="1">
          <stop className="chart-fill-top" />
          <stop offset="1" className="chart-fill-bottom" />
        </linearGradient>
      </defs>
      {ticks.map((value) => (
        <line className="chart-grid" key={value} x1="0" x2={width} y1={yForValue(value)} y2={yForValue(value)} />
      ))}
      {!targets && endpoint && points.length > 1 &&
        <polygon fill={`url(#${fillId})`} points={`${points[0].x},${height} ${line} ${endpoint.x},${height}`} />}
      {targets?.map(({ day, end, value }, index) => {
        const previous = targets[index - 1];
        const x = xForDay(day);
        const y = yForValue(value);
        return <g key={day}>
          <line className={day === end ? 'chart-goal-dot' : 'chart-goal'} x1={x} x2={xForDay(end)} y1={y} y2={y} />
          {previous?.end === day && previous.value !== value &&
            <line className="chart-goal" x1={x} x2={x} y1={yForValue(previous.value)} y2={y} />}
        </g>;
      })}
      {segments.filter((indexes) => indexes.length > 1).map((indexes) =>
        <polyline key={indexes[0]} className={targets ? 'chart-line chart-consumption' : 'chart-line'}
          points={indexes.map((index) => `${points[index].x},${points[index].y}`).join(' ')} />)}
      {!compact && !targets && points.length <= 60 && points.map(({ x, y }, index) => (
        <line className="chart-observation" key={index} x1={x} x2={x} y1={y} y2={y} />
      ))}
      {trends.map((points, index) => <polyline key={index} className="chart-trend" points={points} />)}
      {!targets && endpoint && <line className="chart-endpoint" x1={endpoint.x} x2={endpoint.x} y1={endpoint.y} y2={endpoint.y} />}
      {!targets && selected && <line className="chart-selected"
        x1={selected.x} x2={selected.x} y1={selected.y} y2={selected.y} />}
    </svg>
  );

  // Keep markers circular at every width while the SVG stretches to fit its column.
  return targets && !compact ? <div className="calorie-plot">
    {plot}
    {points.map(({ day, x, y }) => <span key={day} aria-hidden
      className={day === highlightedDay ? 'calorie-point calorie-point-selected' : 'calorie-point'}
      style={{ left: `${x / width * 100}%`, top: `${y / height * 100}%` }} />)}
  </div> : plot;
}
