import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  useCollection,
  useRemoveRecipeFromCollection,
} from '@/hooks/useCollections';

interface Recipe {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' | null;
  prepTimeMinutes: number | null;
  cookTimeMinutes: number | null;
  cuisineType: string | null;
}

interface CollectionDetail {
  id: string;
  name: string;
  description: string | null;
  isPublic: boolean;
  recipes: Recipe[];
}

function DifficultyBadge({ difficulty }: { difficulty: string | null }) {
  if (!difficulty) return null;

  const colorMap: Record<string, string> = {
    EASY: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    MEDIUM:
      'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    HARD: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  };

  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${colorMap[difficulty] || ''}`}
    >
      {difficulty.charAt(0) + difficulty.slice(1).toLowerCase()}
    </span>
  );
}

export default function CollectionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading } = useCollection(id || '');
  const removeRecipe = useRemoveRecipeFromCollection();

  const collection = data as CollectionDetail | undefined;

  const handleRemoveRecipe = async (recipeId: string) => {
    if (!id) return;

    try {
      await removeRecipe.mutateAsync({ collectionId: id, recipeId });
      toast.success('Recipe removed from collection');
    } catch {
      toast.error('Failed to remove recipe from collection');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">
            Loading collection...
          </p>
        </div>
      </div>
    );
  }

  if (!collection) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center rounded-xl border border-dashed border-border p-12">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-muted-foreground">
              Collection not found
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              The collection you are looking for does not exist or has been
              deleted.
            </p>
            <button
              onClick={() => navigate('/collections')}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
            >
              Back to Collections
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back button and header */}
      <div>
        <button
          onClick={() => navigate('/collections')}
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m12 19-7-7 7-7" />
            <path d="M19 12H5" />
          </svg>
          Back to Collections
        </button>

        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              {collection.name}
            </h1>
            {collection.description && (
              <p className="mt-1 text-muted-foreground">
                {collection.description}
              </p>
            )}
            <div className="mt-2 flex items-center gap-3">
              <span className="text-sm text-muted-foreground">
                {collection.recipes?.length ?? 0}{' '}
                {(collection.recipes?.length ?? 0) === 1
                  ? 'recipe'
                  : 'recipes'}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  collection.isPublic
                    ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                    : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400'
                }`}
              >
                {collection.isPublic ? 'Public' : 'Private'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Empty state */}
      {(!collection.recipes || collection.recipes.length === 0) && (
        <div className="flex items-center justify-center rounded-xl border border-dashed border-border p-12">
          <div className="text-center">
            <svg
              className="mx-auto h-12 w-12 text-muted-foreground/50"
              xmlns="http://www.w3.org/2000/svg"
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
            </svg>
            <h2 className="mt-4 text-xl font-semibold text-muted-foreground">
              No recipes in this collection
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Add recipes to this collection from any recipe's detail page.
            </p>
            <button
              onClick={() => navigate('/recipes')}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
            >
              Browse Recipes
            </button>
          </div>
        </div>
      )}

      {/* Recipes grid */}
      {collection.recipes && collection.recipes.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {collection.recipes.map((recipe) => (
            <div
              key={recipe.id}
              className="group relative overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
            >
              {/* Recipe image */}
              {recipe.imageUrl ? (
                <div className="aspect-video w-full overflow-hidden">
                  <img
                    src={recipe.imageUrl}
                    alt={recipe.title}
                    className="h-full w-full object-cover transition-transform group-hover:scale-105"
                  />
                </div>
              ) : (
                <div className="flex aspect-video w-full items-center justify-center bg-muted">
                  <svg
                    className="h-10 w-10 text-muted-foreground/40"
                    xmlns="http://www.w3.org/2000/svg"
                    width="40"
                    height="40"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                  </svg>
                </div>
              )}

              {/* Card body - clickable */}
              <button
                onClick={() => navigate(`/recipes/${recipe.id}`)}
                className="w-full p-4 text-left"
              >
                <h3 className="font-semibold text-card-foreground line-clamp-1">
                  {recipe.title}
                </h3>
                {recipe.description && (
                  <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                    {recipe.description}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <DifficultyBadge difficulty={recipe.difficulty} />
                  {recipe.cuisineType && (
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                      {recipe.cuisineType}
                    </span>
                  )}
                  {(recipe.prepTimeMinutes || recipe.cookTimeMinutes) && (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      {(recipe.prepTimeMinutes || 0) +
                        (recipe.cookTimeMinutes || 0)}{' '}
                      min
                    </span>
                  )}
                </div>
              </button>

              {/* Remove button */}
              <div className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveRecipe(recipe.id);
                  }}
                  disabled={removeRecipe.isPending}
                  className="rounded-md bg-black/50 p-1.5 text-white backdrop-blur-sm transition-colors hover:bg-destructive"
                  title="Remove from collection"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
