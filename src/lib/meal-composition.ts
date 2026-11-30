import { foodAmount, foodQuantityGrams, maxMealLines, portionCalories, usableFood, validFoodQuantity,
  totalCalories, type CatalogFood, type FoodNames, type FoodReference, type FoodSelection, type MealComponent, type MealRecord } from './food.ts';
import { isRecipeDraft, preparationNutrition, recordedPreparationLines, resolveRecipeDraft,
  type PreparationInput, type PreparationRole, type PreparationSnapshot, type RecipeDraft, type RecipeForLog } from './recipe-composition.ts';
import { isTrackingId } from './tracking-fields.ts';

export type FoodDraft = { type: 'food' } & FoodSelection;
export type RecipeMealDraft = { type: 'recipe'; recipe: RecipeDraft };
export type RepeatedItem = {
  type: 'repeat'; sourceMeal: string; index: number; amount: string; role?: PreparationRole;
  original: PreparationSnapshot | MealComponent;
  name?: string;
  custom?: RecipeDraft;
};
export type RepeatedIngredient = { index: number; grams: number } | { referenceId: string; grams: number };
export type CustomizedRepeat = Omit<RepeatedItem, 'type'> & { type: 'repeat-customized'; customLines: RepeatedIngredient[] };
export type MealDraftItem = (FoodDraft | RecipeMealDraft | RepeatedItem) & { role?: PreparationRole };

export function repeatItems(meal: MealRecord): MealDraftItem[] {
  const groups = meal.preparations?.length ? meal.preparations : meal.components.toSorted((a, b) => a.position - b.position);
  return groups.map((original, index) => ({
    type: 'repeat', sourceMeal: meal.id, index, original,
    amount: String('servings' in original ? original.servings : original.amount),
    role: 'ingredients' in original ? original.role : undefined,
    ...(groups.length === 1 && 'ingredients' in original && meal.name ? { name: meal.name } : {}),
  }));
}

export function repeatedRecipe(item: RepeatedItem, catalog: Map<string, CatalogFood>) {
  const { original } = item;
  if (!('ingredients' in original) || original.measureUnit) return null;
  const refs = new Map(catalog);
  const names = (text: string): FoodNames => ({ es: text, en: text, it: text });
  const recipe: RecipeForLog = {
    id: item.sourceMeal, names: names(item.name ?? original.name), base_servings: original.servings, alternatives: [],
    ingredients: original.ingredients.map((ingredient, index) => {
      const id = `@history:${index}`;
      refs.set(id, {
        id, food: { names: ingredient.names, synonyms: [], category: { id: '', names: names('') } },
        preparation: ingredient.preparation, validation: 'verified', variant_names: ingredient.variantNames,
        kcal_per_100g: ingredient.per100g.kcal, protein_per_100g: ingredient.per100g.protein,
        carbs_per_100g: ingredient.per100g.carbs, fat_per_100g: ingredient.per100g.fat,
        source_url: ingredient.sourceUrl ?? null, source_description: ingredient.sourceDescription ?? null,
        is_estimate: ingredient.isEstimate, portion_unit: null, portion_grams: null,
      });
      return { food_id: ingredient.foodId, food_reference_id: id, position: index + 1, grams: ingredient.grams, is_main: false };
    }),
  };
  const draft = item.custom ?? { recipeId: recipe.id, servings: foodAmount(item.amount, 1000) ?? 0, choices: {}, quantities: {} };
  return { recipe, refs, draft };
}

export function repeatedCustomLines(item: RepeatedItem, catalog: Map<string, CatalogFood>) {
  const view = repeatedRecipe(item, catalog);
  return view && resolveRecipeDraft(view.recipe, view.draft, view.refs);
}

export function repeatedNutrition(item: RepeatedItem, catalog?: Map<string, CatalogFood>) {
  const { original, amount } = item;
  if (item.custom) {
    const view = catalog && repeatedRecipe(item, catalog);
    const lines = view && resolveRecipeDraft(view.recipe, view.draft, view.refs);
    const nutrition = lines && preparationNutrition(lines, view.refs);
    return nutrition && lines ? { kcal: nutrition.kcal, count: lines.length } : null;
  }
  const quantity = foodAmount(amount, 'ingredients' in original && !original.measureUnit ? 1000 : 10000);
  if (!quantity) return null;
  if ('ingredients' in original) {
    if (original.legacyMeasure && original.measureGrams) {
      const grams = quantity * original.measureGrams;
      return grams <= 10000 ? { kcal: portionCalories(grams, original.ingredients[0].per100g.kcal), count: 1 } : null;
    }
    const lines = recordedPreparationLines([original], [quantity]);
    return lines && { kcal: totalCalories(lines.map((line) => line.kcal)), count: lines.length };
  }
  const grams = quantity * original.grams_per_unit;
  return grams > 0 && grams <= 10000 ? { kcal: portionCalories(grams, original.kcal_per_100g), count: 1 } : null;
}

export function withMealEdit(items: MealDraftItem[], edit: { index: number | null; draft: MealDraftItem } | null) {
  if (!edit) return items;
  return edit.index === null ? [...items, edit.draft] : items.map((item, i) => i === edit.index ? edit.draft : item);
}

export function parseMealItems(value: FormDataEntryValue | null): MealDraftItem[] | null {
  if (typeof value !== 'string' || value.length > 250_000) return null;
  let items: unknown;
  try {
    items = JSON.parse(value);
  } catch {
    return null;
  }
  if (!Array.isArray(items) || items.length < 1 || items.length > maxMealLines) return null;
  for (const item of items) {
    if (!item || (item.role !== undefined && item.role !== 'main' && item.role !== 'side')) return null;
    if (item.type === 'repeat') {
      if (!isTrackingId(item.sourceMeal) || !Number.isInteger(item.index) || item.index < 0 || item.index >= maxMealLines ||
        typeof item.amount !== 'string' || !foodAmount(item.amount) || !item.original || typeof item.original !== 'object') return null;
      if (item.custom !== undefined && (!isRecipeDraft(item.custom) || item.custom.recipeId !== item.sourceMeal ||
        item.custom.servings !== foodAmount(item.amount, 1000))) return null;
    } else if (item.type === 'recipe') {
      if (!isRecipeDraft(item.recipe)) return null;
    } else if (item.type !== 'food' || typeof item.referenceId !== 'string' || !/^[a-z0-9-]{1,80}$/.test(item.referenceId) ||
      !validFoodQuantity(item)) return null;
  }
  return items;
}

export function foodDraftNutrition(draft: FoodDraft, reference: FoodReference) {
  const amount = foodAmount(draft.amount);
  if (!amount || !usableFood(reference)) return null;
  const grams = foodQuantityGrams(draft, reference);
  return grams === null ? null : { amount, grams, kcal: portionCalories(grams, reference.kcal_per_100g) };
}

export function foodPreparation(draft: FoodDraft, reference: FoodReference, name: string): PreparationInput | null {
  const result = foodDraftNutrition(draft, reference);
  return result && {
    name, servings: result.amount, measureUnit: draft.unit,
    ingredients: [{ referenceId: reference.id, grams: result.grams }],
  };
}
