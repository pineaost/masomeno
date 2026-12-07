-- Add measurements for future entries. Existing meals keep their archived grams and nutrients.
alter table public.meal_components
  drop constraint meal_components_unit_check,
  add constraint meal_components_unit_check check (
    unit in ('g','egg','banana','bananaSmall','bananaLarge','tablespoon','slice','unit','piece','cup','steak',
      'steakSmall','steakMedium','steakLarge','almond','walnut','handful','serving','teaspoon',
      'plate','plateLarge','ribSection','ml','liter','glass250','can330','can473','can710','bottle330','bottle1000'));

update public.food_references
set portion_unit = 'plate', portion_grams = 175,
    additional_portions = additional_portions || '{"plateLarge":315}',
    variant_names = '{"es":"Cocidos, sin condimentos","en":"Cooked, plain","it":"Cotta, senza condimento"}',
    source_description = source_description || ' Medidas orientativas de pasta cocida sin condimentos: plato de 175 g y plato abundante de 315 g.'
where id = 'wheat-pasta-cooked'
  and (portion_unit is distinct from 'plate' or portion_grams is distinct from 175
    or not additional_portions @> '{"plateLarge":315}'::jsonb);

update public.food_references r
set additional_portions = r.additional_portions || measures.portions
from (values
  ('potato-gnocchi-cooked', '{"plate":200}'::jsonb),
  ('lentils-cooked', '{"plate":150}'),
  ('chickpeas-cooked', '{"plate":150}'),
  ('olive-oil-prepared', '{"teaspoon":4.5}')
) as measures(id, portions)
where r.id = measures.id;

alter table public.recipes add column if not exists generous_servings numeric(5,2)
  check (generous_servings > 1 and generous_servings <= 10);

-- One larger plate scales the chosen base or variant. Cheese is an explicit choice.
insert into public.recipe_ingredients (
  recipe_id, position, food_id, food_reference_id, grams, is_main, is_optional, optional_default, adjustable_quantity
)
select b.id, 3, f.food_id, f.id, 12.5, false, true, false, false
from public.recipes b cross join public.food_references f
where b.id = '94170000-0000-4000-8000-000000000214' and f.id = 'grated-hard-cheese-prepared'
on conflict (recipe_id, position) do nothing;

update public.recipes
set generous_servings = 1.8,
    variants = case when variants @> '[{"choices":{"2":"default","3":"default"}}]'::jsonb then variants
    else variants || '[{
      "names":{"es":"Fideos con aceite y queso rallado","en":"Pasta with olive oil and grated cheese","it":"Pasta all’olio e formaggio grattugiato"},
      "choices":{"2":"default","3":"default"},
      "instructions":{
        "es":"Herví y escurrí los fideos. Medí los fideos ya cocidos y mezclalos con aceite de oliva y queso rallado.",
        "en":"Boil and drain the pasta. Measure it cooked, then toss with olive oil and grated cheese.",
        "it":"Lessa e scola la pasta. Misurala da cotta e condiscila con olio d’oliva e formaggio grattugiato."
      }
    }]'::jsonb end
where id = '94170000-0000-4000-8000-000000000214';
