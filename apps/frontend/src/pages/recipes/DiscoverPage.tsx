import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRecipeFeed } from '@/hooks/useRecipes';
import { useToggleFavorite } from '@/hooks/useTags';
import { cn } from '@/lib/utils';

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
  ingredients: { name: string; quantity?: number | null; unit?: string | null }[];
  steps: { stepNumber: number; instruction: string }[];
  tags: { id: string; name: string; type: string }[];
  averageRating?: number | null;
  ratingCount?: number | null;
  isFavorite?: boolean;
  createdAt: string;
  updatedAt: string;
}

const CUISINE_TYPES = [
  'Italian', 'Mexican', 'Chinese', 'Japanese', 'Indian', 'Thai', 'French',
  'Mediterranean', 'American', 'Korean', 'Vietnamese', 'Greek',
  'Middle Eastern', 'Spanish', 'Brazilian', 'Ethiopian', 'Caribbean',
  'British', 'German', 'Other',
];

const DIFFICULTIES = ['EASY', 'MEDIUM', 'HARD'] as const;

const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Newest' },
  { value: 'title', label: 'Title' },
  { value: 'prepTimeMinutes', label: 'Prep Time' },
] as const;

const DIFFICULTY_COLORS: Record<string, string> = {
  EASY: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  MEDIUM: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  HARD: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const DIFFICULTY_CHIP_COLORS: Record<string, { active: string; inactive: string }> = {
  EASY: {
    active: 'bg-green-500 text-white border-green-500',
    inactive: 'bg-transparent text-green-700 border-green-300 hover:bg-green-50 dark:text-green-400 dark:border-green-700 dark:hover:bg-green-900/20',
  },
  MEDIUM: {
    active: 'bg-yellow-500 text-white border-yellow-500',
    inactive: 'bg-transparent text-yellow-700 border-yellow-300 hover:bg-yellow-50 dark:text-yellow-400 dark:border-yellow-700 dark:hover:bg-yellow-900/20',
  },
  HARD: {
    active: 'bg-red-500 text-white border-red-500',
    inactive: 'bg-transparent text-red-700 border-red-300 hover:bg-red-50 dark:text-red-400 dark:border-red-700 dark:hover:bg-red-900/20',
  },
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

function RecipeCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="h-44 animate-pulse bg-muted" />
      <div className="p-4 space-y-2">
        <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-4 w-full animate-pulse rounded bg-muted" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}

function DiscoverRecipeCard({
  recipe,
  onToggleFavorite,
}: {
  recipe: Recipe;
  onToggleFavorite: (id: string) => void;
}) {
  const navigate = useNavigate();
  const placeholderColor = getPlaceholderColor(recipe.title);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onToggleFavorite(recipe.id);
  };

  return (
    <div
      onClick={() => navigate(`/recipes/${recipe.id}`)}
      className="group cursor-pointer overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5"
    >
      {/* Image / Placeholder */}
      <div className="relative h-44 overflow-hidden">
        {recipe.imageUrl ? (
          <img
            src={recipe.imageUrl}
            alt={recipe.title}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div
            className={cn(
              'flex h-full w-full items-center justify-center',
              placeholderColor,
            )}
          >
            <span className="text-5xl font-bold text-white/80">
              {recipe.title.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
        {/* Favorite button */}
        <button
          onClick={handleFavoriteClick}
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/80 dark:bg-black/50 backdrop-blur-sm text-lg transition-transform hover:scale-110 shadow-sm"
          title={recipe.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          {recipe.isFavorite ? (
            <span className="text-red-500">❤️</span>
          ) : (
            <span className="text-gray-600 dark:text-gray-300">♡</span>
          )}
        </button>
        {/* Difficulty badge */}
        {recipe.difficulty && (
          <span
            className={cn(
              'absolute left-2 top-2 rounded-full px-2.5 py-0.5 text-xs font-semibold',
              DIFFICULTY_COLORS[recipe.difficulty],
            )}
          >
            {recipe.difficulty}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="truncate text-base font-semibold text-foreground group-hover:text-primary transition-colors">
          {recipe.title}
        </h3>
        {recipe.description && (
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
            {recipe.description}
          </p>
        )}

        {/* Author */}
        {recipe.author && (
          <div className="mt-2 flex items-center gap-2">
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
              {recipe.author.avatarUrl ? (
                <img
                  src={recipe.author.avatarUrl}
                  alt={recipe.author.displayName}
                  className="h-5 w-5 rounded-full object-cover"
                />
              ) : (
                recipe.author.displayName.charAt(0).toUpperCase()
              )}
            </div>
            <span className="text-xs text-muted-foreground">
              {recipe.author.displayName}
            </span>
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {recipe.prepTimeMinutes != null && (
            <span className="flex items-center gap-1 text-muted-foreground">
              ⏱ {recipe.prepTimeMinutes}m
            </span>
          )}
          {recipe.cuisineType && (
            <span className="rounded-full bg-secondary px-2 py-0.5 text-secondary-foreground">
              {recipe.cuisineType}
            </span>
          )}
          {recipe.averageRating != null && recipe.ratingCount != null && recipe.ratingCount > 0 && (
            <span className="flex items-center gap-1 text-muted-foreground">
              ⭐ {recipe.averageRating.toFixed(1)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DiscoverPage() {
  const [search, setSearch] = useState('');
  const [cuisineFilter, setCuisineFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('');
  const [sortBy, setSortBy] = useState<'createdAt' | 'title' | 'prepTimeMinutes'>('createdAt');
  const [page, setPage] = useState(1);
  const limit = 12;

  const query = useMemo(
    () => ({
      page,
      limit,
      sort: sortBy,
      order: 'desc' as const,
      ...(search ? { search } : {}),
      ...(cuisineFilter ? { cuisineType: cuisineFilter } : {}),
      ...(difficultyFilter ? { difficulty: difficultyFilter as 'EASY' | 'MEDIUM' | 'HARD' } : {}),
    }),
    [page, sortBy, search, cuisineFilter, difficultyFilter],
  );

  const { data, isLoading } = useRecipeFeed(query);
  const toggleFavorite = useToggleFavorite();

  const recipes: Recipe[] = data?.data ?? [];
  const totalPages = data?.totalPages ?? 1;

  const handleToggleFavorite = (id: string) => {
    toggleFavorite.mutate(id);
  };

  const handleDifficultyClick = (diff: string) => {
    setDifficultyFilter((prev) => (prev === diff ? '' : diff));
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Discover Recipes</h1>
        <p className="text-muted-foreground">
          Explore recipes shared by the community. Find your next favorite dish!
        </p>
      </div>

      {/* Filter Bar */}
      <div className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row">
          {/* Search */}
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
              🔍
            </span>
            <input
              type="text"
              placeholder="Search public recipes..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* Cuisine dropdown */}
          <select
            value={cuisineFilter}
            onChange={(e) => {
              setCuisineFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">All Cuisines</option>
            {CUISINE_TYPES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Sort dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                Sort: {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Difficulty chips */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">Difficulty:</span>
          {DIFFICULTIES.map((diff) => (
            <button
              key={diff}
              onClick={() => handleDifficultyClick(diff)}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
                difficultyFilter === diff
                  ? DIFFICULTY_CHIP_COLORS[diff].active
                  : DIFFICULTY_CHIP_COLORS[diff].inactive,
              )}
            >
              {diff}
            </button>
          ))}
          {(search || cuisineFilter || difficultyFilter) && (
            <button
              onClick={() => {
                setSearch('');
                setCuisineFilter('');
                setDifficultyFilter('');
                setPage(1);
              }}
              className="ml-2 text-xs text-muted-foreground hover:text-foreground transition-colors underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Recipe Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <RecipeCardSkeleton key={i} />
          ))}
        </div>
      ) : recipes.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border p-16">
          <span className="text-5xl mb-4">🌍</span>
          <h3 className="text-lg font-semibold text-foreground">No recipes found</h3>
          <p className="mt-1 text-sm text-muted-foreground text-center max-w-md">
            {search || cuisineFilter || difficultyFilter
              ? 'No public recipes match your current filters. Try adjusting your search criteria.'
              : 'No public recipes have been shared yet. Be the first to share a recipe with the community!'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {recipes.map((recipe) => (
            <DiscoverRecipeCard
              key={recipe.id}
              recipe={recipe}
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ← Previous
          </button>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => {
                if (totalPages <= 7) return true;
                if (p === 1 || p === totalPages) return true;
                if (Math.abs(p - page) <= 1) return true;
                return false;
              })
              .map((p, idx, arr) => {
                const showEllipsis = idx > 0 && p - arr[idx - 1] > 1;
                return (
                  <span key={p} className="flex items-center gap-1">
                    {showEllipsis && (
                      <span className="px-1 text-muted-foreground">...</span>
                    )}
                    <button
                      onClick={() => setPage(p)}
                      className={cn(
                        'h-9 w-9 rounded-lg text-sm font-medium transition-colors',
                        p === page
                          ? 'bg-primary text-primary-foreground'
                          : 'border border-border bg-card text-foreground hover:bg-accent',
                      )}
                    >
                      {p}
                    </button>
                  </span>
                );
              })}
          </div>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
