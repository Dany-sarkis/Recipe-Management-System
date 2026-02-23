import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // ==================== Create Tags ====================
  const statusTags = [
    { name: 'favorite', type: 'STATUS' as const },
    { name: 'to-try', type: 'STATUS' as const },
    { name: 'made-before', type: 'STATUS' as const },
  ];

  const dietaryTags = [
    { name: 'vegetarian', type: 'DIETARY' as const },
    { name: 'vegan', type: 'DIETARY' as const },
    { name: 'gluten-free', type: 'DIETARY' as const },
    { name: 'dairy-free', type: 'DIETARY' as const },
    { name: 'nut-free', type: 'DIETARY' as const },
    { name: 'keto', type: 'DIETARY' as const },
    { name: 'paleo', type: 'DIETARY' as const },
    { name: 'low-carb', type: 'DIETARY' as const },
  ];

  const mealTypeTags = [
    { name: 'breakfast', type: 'MEAL_TYPE' as const },
    { name: 'lunch', type: 'MEAL_TYPE' as const },
    { name: 'dinner', type: 'MEAL_TYPE' as const },
    { name: 'dessert', type: 'MEAL_TYPE' as const },
    { name: 'snack', type: 'MEAL_TYPE' as const },
    { name: 'appetizer', type: 'MEAL_TYPE' as const },
    { name: 'side-dish', type: 'MEAL_TYPE' as const },
    { name: 'beverage', type: 'MEAL_TYPE' as const },
  ];

  const allTags = [...statusTags, ...dietaryTags, ...mealTypeTags];

  for (const tag of allTags) {
    await prisma.tag.upsert({
      where: { name: tag.name },
      update: {},
      create: tag,
    });
  }
  console.log(`Created ${allTags.length} tags`);

  // ==================== Create Demo Users ====================
  const passwordHash = await bcrypt.hash('password123', 12);

  const alice = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: {
      email: 'alice@example.com',
      passwordHash,
      displayName: 'Alice Chef',
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: {
      email: 'bob@example.com',
      passwordHash,
      displayName: 'Bob Baker',
    },
  });

  console.log('Created demo users: alice@example.com, bob@example.com (password: password123)');

  // ==================== Fetch Tag IDs ====================
  const dinnerTag = await prisma.tag.findUnique({ where: { name: 'dinner' } });
  const vegetarianTag = await prisma.tag.findUnique({ where: { name: 'vegetarian' } });
  const dessertTag = await prisma.tag.findUnique({ where: { name: 'dessert' } });
  const breakfastTag = await prisma.tag.findUnique({ where: { name: 'breakfast' } });
  const lunchTag = await prisma.tag.findUnique({ where: { name: 'lunch' } });

  // ==================== Create Demo Recipes ====================
  const recipes = [
    {
      title: 'Classic Spaghetti Carbonara',
      description: 'A creamy Italian pasta dish with eggs, cheese, pancetta, and black pepper.',
      servings: 4,
      prepTimeMinutes: 10,
      cookTimeMinutes: 20,
      totalTimeMinutes: 30,
      difficulty: 'MEDIUM' as const,
      cuisineType: 'Italian',
      isPublic: true,
      status: 'PUBLISHED' as const,
      authorId: alice.id,
      ingredients: [
        { name: 'spaghetti', quantity: 400, unit: 'g', order: 0 },
        { name: 'pancetta', quantity: 200, unit: 'g', order: 1 },
        { name: 'eggs', quantity: 4, unit: 'whole', order: 2 },
        { name: 'Pecorino Romano', quantity: 100, unit: 'g', order: 3, notes: 'finely grated' },
        { name: 'black pepper', quantity: 2, unit: 'tsp', order: 4, notes: 'freshly ground' },
        { name: 'salt', quantity: 1, unit: 'pinch', order: 5 },
      ],
      steps: [
        { stepNumber: 1, instruction: 'Bring a large pot of salted water to a boil. Cook spaghetti according to package directions until al dente.' },
        { stepNumber: 2, instruction: 'While pasta cooks, cut pancetta into small cubes and cook in a large skillet over medium heat until crispy, about 8 minutes.' },
        { stepNumber: 3, instruction: 'In a bowl, whisk together eggs, grated Pecorino, and generous black pepper.' },
        { stepNumber: 4, instruction: 'When pasta is done, reserve 1 cup pasta water, then drain. Add hot pasta to the pancetta skillet (off heat).' },
        { stepNumber: 5, instruction: 'Quickly pour egg mixture over hot pasta, tossing vigorously. Add pasta water a splash at a time until creamy. Serve immediately with extra cheese and pepper.' },
      ],
      tags: [dinnerTag?.id],
    },
    {
      title: 'Vegetable Stir Fry',
      description: 'A quick and healthy vegetable stir fry with a savory soy-ginger sauce.',
      servings: 2,
      prepTimeMinutes: 15,
      cookTimeMinutes: 10,
      totalTimeMinutes: 25,
      difficulty: 'EASY' as const,
      cuisineType: 'Chinese',
      isPublic: true,
      status: 'PUBLISHED' as const,
      authorId: alice.id,
      ingredients: [
        { name: 'broccoli florets', quantity: 2, unit: 'cup', order: 0 },
        { name: 'bell pepper', quantity: 1, unit: 'whole', order: 1, notes: 'sliced' },
        { name: 'carrots', quantity: 2, unit: 'whole', order: 2, notes: 'julienned' },
        { name: 'snap peas', quantity: 1, unit: 'cup', order: 3 },
        { name: 'soy sauce', quantity: 3, unit: 'tbsp', order: 4 },
        { name: 'sesame oil', quantity: 1, unit: 'tbsp', order: 5 },
        { name: 'fresh ginger', quantity: 1, unit: 'tbsp', order: 6, notes: 'minced' },
        { name: 'garlic', quantity: 3, unit: 'clove', order: 7, notes: 'minced' },
        { name: 'cornstarch', quantity: 1, unit: 'tsp', order: 8 },
      ],
      steps: [
        { stepNumber: 1, instruction: 'Mix soy sauce, sesame oil, and cornstarch in a small bowl. Set aside.' },
        { stepNumber: 2, instruction: 'Heat a wok or large skillet over high heat. Add oil, then ginger and garlic. Stir for 30 seconds.' },
        { stepNumber: 3, instruction: 'Add broccoli and carrots first (they take longest). Stir fry for 3 minutes.' },
        { stepNumber: 4, instruction: 'Add bell pepper and snap peas. Stir fry for 2 more minutes.' },
        { stepNumber: 5, instruction: 'Pour sauce over vegetables, toss to coat. Cook 1 minute until sauce thickens. Serve over rice.' },
      ],
      tags: [dinnerTag?.id, vegetarianTag?.id],
    },
    {
      title: 'Chocolate Lava Cake',
      description: 'Rich, decadent individual chocolate cakes with a molten center.',
      servings: 4,
      prepTimeMinutes: 15,
      cookTimeMinutes: 12,
      totalTimeMinutes: 27,
      difficulty: 'HARD' as const,
      cuisineType: 'French',
      isPublic: true,
      status: 'PUBLISHED' as const,
      authorId: bob.id,
      ingredients: [
        { name: 'dark chocolate', quantity: 170, unit: 'g', order: 0, notes: '70% cocoa' },
        { name: 'unsalted butter', quantity: 115, unit: 'g', order: 1 },
        { name: 'eggs', quantity: 2, unit: 'whole', order: 2 },
        { name: 'egg yolks', quantity: 2, unit: 'whole', order: 3 },
        { name: 'sugar', quantity: 65, unit: 'g', order: 4 },
        { name: 'all-purpose flour', quantity: 2, unit: 'tbsp', order: 5 },
        { name: 'pinch of salt', quantity: 1, unit: 'pinch', order: 6 },
      ],
      steps: [
        { stepNumber: 1, instruction: 'Preheat oven to 425°F (220°C). Butter and flour four 6-oz ramekins.' },
        { stepNumber: 2, instruction: 'Melt chocolate and butter together in a double boiler or microwave, stirring until smooth.' },
        { stepNumber: 3, instruction: 'Whisk eggs, egg yolks, and sugar until thick and pale, about 3 minutes.' },
        { stepNumber: 4, instruction: 'Fold chocolate mixture into eggs. Gently fold in flour and salt.' },
        { stepNumber: 5, instruction: 'Divide batter among ramekins. Bake for exactly 12 minutes — edges should be firm, center soft.', timerMinutes: 12 },
        { stepNumber: 6, instruction: 'Let cool 1 minute, then invert onto plates. Serve immediately with whipped cream or ice cream.' },
      ],
      tags: [dessertTag?.id],
    },
    {
      title: 'Fluffy Pancakes',
      description: 'Light and fluffy homemade pancakes perfect for weekend breakfast.',
      servings: 4,
      prepTimeMinutes: 5,
      cookTimeMinutes: 15,
      totalTimeMinutes: 20,
      difficulty: 'EASY' as const,
      cuisineType: 'American',
      isPublic: true,
      status: 'PUBLISHED' as const,
      authorId: bob.id,
      ingredients: [
        { name: 'all-purpose flour', quantity: 1.5, unit: 'cup', order: 0 },
        { name: 'baking powder', quantity: 3.5, unit: 'tsp', order: 1 },
        { name: 'sugar', quantity: 1, unit: 'tbsp', order: 2 },
        { name: 'salt', quantity: 0.25, unit: 'tsp', order: 3 },
        { name: 'milk', quantity: 1.25, unit: 'cup', order: 4 },
        { name: 'egg', quantity: 1, unit: 'whole', order: 5 },
        { name: 'melted butter', quantity: 3, unit: 'tbsp', order: 6 },
        { name: 'vanilla extract', quantity: 1, unit: 'tsp', order: 7 },
      ],
      steps: [
        { stepNumber: 1, instruction: 'In a large bowl, whisk together flour, baking powder, sugar, and salt.' },
        { stepNumber: 2, instruction: 'Make a well in the center. Pour in milk, egg, melted butter, and vanilla. Mix until just combined (a few lumps are fine).' },
        { stepNumber: 3, instruction: 'Heat a griddle or non-stick pan over medium heat. Lightly grease with butter.' },
        { stepNumber: 4, instruction: 'Pour about 1/4 cup batter per pancake. Cook until bubbles form on surface and edges look set, about 2-3 minutes.' },
        { stepNumber: 5, instruction: 'Flip and cook until golden brown on the other side, about 1-2 minutes more. Serve with maple syrup and fresh berries.' },
      ],
      tags: [breakfastTag?.id],
    },
    {
      title: 'Mediterranean Quinoa Bowl',
      description: 'A hearty and colorful grain bowl loaded with Mediterranean flavors.',
      servings: 2,
      prepTimeMinutes: 10,
      cookTimeMinutes: 15,
      totalTimeMinutes: 25,
      difficulty: 'EASY' as const,
      cuisineType: 'Mediterranean',
      isPublic: false,
      status: 'DRAFT' as const,
      authorId: alice.id,
      ingredients: [
        { name: 'quinoa', quantity: 1, unit: 'cup', order: 0 },
        { name: 'cherry tomatoes', quantity: 1, unit: 'cup', order: 1, notes: 'halved' },
        { name: 'cucumber', quantity: 1, unit: 'whole', order: 2, notes: 'diced' },
        { name: 'red onion', quantity: 0.25, unit: 'whole', order: 3, notes: 'thinly sliced' },
        { name: 'kalamata olives', quantity: 0.5, unit: 'cup', order: 4 },
        { name: 'feta cheese', quantity: 100, unit: 'g', order: 5, notes: 'crumbled' },
        { name: 'olive oil', quantity: 3, unit: 'tbsp', order: 6 },
        { name: 'lemon juice', quantity: 2, unit: 'tbsp', order: 7 },
        { name: 'dried oregano', quantity: 1, unit: 'tsp', order: 8 },
      ],
      steps: [
        { stepNumber: 1, instruction: 'Cook quinoa according to package directions. Fluff with a fork and let cool slightly.' },
        { stepNumber: 2, instruction: 'While quinoa cooks, prepare all vegetables: halve tomatoes, dice cucumber, slice onion.' },
        { stepNumber: 3, instruction: 'Whisk together olive oil, lemon juice, oregano, salt, and pepper for the dressing.' },
        { stepNumber: 4, instruction: 'Combine quinoa, tomatoes, cucumber, onion, and olives in a large bowl.' },
        { stepNumber: 5, instruction: 'Drizzle with dressing, toss gently, and top with crumbled feta. Serve at room temperature or chilled.' },
      ],
      tags: [lunchTag?.id, vegetarianTag?.id],
    },
  ];

  for (const recipeData of recipes) {
    const { ingredients, steps, tags, ...recipe } = recipeData;
    const validTags = tags.filter((t): t is string => t !== undefined);

    const existingRecipe = await prisma.recipe.findFirst({
      where: { title: recipe.title, authorId: recipe.authorId },
    });

    if (!existingRecipe) {
      const created = await prisma.recipe.create({
        data: {
          ...recipe,
          ingredients: { create: ingredients },
          steps: { create: steps },
        },
      });

      // Add tags
      for (const tagId of validTags) {
        await prisma.recipeTag.create({
          data: { recipeId: created.id, tagId },
        });
      }

      console.log(`Created recipe: ${recipe.title}`);
    } else {
      console.log(`Recipe already exists: ${recipe.title}`);
    }
  }

  // ==================== Create Demo Collection ====================
  const aliceRecipes = await prisma.recipe.findMany({
    where: { authorId: alice.id },
    take: 2,
  });

  const existingCollection = await prisma.collection.findFirst({
    where: { name: 'Quick Weeknight Dinners', userId: alice.id },
  });

  if (!existingCollection && aliceRecipes.length >= 2) {
    const collection = await prisma.collection.create({
      data: {
        name: 'Quick Weeknight Dinners',
        description: 'Easy recipes for busy weeknights',
        userId: alice.id,
        isPublic: true,
      },
    });

    for (let i = 0; i < aliceRecipes.length; i++) {
      await prisma.collectionRecipe.create({
        data: {
          collectionId: collection.id,
          recipeId: aliceRecipes[i].id,
          order: i,
        },
      });
    }
    console.log('Created demo collection: Quick Weeknight Dinners');
  }

  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
