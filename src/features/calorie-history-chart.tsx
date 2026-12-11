'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { ChartPeriods, RecordChart } from '@/components/tracking-ui';
import type { Locale } from '@/i18n/config';
import { goalSpans } from '@/lib/calorie-history';
import { calendarDate, chartPeriodStart } from '@/lib/dates';
import { fetchCalorieHistory } from './food-actions';

export function CalorieHistoryChart({ id, locale, selectedDay, revision }: {
  id: string; locale: Locale; selectedDay: string; revision: string;
}) {
  const t = useTranslations('calories');
  const tracking = useTranslations('tracking');
  const food = useTranslations('nutrition');
  const format = useFormatter();
  const [months, setMonths] = useState(1);
  const [history, setHistory] = useState<Awaited<ReturnType<typeof fetchCalorieHistory>>>();

  useEffect(() => {
    let active = true;
    void fetchCalorieHistory(locale).then((data) => {
      if (active) setHistory(data);
    }, () => {
      if (active) setHistory(null);
    });
    return () => { active = false; };
  }, [locale, revision]);

  const start = history && chartPeriodStart(history.today, months);
  return <section className="panel section-panel calorie-history-panel" id={id}>
    <div className="panel-heading">
      <h2>{t('historyTitle')}</h2>
      <ChartPeriods months={months} onChange={setMonths} />
    </div>
    {history ? <RecordChart key={months} interactive label={t('historyTitle')}
      data={history.consumption.filter(({ day }) => !start || day >= start)}
      date={(day) => format.dateTime(calendarDate(day), { timeZone: 'UTC', dateStyle: 'medium' })}
      number={(value) => `${format.number(value, { useGrouping: 'always', maximumFractionDigits: 2 })} kcal`}
      empty={tracking('noPeriodData')}
      comparison={{
        targets: goalSpans(history.goals, history.today, start || null),
        goalAt: (day) => history.goals.findLast(({ effective_on }) => effective_on <= day)?.kcal ?? null,
        selectedDay,
        today: history.today, consumption: t('historyConsumption'), goal: t('historyGoal'), partial: t('partialDay'),
      }} />
      : <p className="empty-state" role="status">{history === undefined ? tracking('loading') : food('unavailable')}</p>}
  </section>;
}
