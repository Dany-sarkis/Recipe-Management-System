import { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useRecipe, useDeleteRecipe } from '@/hooks/useRecipes';
import { useToggleFavorite, useSetRecipeStatus } from '@/hooks/useTags';
import { useAuthStore } from '@/stores/useAuthStore';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface Ingredient {
  name: string;
  quantity?: number | null;
  unit?: string | null;
  group?: string | null;
  order: number;
  notes?: string | null;
}

interface Step {
  stepNumber: number;
  instruction: string;
  imageUrl?: string | null;
  timerMinutes?: number | null;
}

interface Recipe {
  id: string;
  title: string;
  description: string | null;
  servings: number;
  prepTimeMinutes: number | null;
  cookTimeMinutes: number | null;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  cuisineType: string | null;
  imageUrl: string | null;
  isPublic: boolean;
  status: string;
  authorId: string;
  author?: { id: string; displayName: string; avatarUrl: string | null };
  ingredients: Ingredient[];
  steps: Step[];
  tags: { id: string; name: string; type: string }[];
  averageRating?: number | null;
  ratingCount?: number | null;
  isFavorite?: boolean;
  createdAt: string;
  updatedAt: string;
}

const DIFFICULTY_COLORS: Record<string, string> = {
  EASY: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  MEDIUM: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  HARD: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const PLACEHOLDER_COLORS = [
  'bg-orange-400', 'bg-blue-400', 'bg-emerald-400', 'bg-purple-400',
  'bg-pink-400', 'bg-teal-400', 'bg-indigo-400', 'bg-rose-400',
];

function getPlaceholderColor(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return PLACEHOLDER_COLORS[Math.abs(hash) % PLACEHOLDER_COLORS.length];
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export default function RecipeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const { data: recipe, isLoading } = useRecipe(id ?? '');
  const deleteRecipe = useDeleteRecipe();
  const toggleFavorite = useToggleFavorite();
  const setRecipeStatus = useSetRecipeStatus();

  const [servingsMultiplier, setServingsMultiplier] = useState(1);
  const [checkedIngredients, setCheckedIngredients] = useState<Set<number>>(new Set());

  const typedRecipe = recipe as Recipe | undefined;

  const isAuthor = typedRecipe && user ? typedRecipe.authorId === user.id : false;

  const adjustedServings = useMemo(() => {
    if (!typedRecipe) return 0;
    return typedRecipe.servings * servingsMultiplier;
  }, [typedRecipe, servingsMultiplier]);

  const totalTime = useMemo(() => {
    if (!typedRecipe) return null;
    const prep = typedRecipe.prepTimeMinutes ?? 0;
    const cook = typedRecipe.cookTimeMinutes ?? 0;
    if (prep === 0 && cook === 0) return null;
    return prep + cook;
  }, [typedRecipe]);

  const handleDelete = async () => {
    if (!typedRecipe) return;
    if (!window.confirm('Are you sure you want to delete this recipe? This action cannot be undone.')) {
      return;
    }
    try {
      await deleteRecipe.mutateAsync(typedRecipe.id);
      toast.success('Recipe deleted successfully');
      navigate('/recipes');
    } catch {
      toast.error('Failed to delete recipe');
    }
  };

  const handleToggleFavorite = () => {
    if (!typedRecipe) return;
    toggleFavorite.mutate(typedRecipe.id);
  };

  const handleSetStatus = (status: string) => {
    if (!typedRecipe) return;
    setRecipeStatus.mutate({ recipeId: typedRecipe.id, status });
  };

  const toggleIngredientCheck = (index: number) => {
    setCheckedIngredients((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  const increaseServings = () => {
    setServingsMultiplier((prev) => {
      const newMultiplier = prev + 0.5;
      return newMultiplier > 10 ? prev : newMultiplier;
    });
  };

  const decreaseServings = () => {
    setServingsMultiplier((prev) => {
      const newMultiplier = prev - 0.5;
      return newMultiplier < 0.5 ? prev : newMultiplier;
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Hero skeleton */}
        <div className="h-64 w-full animate-pulse rounded-xl bg-muted" />
        <div className="space-y-3">
          <div className="h-8 w-1/2 animate-pulse rounded bg-muted" />
          <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
        </div>
        <div className="flex gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 w-28 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-1">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-6 w-full animate-pulse rounded bg-muted" />
            ))}
          </div>
          <div className="space-y-4 lg:col-span-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-20 w-full animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!typedRecipe) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <span className="text-5xl mb-4">🔍</span>
        <h2 className="text-xl font-semibold text-foreground">Recipe not found</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          The recipe you are looking for does not exist or has been removed.
        </p>
        <Link
          to="/recipes"
          className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Back to recipes
        </Link>
      </div>
    );
  }

  const placeholderColor = getPlaceholderColor(typedRecipe.title);
  const sortedSteps = [...typedRecipe.steps].sort((a, b) => a.stepNumber - b.stepNumber);
  const sortedIngredients = [...typedRecipe.ingredients].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Link
        to="/recipes"
        className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
      >
        ← Back to recipes
      </Link>

      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-xl">
        {typedRecipe.imageUrl ? (
          <img
            src={typedRecipe.imageUrl}
            alt={typedRecipe.title}
            className="h-64 w-full object-cover sm:h-80"
          />
        ) : (
          <div
            className={cn(
              'flex h-64 w-full items-center justify-center sm:h-80',
              placeholderColor,
            )}
          >
            <span className="text-8xl font-bold text-white/60">
              {typedRecipe.title.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <h1 className="text-3xl font-bold text-white sm:text-4xl">
            {typedRecipe.title}
          </h1>
          {typedRecipe.description && (
            <p className="mt-2 max-w-2xl text-sm text-white/80">
              {typedRecipe.description}
            </p>
          )}
        </div>
      </div>

      {/* Author & Date */}
      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
        {typedRecipe.author && (
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              {typedRecipe.author.avatarUrl ? (
                <img
                  src={typedRecipe.author.avatarUrl}
                  alt={typedRecipe.author.displayName}
                  className="h-8 w-8 rounded-full object-cover"
                />
              ) : (
                typedRecipe.author.displayName.charAt(0).toUpperCase()
              )}
            </div>
            <span className="font-medium text-foreground">
              {typedRecipe.author.displayName}
            </span>
          </div>
        )}
        <span>•</span>
        <span>Created {formatDate(typedRecipe.createdAt)}</span>
        {typedRecipe.isPublic && (
          <>
            <span>•</span>
            <span className="rounded-full bg-blue-100 dark:bg-blue-900/30 px-2 py-0.5 text-xs font-medium text-blue-700 dark:text-blue-400">
              Public
            </span>
          </>
        )}
      </div>

      {/* Meta Bar */}
      <div className="flex flex-wrap gap-3">
        {typedRecipe.prepTimeMinutes != null && (
          <div className="flex flex-col items-center rounded-lg border border-border bg-card px-5 py-3 shadow-sm">
            <span className="text-lg">⏱</span>
            <span className="text-xs text-muted-foreground">Prep</span>
            <span className="text-sm font-semibold text-foreground">
              {typedRecipe.prepTimeMinutes}m
            </span>
          </div>
        )}
        {typedRecipe.cookTimeMinutes != null && (
          <div className="flex flex-col items-center rounded-lg border border-border bg-card px-5 py-3 shadow-sm">
            <span className="text-lg">🔥</span>
            <span className="text-xs text-muted-foreground">Cook</span>
            <span className="text-sm font-semibold text-foreground">
              {typedRecipe.cookTimeMinutes}m
            </span>
          </div>
        )}
        {totalTime != null && (
          <div className="flex flex-col items-center rounded-lg border border-border bg-card px-5 py-3 shadow-sm">
            <span className="text-lg">⏰</span>
            <span className="text-xs text-muted-foreground">Total</span>
            <span className="text-sm font-semibold text-foreground">
              {totalTime}m
            </span>
          </div>
        )}
        <div className="flex flex-col items-center rounded-lg border border-border bg-card px-5 py-3 shadow-sm">
          <span className="text-lg">🍽</span>
          <span className="text-xs text-muted-foreground">Servings</span>
          <span className="text-sm font-semibold text-foreground">
            {typedRecipe.servings}
          </span>
        </div>
        {typedRecipe.difficulty && (
          <div className="flex flex-col items-center rounded-lg border border-border bg-card px-5 py-3 shadow-sm">
            <span className="text-lg">💪</span>
            <span className="text-xs text-muted-foreground">Difficulty</span>
            <span
              className={cn(
                'mt-0.5 rounded-full px-2 py-0.5 text-xs font-semibold',
                DIFFICULTY_COLORS[typedRecipe.difficulty],
              )}
            >
              {typedRecipe.difficulty}
            </span>
          </div>
        )}
        {typedRecipe.cuisineType && (
          <div className="flex flex-col items-center rounded-lg border border-border bg-card px-5 py-3 shadow-sm">
            <span className="text-lg">🌍</span>
            <span className="text-xs text-muted-foreground">Cuisine</span>
            <span className="text-sm font-semibold text-foreground">
              {typedRecipe.cuisineType}
            </span>
          </div>
        )}
      </div>

      {/* Status / Action Buttons */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={handleToggleFavorite}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
            typedRecipe.isFavorite
              ? 'border-red-300 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400'
              : 'border-border bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground',
          )}
        >
          {typedRecipe.isFavorite ? '❤️' : '♡'}{' '}
          {typedRecipe.isFavorite ? 'Favorited' : 'Favorite'}
        </button>
        <button
          onClick={() => handleSetStatus('to-try')}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
            typedRecipe.status === 'to-try'
              ? 'border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-900/20 dark:text-blue-400'
              : 'border-border bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground',
          )}
        >
          📌 To Try
        </button>
        <button
          onClick={() => handleSetStatus('made-before')}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
            typedRecipe.status === 'made-before'
              ? 'border-green-300 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-900/20 dark:text-green-400'
              : 'border-border bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground',
          )}
        >
          ✅ Made Before
        </button>
        <button
          onClick={() => toast.info('Share feature coming soon!')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          🔗 Share
        </button>
      </div>

      {/* Tags */}
      {typedRecipe.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {typedRecipe.tags.map((tag) => (
            <span
              key={tag.id}
              className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
            >
              {tag.name}
            </span>
          ))}
        </div>
      )}

      {/* Edit / Delete (author only) */}
      {isAuthor && (
        <div className="flex gap-2">
          <Link
            to={`/recipes/${typedRecipe.id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            ✏️ Edit Recipe
          </Link>
          <button
            onClick={handleDelete}
            disabled={deleteRecipe.isPending}
            className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-2 text-sm font-semibold text-destructive transition-colors hover:bg-destructive hover:text-destructive-foreground disabled:opacity-50"
          >
            🗑️ {deleteRecipe.isPending ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      )}

      {/* Main Content: Ingredients + Steps */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Ingredients */}
        <div className="lg:col-span-1">
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">Ingredients</h2>
              {/* Servings adjuster */}
              <div className="flex items-center gap-2">
                <button
                  onClick={decreaseServings}
                  disabled={servingsMultiplier <= 0.5}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-background text-sm font-bold text-foreground transition-colors hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  -
                </button>
                <span className="min-w-[3rem] text-center text-sm font-medium text-foreground">
                  {adjustedServings} srv
                </span>
                <button
                  onClick={increaseServings}
                  disabled={servingsMultiplier >= 10}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-background text-sm font-bold text-foreground transition-colors hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  +
                </button>
              </div>
            </div>

            <ul className="space-y-2">
              {sortedIngredients.map((ingredient, index) => {
                const isChecked = checkedIngredients.has(index);
                const adjustedQuantity =
                  ingredient.quantity != null
                    ? Math.round(ingredient.quantity * servingsMultiplier * 100) / 100
                    : null;

                return (
                  <li key={index}>
                    <label
                      className={cn(
                        'flex cursor-pointer items-start gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-accent/50',
                        isChecked && 'opacity-50',
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleIngredientCheck(index)}
                        className="mt-0.5 h-4 w-4 rounded border-border text-primary focus:ring-ring"
                      />
                      <span
                        className={cn(
                          'text-sm text-foreground',
                          isChecked && 'line-through',
                        )}
                      >
                        {adjustedQuantity != null && (
                          <span className="font-semibold">{adjustedQuantity}</span>
                        )}{' '}
                        {ingredient.unit && (
                          <span className="text-muted-foreground">{ingredient.unit}</span>
                        )}{' '}
                        {ingredient.name}
                        {ingredient.notes && (
                          <span className="text-xs text-muted-foreground italic">
                            {' '}
                            ({ingredient.notes})
                          </span>
                        )}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>

            {sortedIngredients.length === 0 && (
              <p className="text-sm text-muted-foreground italic">No ingredients listed.</p>
            )}
          </div>
        </div>

        {/* Steps */}
        <div className="lg:col-span-2">
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-foreground">Instructions</h2>

            <ol className="space-y-4">
              {sortedSteps.map((step, index) => (
                <li key={index} className="flex gap-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                    {step.stepNumber}
                  </div>
                  <div className="flex-1 pt-1">
                    <p className="text-sm leading-relaxed text-foreground">
                      {step.instruction}
                    </p>
                    {step.timerMinutes != null && step.timerMinutes > 0 && (
                      <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
                        ⏱ {step.timerMinutes} min
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ol>

            {sortedSteps.length === 0 && (
              <p className="text-sm text-muted-foreground italic">No instructions listed.</p>
            )}
          </div>
        </div>
      </div>

      {/* Rating Info */}
      {typedRecipe.averageRating != null && typedRecipe.ratingCount != null && typedRecipe.ratingCount > 0 && (
        <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⭐</span>
            <div>
              <span className="text-lg font-semibold text-foreground">
                {typedRecipe.averageRating.toFixed(1)}
              </span>
              <span className="ml-1 text-sm text-muted-foreground">
                / 5 ({typedRecipe.ratingCount} rating{typedRecipe.ratingCount !== 1 ? 's' : ''})
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
