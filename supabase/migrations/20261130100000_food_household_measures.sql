-- Preserve all existing components and their archived grams_per_unit.
alter table public.food_references
  drop constraint food_references_portion_unit_check,
  add constraint food_references_portion_unit_check check (
    portion_unit in ('egg','banana','bananaSmall','bananaLarge','tablespoon','slice','unit','piece','cup','steak',
      'steakSmall','steakMedium','steakLarge','almond','walnut','handful','serving','teaspoon',
      'plate','ribSection','ml','liter','glass250','can330','can473','bottle330','bottle1000'));

alter table public.meal_components
  drop constraint meal_components_unit_check,
  add constraint meal_components_unit_check check (
    unit in ('g','egg','banana','bananaSmall','bananaLarge','tablespoon','slice','unit','piece','cup','steak',
      'steakSmall','steakMedium','steakLarge','almond','walnut','handful','serving','teaspoon',
      'plate','ribSection','ml','liter','glass250','can330','can473','bottle330','bottle1000'));

update public.food_references r
set portion_unit = m.unit, portion_grams = m.grams,
    additional_portions = r.additional_portions || m.extra,
    source_description = r.source_description || ' ' || m.note
from (values
  ('white-rice-cooked','plate',200,'{}'::jsonb,'Plato aproximado de 200 g de arroz ya cocido.'),
  ('brown-rice-cooked','plate',200,'{}','Plato aproximado de 200 g de arroz ya cocido.'),
  ('argentine-prawn-raw','unit',15,'{"handful":60}','Cola pelada comestible: 15 g por unidad, 60 g por puñado aproximado.'),
  ('burger-patty-cooked','unit',105,'{}','Medallón cocido mediano: 105 g aproximados.'),
  ('beef-tenderloin-cooked','serving',130,'{}','Porción cocida comestible aproximada: 130 g.'),
  ('pork-tenderloin-cooked','serving',120,'{}','Porción cocida comestible aproximada: 120 g.'),
  ('short-ribs-cooked','ribSection',65,'{"serving":130}','Porción comestible aproximada: 65 g por sección de un hueso o 130 g por porción. El hueso no se computa.')
) as m(id,unit,grams,extra,note)
where r.id = m.id;

-- Convert volume to the mass used by each label. Densities come from each
-- reference's grams per US cup (236.588 ml). Never apply one density to all drinks.
update public.food_references r
set portion_unit = 'glass250',
    portion_grams = 250 * v.density,
    additional_portions = r.additional_portions || jsonb_build_object('ml',v.density,'liter',1000*v.density)
      || case when r.id = 'beer-prepared' then jsonb_build_object(
        'can330',330*v.density,'can473',473*v.density,'bottle330',330*v.density,'bottle1000',1000*v.density)
        else '{}'::jsonb end,
    source_description = r.source_description || format(' Densidad aproximada %s g/ml, derivada de la taza de la referencia.', v.density)
from (values ('beer-prepared',1.00428),('milk-whole-prepared',1.03133),('orange-juice-raw',1.04824)) v(id,density)
where r.id = v.id;

-- One finished baked empanada. Ingredient weights model typical finished
-- portions. Use the existing pastry label as a proxy for the dough contribution.
with varieties(id,names,source_url,notes) as (values
  ('vegetables','{"es":"De verdura (espinaca y ricota)","en":"Spinach and ricotta","it":"Con spinaci e ricotta"}'::jsonb,
   'https://www.molinos.com.ar/recetas/bollos-de-espinaca-y-ricota/',
   '30 g masa, 30 g espinaca cocida, 15 g ricota, 7 g cebolla, 3 g aceite.'),
  ('caprese','{"es":"Caprese","en":"Caprese style","it":"Alla caprese"}',
   'https://www.lasaltena.com.ar/recetas/piquitos-caprese-2/',
   '30 g masa, 29 g muzzarella, 20 g tomate, 1 g albahaca.'),
  ('humita','{"es":"De humita","en":"Humita (creamy corn)","it":"Humita (mais cremoso)"}',
   'https://cocinerosargentinos.com/recetas/masas-saladas/empanadas-de-humita',
   '30 g masa, 36 g choclo, 9 g leche, 5 g cebolla, 4 g manteca, 3 g harina, 3 g muzzarella.'),
  ('roquefort','{"es":"Roquefort, apio y nuez","en":"Roquefort, celery and walnut","it":"Con Roquefort, sedano e noci"}',
   'https://www.ars.usda.gov/ARSUserFiles/80400525/Data/SR/SR28/reports/sr28fg01.pdf',
   '30 g masa, 22 g roquefort (USDA SR 01039), 10 g muzzarella, 10 g apio, 8 g nuez.')
), components(variety,ref,grams) as (values
  ('vegetables','spinach-cooked',30),('vegetables','ricotta-prepared-whole',15),('vegetables','onion-raw',7),('vegetables','olive-oil-prepared',3),
  ('caprese','mozzarella-prepared',29),('caprese','tomato-raw',20),('caprese','basil-proxy',1),
  ('humita','sweet-corn-cooked',36),('humita','milk-whole-prepared',9),('humita','onion-raw',5),('humita','butter-prepared',4),
  ('humita','white-flour-raw',3),('humita','mozzarella-prepared',3),
  ('roquefort','roquefort-proxy',22),('roquefort','mozzarella-prepared',10),('roquefort','celery-raw',10),('roquefort','walnuts-raw',8)
  union all select id,'pie-crust-la-saltena',30 from varieties
), nutrition as (
  select id,kcal_per_100g as kcal,protein_per_100g as protein,carbs_per_100g as carbs,fat_per_100g as fat
    from public.food_references
  union all values ('roquefort-proxy',369,21.54,2,30.64),('basil-proxy',23,3.15,2.65,0.64)
)
insert into public.food_references (
  id,food_id,preparation,kcal_per_100g,protein_per_100g,carbs_per_100g,fat_per_100g,
  portion_unit,portion_grams,variant_names,source_url,source_description,validation,is_estimate
)
select 'empanada-' || v.id || '-prepared','empanada','prepared',
  round(sum(c.grams*n.kcal)/sum(c.grams),2), round(sum(c.grams*n.protein)/sum(c.grams),2),
  round(sum(c.grams*n.carbs)/sum(c.grams),2), round(sum(c.grams*n.fat)/sum(c.grams),2),
  'unit',sum(c.grams),v.names,v.source_url,'Estimación por ingredientes para una empanada al horno. ' || v.notes,'estimated',true
from varieties v join components c on c.variety = v.id join nutrition n on n.id = c.ref
group by v.id,v.names,v.source_url,v.notes
on conflict (id) do nothing;
