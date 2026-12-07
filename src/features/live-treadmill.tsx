'use client';

import Link from 'next/link';
import { useFormatter, useTranslations } from 'next-intl';
import { useId, useState } from 'react';
import { PageHeading } from '@/components/page-heading';
import { AddRecordButton, ChartToggle, EditRecordButton, TrainingChart } from '@/components/tracking-ui';
import { localePath, type Locale } from '@/i18n/config';
import { calendarDate, localFormDateTime } from '@/lib/dates';
import type { TreadmillSession } from '@/lib/supabase/database';
import { clockDuration, runMetrics } from '@/lib/tracking';
import type { DistanceUnit } from '@/lib/units';
import { TreadmillForm } from './training-forms';

export function LiveTreadmill({ locale, records, timeZone, unit }: {
  locale: Locale; records: TreadmillSession[]; timeZone: string; unit: DistanceUnit;
}) {
  const t = useTranslations('training');
  const gym = useTranslations('gym');
  const nav = useTranslations('nav');
  const format = useFormatter();
  const [modal, setModal] = useState<TreadmillSession | 'new' | null>(null);
  const [showChart, setShowChart] = useState(false);
  const chartId = useId();
  const number = (value: number) => format.number(value, { maximumFractionDigits: 2 });
  const date = (day: string) => format.dateTime(calendarDate(day), { timeZone: 'UTC', dateStyle: 'medium' });
  const rows = records.map((record) => ({ record, metrics: runMetrics(record, unit) }));

  return (
    <>
      <Link href={localePath(locale, '/gym')} prefetch={false} className="text-link">{nav('gym')}</Link>
      <PageHeading title={gym('treadmill')}>
        <div className="tracking-inline-actions">
          <ChartToggle open={showChart} controls={chartId} onClick={() => setShowChart(!showChart)} />
          <AddRecordButton onClick={() => setModal('new')}>{t('newRun')}</AddRecordButton>
        </div>
      </PageHeading>
      {showChart && <TrainingChart id={chartId} label={t('runChart')}
        today={localFormDateTime(new Date().toISOString(), timeZone).slice(0, 10)}
        data={rows.filter(({ record, metrics }) =>
          record.distance_km > 0 && record.duration_seconds > 0 && Number.isFinite(metrics.speed))
          .map(({ record, metrics }) => ({ day: record.performed_on, value: metrics.speed }))}
        number={(value) => `${number(value)} ${unit}/h`} />}
      <section className="panel section-panel">
        <div className="panel-heading"><h2>{t('runHistory')}</h2></div>
        {rows.length ? (
          <ul className="history run-history">
            {rows.toReversed().map(({ record, metrics }) => (
              <li key={record.id}>
                <div className="run-row-header">
                  <time dateTime={record.performed_on}>{date(record.performed_on)}</time>
                  <EditRecordButton label={date(record.performed_on)} onClick={() => setModal(record)} />
                </div>
                <dl>
                  <div><dt>{gym('distance')}</dt><dd>{number(metrics.distance)} {unit}</dd></div>
                  <div><dt>{gym('duration')}</dt><dd>{clockDuration(record.duration_seconds)} min</dd></div>
                  <div><dt>{gym('speed')}</dt><dd>{number(metrics.speed)} {unit}/h</dd></div>
                  <div><dt>{gym('pace')}</dt><dd>{clockDuration(metrics.paceSeconds)} min/{unit}</dd></div>
                </dl>
              </li>
            ))}
          </ul>
        ) : <p className="empty-state">{t('noRuns')}</p>}
      </section>
      {modal && <TreadmillForm locale={locale} unit={unit} timeZone={timeZone}
        entry={modal === 'new' ? undefined : modal} close={() => setModal(null)} />}
    </>
  );
}
