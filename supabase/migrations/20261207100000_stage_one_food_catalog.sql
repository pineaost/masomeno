alter table public.meal_components
  drop constraint meal_components_unit_check,
  add constraint meal_components_unit_check check (
    unit in ('g','egg','banana','bananaSmall','bananaLarge','tablespoon','slice','unit','piece','cup','steak',
      'steakSmall','steakMedium','steakLarge','almond','walnut','handful','serving','teaspoon',
      'plate','ribSection','ml','liter','glass250','can330','can473','can710','bottle330','bottle1000'));

update public.food_references
set additional_portions = additional_portions || jsonb_build_object('can710', 710 * (additional_portions->>'ml')::numeric)
where id = 'beer-prepared';

insert into public.foods (id, category_id, names, synonyms, search_priority)
values ('vienna-sausage', 'pork',
  '{"es":"Salchicha tipo Viena","en":"Frankfurter sausage","it":"Würstel tipo Vienna"}',
  array['salchichas', 'salchicha de viena', 'salchicha frankfurt', 'salchicha para pancho', 'hot dog', 'vienna style sausage', 'wurstel', 'viennese'], 15)
on conflict (id) do nothing;

insert into public.food_references (
  id, food_id, preparation, kcal_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g,
  portion_unit, portion_grams, source_kind, source_ref, source_url, source_description, validation, is_estimate
) values ('vienna-sausage-prepared', 'vienna-sausage', 'prepared', 305, 11.53, 1.72, 27.64,
  'unit', 45, 'sr-legacy', '07023',
  'https://www.ars.usda.gov/ARSUserFiles/80400525/Data/SR27/reports/sr27fg07.pdf#page=145',
  'USDA SR 27 · Frankfurter, beef and pork (NDB 07023). Referencia genérica de salchicha tipo Viena: 45 g por unidad.',
  'estimated', true)
on conflict (id) do nothing;
