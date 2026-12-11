'use client';

import { ChartNoAxesCombined, Pencil, Plus } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useId, useRef, useState, useTransition, type FormEvent } from 'react';
import { useLocalizedValidation } from '@/i18n/form-validation';
import type { MutationResult, TrackingAction } from '@/lib/tracking';
import { Dialog } from './dialog';
import { chartScale, trendSegments, type ChartPoint, type ChartSpan } from '@/lib/chart-scale';
import { calendarDate, chartPeriodStart } from '@/lib/dates';
import { displayWeight, type WeightUnit } from '@/lib/units';
import { LineChart } from './line-chart';

export function AddRecordButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return <button className="button primary" type="button" onClick={onClick}><Plus size={19} aria-hidden />{children}</button>;
}

export function EditRecordButton({ onClick, label, compact = false }: { onClick: () => void; label: string; compact?: boolean }) {
  const t = useTranslations('tracking');
  return (
    <button className="icon-button" type="button" aria-label={t('editRecord', { label })} onClick={onClick}>
      <Pencil size={compact ? 15 : 18} aria-hidden />
    </button>
  );
}

export function RecordDialog({ title, close, save, saveLabel, remove, removePrompt, duplicateMessage, startWithRemoval = false, canSave = true, footer, children, fitViewport }: {
  title: string;
  close: () => void;
  save: TrackingAction;
  saveLabel?: string;
  remove?: () => Promise<MutationResult>;
  removePrompt?: string;
  duplicateMessage?: string;
  startWithRemoval?: boolean;
  canSave?: boolean;
  footer?: React.ReactNode;
  fitViewport?: boolean;
  children: React.ReactNode;
}) {
  const t = useTranslations('tracking');
  const app = useTranslations('app');
  const validation = useLocalizedValidation();
  const [confirm, setConfirm] = useState(startWithRemoval);
  const [error, setError] = useState<Exclude<MutationResult, 'saved'> | null>(null);
  const [pending, startTransition] = useTransition();

  const inFlight = useRef(false);
  function run(action: () => Promise<MutationResult>, dialog: HTMLDialogElement | null) {
    if (inFlight.current) return;
    inFlight.current = true;
    startTransition(async () => {
      let result: MutationResult;
      try {
        result = await action();
      } catch {
        result = 'unavailable';
      }
      if (result === 'saved') dialog?.close();
      else { inFlight.current = false; setError(result); }
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSave || pending) return;
    const fields = new FormData(event.currentTarget);
    run(() => save(fields), event.currentTarget.closest('dialog'));
  }

  return (
    <Dialog title={title} onClose={close} fitViewport={fitViewport} compact={!!(fitViewport && confirm && remove)}>
      <form onSubmit={submit} className="form-stack" hidden={confirm} {...validation}>
        <fieldset disabled={pending} className="form-stack">{children}</fieldset>
        {!confirm && error && <p role="alert">{error === 'duplicate' && duplicateMessage ? duplicateMessage : t(error)}</p>}
        <div className={footer ? 'record-submit-with-summary' : undefined}>
          {footer}
          <div className="form-actions">
            {remove && <button type="button" className="button secondary destructive" disabled={pending}
              onClick={() => { setError(null); setConfirm(true); }}>{app('remove')}</button>}
            <button type="submit" className="button primary" disabled={pending || !canSave}>{pending ? t('saving') : saveLabel ?? app('save')}</button>
          </div>
        </div>
      </form>
      {confirm && remove && (
        <div className="form-stack">
          <p>{removePrompt ?? t('removeConfirm')}</p>
          {error && <p role="alert">{t(error)}</p>}
          <div className="form-actions">
            <button type="button" className="button secondary" disabled={pending}
              onClick={() => {
                if (startWithRemoval) close();
                else { setError(null); setConfirm(false); }
              }}>{app('cancel')}</button>
            <button type="button" className="button primary destructive" disabled={pending}
              onClick={(event) => run(remove, event.currentTarget.closest('dialog'))}>
              {pending ? t('saving') : app('remove')}
            </button>
          </div>
        </div>
      )}
    </Dialog>
  );
}

export function ChartToggle({ open, controls, onClick }: { open: boolean; controls: string; onClick: () => void }) {
  const t = useTranslations('tracking');
  const label = t(open ? 'hideChart' : 'showChart');
  return <button type="button" className="button secondary chart-toggle" aria-label={label} title={label}
    aria-expanded={open} aria-controls={open ? controls : undefined} onClick={onClick}>
    <ChartNoAxesCombined size={18} aria-hidden />
  </button>;
}

const chartPeriods = [
  { key: 'month', months: 1 }, { key: 'threeMonths', months: 3 },
  { key: 'sixMonths', months: 6 }, { key: 'all', months: 0 },
] as const;

export function ChartPeriods({ months, onChange }: { months: number; onChange: (months: number) => void }) {
  const t = useTranslations('weight');
  return <div className="periods chart-periods" role="group" aria-label={t('period')}>
    {chartPeriods.map((period) => <button key={period.key} type="button" aria-pressed={months === period.months}
      onClick={() => onChange(period.months)}>{t(period.key)}</button>)}
  </div>;
}

export function TrainingChart({ id, label, data, today, number }: {
  id: string; label: string; data: ChartPoint[]; today: string; number: (value: number) => string;
}) {
  const [months, setMonths] = useState(1);
  const t = useTranslations('tracking');
  const format = useFormatter();
  const start = chartPeriodStart(today, months);
  return <section className="panel section-panel" id={id}>
    <div className="panel-heading"><h2>{label}</h2><ChartPeriods months={months} onChange={setMonths} /></div>
    <RecordChart key={months} interactive data={data.filter(({ day }) => day <= today && (!start || day >= start))}
      label={label} number={number} empty={t('noPeriodData')}
      date={(day) => format.dateTime(calendarDate(day), { timeZone: 'UTC', dateStyle: 'medium' })} />
  </section>;
}

export function RecordChart({ data, label, date, number, empty, weightUnit, interactive = false, comparison }: {
  data: ChartPoint[];
  label: string;
  date: (day: string) => string;
  number: (value: number) => string;
  empty: string;
  weightUnit?: WeightUnit;
  interactive?: boolean;
  comparison?: {
    targets: ChartSpan[]; goalAt: (day: string) => number | null; selectedDay: string; today: string;
    consumption: string; goal: string; partial: string;
  };
}) {
  const t = useTranslations('tracking');
  const [active, setActive] = useState<number | null>(null);
  const hintId = useId();
  const targets = comparison?.targets;
  const index = Math.min(active ?? data.length - 1, data.length - 1);
  const point = data[index];
  const goal = point && comparison?.goalAt(point.day);
  const scale = chartScale(data, targets ?? [], comparison ? 'calories' : weightUnit ? 'weight' : 'training',
    weightUnit ? displayWeight(1, weightUnit) : 1);
  const { first, last } = scale;
  if (!first || !last || (!interactive && data.length < 2)) return <p className="empty-state">{empty}</p>;

  const hasTrend = trendSegments(data).length > 0;
  return (
    <figure>
      <div className="progress-plot record-plot" tabIndex={interactive && point ? 0 : undefined}
        role={interactive && point ? 'group' : undefined} aria-label={interactive && point ? label : undefined}
        aria-describedby={interactive && point ? hintId : undefined}
        onKeyDown={interactive && point ? (event) => {
          const next = event.key === 'ArrowLeft' ? index - 1 : event.key === 'ArrowRight' ? index + 1
            : event.key === 'Home' ? 0 : event.key === 'End' ? data.length - 1 : null;
          if (next === null) return;
          event.preventDefault();
          setActive(Math.max(0, Math.min(next, data.length - 1)));
        } : undefined}>
        <div className="chart-axis" aria-hidden>
          {scale.ticks.map((value) => <span key={value}>{number(value)}</span>)}
        </div>
        <LineChart data={data} label={label} scale={scale} targets={targets} highlightedDay={comparison?.selectedDay}
          selection={interactive && point ? { index, select: setActive } : undefined} />
        <span className="record-date">{date(first)}</span>
        {first !== last && <span className="record-date record-date-end">{date(last)}</span>}
      </div>
      {comparison && <div className="chart-legend calorie-chart-legend">
        <span>{comparison.consumption}</span>{!!targets?.length && <span>{comparison.goal}</span>}
      </div>}
      {interactive && point && <>
        <span className="sr-only" id={hintId}>{t('inspectChart')}</span>
        <p className="chart-readout" role="status">
          <time dateTime={point.day}>{date(point.day)}</time>
          <strong>{comparison ? `${comparison.consumption} · ` : ''}{number(point.value)}</strong>
          {goal != null && <span>{comparison?.goal} · {number(goal)}</span>}
          {comparison?.today === point.day && <span>{comparison.partial}</span>}
        </p>
      </>}
      {interactive && !point && <p className="empty-state">{empty}</p>}
      {!comparison && hasTrend && (
        <figcaption className="chart-legend">
          <span>{t('measurements')}</span><span>{t('smoothed')}</span>
        </figcaption>
      )}
    </figure>
  );
}
