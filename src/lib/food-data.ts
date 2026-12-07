import 'server-only';
import { redirect } from 'next/navigation';
import type { Locale } from '@/i18n/config';
import { requireAccount, verifyAccountSession } from '@/lib/account';
import { loginPath } from '@/lib/auth-paths';
import { dailyConsumption } from '@/lib/calorie-history';
import { localFoodDay, mealCalories, totalCalories, type CatalogFood, type FoodAvailability, type MealRecord } from '@/lib/food';
import { recipeCaloriesPerServing } from '@/lib/recipe-composition';
import { readFoodCatalog, readRecipeCatalog } from '@/lib/recipe-queries';
import { requestSupabase } from '@/lib/supabase/server';

export async function foodSession(locale: Locale, writable = false) {
  const supabase = await requestSupabase({ writable });
  if (!supabase) redirect(loginPath(locale, 'unconfigured'));
  const access = writable ? await verifyAccountSession(supabase) : await requireAccount(locale);
  if (access.kind !== 'authenticated') redirect(loginPath(locale, access.kind));
  const { data, error } = await supabase.from('profiles').select('time_zone').eq('id', access.id).maybeSingle();
  return error || !data ? null : { supabase, id: access.id, zone: data.time_zone };
}

type Session = NonNullable<Awaited<ReturnType<typeof foodSession>>>;

export function foodAvailability(errors: ({ code?: string } | null)[]): FoodAvailability {
  return errors.some((error) => error && ['42P01', 'PGRST200', 'PGRST205'].includes(error.code ?? '')) ? 'pending'
    : errors.some(Boolean) ? 'unavailable' : 'ready';
}

async function goalOn({ supabase, id }: Session, day: string) {
  return supabase.from('calorie_goals').select('kcal').eq('user_id', id).lte('effective_on', day)
    .order('effective_on', { ascending: false }).limit(1).maybeSingle();
}

function foodRecords({ supabase, id }: Session) {
  return supabase.from('meals').select(
    'id,category,consumed_at,name,manual_kcal,preparations,components:meal_components(id,position,food_reference_id,amount,unit,grams_per_unit,kcal_per_100g,kcal)',
  ).eq('user_id', id).order('consumed_at', { ascending: false }).order('id');
}

async function foodPages<Row>(query: (start: number, end: number) => PromiseLike<{ data: Row[] | null; error: { code?: string } | null }>) {
  const rows: Row[] = [];
  const size = 200;
  for (let offset = 0; ; offset += size) {
    const { data, error } = await query(offset, offset + size - 1);
    if (error || !data) return { rows: [], error: error ?? {} };
    rows.push(...data);
    if (data.length < size) return { rows, error: null };
  }
}

export async function loadCalorieHistory(locale: Locale) {
  const session = await foodSession(locale);
  if (!session) return null;
  const { supabase, id, zone } = session;
  const { today, end } = localFoodDay(new Date(), zone);
  const [meals, goals] = await Promise.all([
    foodPages((from, through) => supabase.from('meals').select('consumed_at,manual_kcal,components:meal_components(kcal)')
      .eq('user_id', id).lt('consumed_at', end).order('consumed_at').order('id').range(from, through)),
    foodPages((from, through) => supabase.from('calorie_goals').select('effective_on,kcal').eq('user_id', id)
      .lte('effective_on', today).order('effective_on').range(from, through)),
  ]);
  if (meals.error || goals.error) return null;
  return { today, consumption: dailyConsumption(meals.rows, zone), goals: goals.rows };
}

export async function loadFoodRegistration(session: Session) {
  const [catalog, recent, recipes] = await Promise.all([
    readFoodCatalog(session.supabase), foodRecords(session).limit(10), readRecipeCatalog(session.supabase),
  ]);
  const catalogItems: CatalogFood[] = catalog.data ?? [];
  const refs = new Map(catalogItems.map((ref) => [ref.id, ref]));
  return {
    zone: session.zone, catalog: catalogItems, recent: recent.data ?? [],
    recipes: recipes.errors.some(Boolean) ? [] : recipes.data
      .filter(({ ingredients, base_servings }) => recipeCaloriesPerServing(ingredients, base_servings, refs) !== null)
      .map(({ id, names, base_servings, ingredients, alternatives, variants, purchase_unit, parts, kind, generous_servings }) =>
        ({ id, names, base_servings, ingredients, alternatives, variants, purchase_unit, parts, kind, generous_servings })),
    catalogRecipes: recipes.data,
    errors: [catalog.error, ...recipes.errors],
  };
}

export async function loadFoodDay(locale: Locale, requestedDay?: string) {
  const session = await foodSession(locale);
  if (!session) return null;
  const day = localFoodDay(new Date(), session.zone, requestedDay);
  const [goal, records, log] = await Promise.all([
    goalOn(session, day.date), foodPages<MealRecord>((from, through) => foodRecords(session)
      .gte('consumed_at', day.start).lt('consumed_at', day.end).range(from, through)), loadFoodRegistration(session),
  ]);
  return {
    date: day.date, today: day.today, zone: log.zone,
    refreshAt: day.date === day.today ? day.end : undefined,
    state: foodAvailability([goal.error, records.error]),
    kcal: goal.data?.kcal ?? null, consumed: totalCalories(records.rows.map(mealCalories)),
    meals: records.rows, catalog: log.catalog, recent: log.recent, recipes: log.recipes,
  };
}
