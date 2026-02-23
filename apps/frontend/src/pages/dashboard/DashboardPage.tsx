import { Link } from 'react-router-dom';
import { useAuthStore } from '@/stores/useAuthStore';
import { useRecipes } from '@/hooks/useRecipes';
import { useCollections } from '@/hooks/useCollections';
import { useReceivedShares } from '@/hooks/useSharing';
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

const DIFFICULTY_COLORS: Record<string, string> = {
  EASY: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  MEDIUM: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  HARD: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const PLACEHOLDER_COLORS = [
  'bg-orange-400',
  'bg-blue-400',
  'bg-emerald-400',
  'bg-purple-400',
  'bg-pink-400',
  'bg-teal-400',
  'bg-indigo-400',
  'bg-rose-400',
];

function getPlaceholderColor(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return PLACEHOLDER_COLORS[Math.abs(hash) % PLACEHOLDER_COLORS.length];
}

function StatCard({
  icon,
  label,
  value,
  isLoading,
  color,
}: {
  icon: string;
  label: string;
  value: number;
  isLoading: boolean;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center gap-4">
        <div
          className={cn(
            'flex h-12 w-12 items-center justify-center rounded-lg text-2xl',
            color,
          )}
        >
          {icon}
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          {isLoading ? (
            <div className="mt-1 h-8 w-16 animate-pulse rounded bg-muted" />
          ) : (
            <p className="text-3xl font-bold text-foreground">{value}</p>
          )}
        </div>
      </div>
    </div>
  );
}

function RecipeCard({ recipe }: { recipe: Recipe }) {
  const placeholderColor = getPlaceholderColor(recipe.title);

  return (
    <Link
      to={`/recipes/${recipe.id}`}
      className="group overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5"
    >
      {/* Image / Placeholder */}
      <div className="relative h-40 overflow-hidden">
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
        {recipe.difficulty && (
          <span
            className={cn(
              'absolute right-2 top-2 rounded-full px-2.5 py-0.5 text-xs font-semibold',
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
        <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
          {recipe.prepTimeMinutes != null && (
            <span className="flex items-center gap-1">
              <span className="text-sm">&#9201;</span>
              {recipe.prepTimeMinutes}m prep
            </span>
          )}
          {recipe.cuisineType && (
            <span className="rounded-full bg-secondary px-2 py-0.5 text-secondary-foreground">
              {recipe.cuisineType}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

function RecipeCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="h-40 animate-pulse bg-muted" />
      <div className="p-4 space-y-2">
        <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-4 w-full animate-pulse rounded bg-muted" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const { data: recipesData, isLoading: recipesLoading } = useRecipes({
    limit: 4,
    sort: 'createdAt',
    order: 'desc',
  });
  const { data: collectionsData, isLoading: collectionsLoading } = useCollections();
  const { data: sharesData, isLoading: sharesLoading } = useReceivedShares();

  const totalRecipes = recipesData?.total ?? 0;
  const recipes: Recipe[] = recipesData?.data ?? [];
  const favoriteCount = recipes.filter((r: Recipe) => r.isFavorite).length;
  const sharedCount = Array.isArray(sharesData) ? sharesData.length : 0;
  const collectionsCount = Array.isArray(collectionsData) ? collectionsData.length : 0;

  const isStatsLoading = recipesLoading || collectionsLoading || sharesLoading;

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Welcome back{user?.displayName ? `, ${user.displayName}` : ''}!
        </h1>
        <p className="mt-1 text-muted-foreground">
          Here&apos;s an overview of your recipe collection.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon="📖"
          label="Total Recipes"
          value={totalRecipes}
          isLoading={isStatsLoading}
          color="bg-blue-100 dark:bg-blue-900/30"
        />
        <StatCard
          icon="❤️"
          label="Favorites"
          value={favoriteCount}
          isLoading={isStatsLoading}
          color="bg-red-100 dark:bg-red-900/30"
        />
        <StatCard
          icon="👥"
          label="Shared With Me"
          value={sharedCount}
          isLoading={isStatsLoading}
          color="bg-green-100 dark:bg-green-900/30"
        />
        <StatCard
          icon="📁"
          label="Collections"
          value={collectionsCount}
          isLoading={isStatsLoading}
          color="bg-purple-100 dark:bg-purple-900/30"
        />
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3">
        <Link
          to="/recipes/new"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
        >
          <span className="text-lg">+</span>
          Create Recipe
        </Link>
        <Link
          to="/discover"
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <span className="text-lg">✨</span>
          Discover Recipes
        </Link>
      </div>

      {/* Recent Recipes */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-foreground">Recent Recipes</h2>
          <Link
            to="/recipes"
            className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
          >
            View all &rarr;
          </Link>
        </div>

        {recipesLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <RecipeCardSkeleton key={i} />
            ))}
          </div>
        ) : recipes.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border p-12">
            <span className="text-4xl mb-3">🍳</span>
            <h3 className="text-lg font-semibold text-muted-foreground">No recipes yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Start building your collection by creating your first recipe.
            </p>
            <Link
              to="/recipes/new"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Create your first recipe
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recipes.map((recipe: Recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
