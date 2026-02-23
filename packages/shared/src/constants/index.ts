export const CUISINE_TYPES = [
  'Italian',
  'Mexican',
  'Chinese',
  'Japanese',
  'Indian',
  'Thai',
  'French',
  'Mediterranean',
  'American',
  'Korean',
  'Vietnamese',
  'Greek',
  'Middle Eastern',
  'Spanish',
  'Brazilian',
  'Ethiopian',
  'Caribbean',
  'British',
  'German',
  'Other',
] as const;

export const DEFAULT_STATUS_TAGS = [
  { name: 'favorite', type: 'STATUS' as const },
  { name: 'to-try', type: 'STATUS' as const },
  { name: 'made-before', type: 'STATUS' as const },
] as const;

export const DEFAULT_DIETARY_TAGS = [
  { name: 'vegetarian', type: 'DIETARY' as const },
  { name: 'vegan', type: 'DIETARY' as const },
  { name: 'gluten-free', type: 'DIETARY' as const },
  { name: 'dairy-free', type: 'DIETARY' as const },
  { name: 'nut-free', type: 'DIETARY' as const },
  { name: 'keto', type: 'DIETARY' as const },
  { name: 'paleo', type: 'DIETARY' as const },
  { name: 'low-carb', type: 'DIETARY' as const },
] as const;

export const DEFAULT_MEAL_TYPE_TAGS = [
  { name: 'breakfast', type: 'MEAL_TYPE' as const },
  { name: 'lunch', type: 'MEAL_TYPE' as const },
  { name: 'dinner', type: 'MEAL_TYPE' as const },
  { name: 'dessert', type: 'MEAL_TYPE' as const },
  { name: 'snack', type: 'MEAL_TYPE' as const },
  { name: 'appetizer', type: 'MEAL_TYPE' as const },
  { name: 'side-dish', type: 'MEAL_TYPE' as const },
  { name: 'beverage', type: 'MEAL_TYPE' as const },
] as const;

export const INGREDIENT_UNITS = [
  'tsp',
  'tbsp',
  'cup',
  'oz',
  'lb',
  'g',
  'kg',
  'ml',
  'l',
  'pinch',
  'dash',
  'piece',
  'slice',
  'clove',
  'can',
  'bunch',
  'handful',
  'whole',
] as const;
