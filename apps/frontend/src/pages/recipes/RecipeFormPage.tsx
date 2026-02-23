import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useRecipe, useCreateRecipe, useUpdateRecipe } from '@/hooks/useRecipes';
import { useTags } from '@/hooks/useTags';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface Tag {
  id: string;
  name: string;
  type: string;
}

interface IngredientRow {
  name: string;
  quantity: string;
  unit: string;
  notes: string;
}

interface StepRow {
  instruction: string;
}

interface FormErrors {
  title?: string;
  ingredients?: string;
  steps?: string;
}

const CUISINE_TYPES = [
  'Italian', 'Mexican', 'Chinese', 'Japanese', 'Indian', 'Thai', 'French',
  'Mediterranean', 'American', 'Korean', 'Vietnamese', 'Greek',
  'Middle Eastern', 'Spanish', 'Brazilian', 'Ethiopian', 'Caribbean',
  'British', 'German', 'Other',
];

const DIFFICULTIES = [
  { value: 'EASY', label: 'Easy' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HARD', label: 'Hard' },
];

const emptyIngredient = (): IngredientRow => ({
  name: '',
  quantity: '',
  unit: '',
  notes: '',
});

const emptyStep = (): StepRow => ({
  instruction: '',
});

export default function RecipeFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const { data: existingRecipe, isLoading: recipeLoading } = useRecipe(id ?? '');
  const { data: tagsData } = useTags();
  const createRecipe = useCreateRecipe();
  const updateRecipe = useUpdateRecipe();

  const availableTags: Tag[] = Array.isArray(tagsData) ? tagsData : [];

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [servings, setServings] = useState<number>(4);
  const [prepTime, setPrepTime] = useState<string>('');
  const [cookTime, setCookTime] = useState<string>('');
  const [difficulty, setDifficulty] = useState<string>('EASY');
  const [cuisineType, setCuisineType] = useState<string>('');
  const [isPublic, setIsPublic] = useState(false);
  const [ingredients, setIngredients] = useState<IngredientRow[]>([emptyIngredient()]);
  const [steps, setSteps] = useState<StepRow[]>([emptyStep()]);
  const [selectedTagIds, setSelectedTagIds] = useState<Set<string>>(new Set());
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Pre-fill form in edit mode
  useEffect(() => {
    if (isEditing && existingRecipe) {
      const recipe = existingRecipe as any;
      setTitle(recipe.title ?? '');
      setDescription(recipe.description ?? '');
      setServings(recipe.servings ?? 4);
      setPrepTime(recipe.prepTimeMinutes != null ? String(recipe.prepTimeMinutes) : '');
      setCookTime(recipe.cookTimeMinutes != null ? String(recipe.cookTimeMinutes) : '');
      setDifficulty(recipe.difficulty ?? 'EASY');
      setCuisineType(recipe.cuisineType ?? '');
      setIsPublic(recipe.isPublic ?? false);

      if (recipe.ingredients && recipe.ingredients.length > 0) {
        const sorted = [...recipe.ingredients].sort(
          (a: any, b: any) => (a.order ?? 0) - (b.order ?? 0),
        );
        setIngredients(
          sorted.map((ing: any) => ({
            name: ing.name ?? '',
            quantity: ing.quantity != null ? String(ing.quantity) : '',
            unit: ing.unit ?? '',
            notes: ing.notes ?? '',
          })),
        );
      }

      if (recipe.steps && recipe.steps.length > 0) {
        const sorted = [...recipe.steps].sort(
          (a: any, b: any) => a.stepNumber - b.stepNumber,
        );
        setSteps(sorted.map((s: any) => ({ instruction: s.instruction ?? '' })));
      }

      if (recipe.tags && recipe.tags.length > 0) {
        setSelectedTagIds(new Set(recipe.tags.map((t: any) => t.id)));
      }
    }
  }, [isEditing, existingRecipe]);

  // Ingredient helpers
  const addIngredient = () => setIngredients((prev) => [...prev, emptyIngredient()]);

  const removeIngredient = (index: number) => {
    setIngredients((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, i) => i !== index);
    });
  };

  const updateIngredient = (index: number, field: keyof IngredientRow, value: string) => {
    setIngredients((prev) =>
      prev.map((ing, i) => (i === index ? { ...ing, [field]: value } : ing)),
    );
  };

  // Step helpers
  const addStep = () => setSteps((prev) => [...prev, emptyStep()]);

  const removeStep = (index: number) => {
    setSteps((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, i) => i !== index);
    });
  };

  const updateStep = (index: number, value: string) => {
    setSteps((prev) =>
      prev.map((step, i) => (i === index ? { instruction: value } : step)),
    );
  };

  // Tag toggle
  const toggleTag = (tagId: string) => {
    setSelectedTagIds((prev) => {
      const next = new Set(prev);
      if (next.has(tagId)) {
        next.delete(tagId);
      } else {
        next.add(tagId);
      }
      return next;
    });
  };

  // Validation
  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!title.trim()) {
      newErrors.title = 'Title is required';
    }

    const validIngredients = ingredients.filter((ing) => ing.name.trim());
    if (validIngredients.length === 0) {
      newErrors.ingredients = 'At least one ingredient is required';
    }

    const validSteps = steps.filter((step) => step.instruction.trim());
    if (validSteps.length === 0) {
      newErrors.steps = 'At least one step is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    setIsSubmitting(true);

    const validIngredients = ingredients
      .filter((ing) => ing.name.trim())
      .map((ing, index) => ({
        name: ing.name.trim(),
        quantity: ing.quantity ? parseFloat(ing.quantity) : null,
        unit: ing.unit.trim() || null,
        notes: ing.notes.trim() || null,
        group: null,
        order: index + 1,
      }));

    const validSteps = steps
      .filter((step) => step.instruction.trim())
      .map((step, index) => ({
        stepNumber: index + 1,
        instruction: step.instruction.trim(),
        imageUrl: null,
        timerMinutes: null,
      }));

    const data = {
      title: title.trim(),
      description: description.trim() || null,
      servings,
      prepTimeMinutes: prepTime ? parseInt(prepTime, 10) : null,
      cookTimeMinutes: cookTime ? parseInt(cookTime, 10) : null,
      difficulty: difficulty as 'EASY' | 'MEDIUM' | 'HARD',
      cuisineType: cuisineType || null,
      isPublic,
      ingredients: validIngredients,
      steps: validSteps,
      tagIds: Array.from(selectedTagIds),
    };

    try {
      if (isEditing && id) {
        await updateRecipe.mutateAsync({ id, data });
        toast.success('Recipe updated successfully!');
        navigate(`/recipes/${id}`);
      } else {
        const result = await createRecipe.mutateAsync(data);
        toast.success('Recipe created successfully!');
        navigate(`/recipes/${result.id}`);
      }
    } catch (err: any) {
      const message =
        err?.response?.data?.message || err?.message || 'Something went wrong';
      toast.error(isEditing ? 'Failed to update recipe' : 'Failed to create recipe', {
        description: message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isEditing && recipeLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-12 w-full animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {isEditing ? 'Edit Recipe' : 'New Recipe'}
          </h1>
          <p className="mt-1 text-muted-foreground">
            {isEditing
              ? 'Update your recipe details below.'
              : 'Fill in the details to create a new recipe.'}
          </p>
        </div>

        {/* Basic Info */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm space-y-5">
          <h2 className="text-lg font-semibold text-foreground">Basic Information</h2>

          {/* Title */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-foreground mb-1.5">
              Title <span className="text-destructive">*</span>
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder="e.g., Classic Margherita Pizza"
              className={cn(
                'w-full rounded-lg border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring',
                errors.title ? 'border-destructive' : 'border-input',
              )}
            />
            {errors.title && (
              <p className="mt-1 text-xs text-destructive">{errors.title}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-foreground mb-1.5">
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A brief description of your recipe..."
              rows={3}
              className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />
          </div>

          {/* Servings, Prep Time, Cook Time */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="servings" className="block text-sm font-medium text-foreground mb-1.5">
                Servings
              </label>
              <input
                id="servings"
                type="number"
                min={1}
                max={100}
                value={servings}
                onChange={(e) => setServings(parseInt(e.target.value, 10) || 1)}
                className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label htmlFor="prepTime" className="block text-sm font-medium text-foreground mb-1.5">
                Prep Time (min)
              </label>
              <input
                id="prepTime"
                type="number"
                min={0}
                value={prepTime}
                onChange={(e) => setPrepTime(e.target.value)}
                placeholder="e.g., 15"
                className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label htmlFor="cookTime" className="block text-sm font-medium text-foreground mb-1.5">
                Cook Time (min)
              </label>
              <input
                id="cookTime"
                type="number"
                min={0}
                value={cookTime}
                onChange={(e) => setCookTime(e.target.value)}
                placeholder="e.g., 30"
                className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          {/* Difficulty & Cuisine */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="difficulty" className="block text-sm font-medium text-foreground mb-1.5">
                Difficulty
              </label>
              <select
                id="difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="cuisine" className="block text-sm font-medium text-foreground mb-1.5">
                Cuisine Type
              </label>
              <select
                id="cuisine"
                value={cuisineType}
                onChange={(e) => setCuisineType(e.target.value)}
                className="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">Select cuisine...</option>
                {CUISINE_TYPES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Public toggle */}
          <div className="flex items-center gap-3">
            <label className="relative inline-flex cursor-pointer items-center">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="peer sr-only"
              />
              <div className="h-6 w-11 rounded-full bg-muted peer-checked:bg-primary after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:after:translate-x-full peer-focus:ring-2 peer-focus:ring-ring" />
            </label>
            <span className="text-sm font-medium text-foreground">
              Make this recipe public
            </span>
            <span className="text-xs text-muted-foreground">
              (visible to all users on the Discover page)
            </span>
          </div>
        </div>

        {/* Ingredients */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">
              Ingredients <span className="text-destructive">*</span>
            </h2>
            <button
              type="button"
              onClick={addIngredient}
              className="inline-flex items-center gap-1 rounded-lg bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground transition-colors hover:bg-secondary/80"
            >
              + Add Ingredient
            </button>
          </div>

          {errors.ingredients && (
            <p className="text-xs text-destructive">{errors.ingredients}</p>
          )}

          <div className="space-y-3">
            {ingredients.map((ing, index) => (
              <div
                key={index}
                className="flex flex-col gap-2 rounded-lg border border-border bg-background p-3 sm:flex-row sm:items-start"
              >
                <div className="flex items-center gap-1 text-xs font-medium text-muted-foreground sm:mt-2.5 sm:w-6 shrink-0">
                  {index + 1}.
                </div>
                <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-4">
                  <input
                    type="text"
                    value={ing.name}
                    onChange={(e) => updateIngredient(index, 'name', e.target.value)}
                    placeholder="Ingredient name *"
                    className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring sm:col-span-2"
                  />
                  <input
                    type="text"
                    value={ing.quantity}
                    onChange={(e) => updateIngredient(index, 'quantity', e.target.value)}
                    placeholder="Qty"
                    className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <input
                    type="text"
                    value={ing.unit}
                    onChange={(e) => updateIngredient(index, 'unit', e.target.value)}
                    placeholder="Unit"
                    className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <input
                  type="text"
                  value={ing.notes}
                  onChange={(e) => updateIngredient(index, 'notes', e.target.value)}
                  placeholder="Notes (optional)"
                  className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring sm:w-40"
                />
                <button
                  type="button"
                  onClick={() => removeIngredient(index)}
                  disabled={ingredients.length <= 1}
                  className="self-center rounded-lg p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Remove ingredient"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Steps */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">
              Instructions <span className="text-destructive">*</span>
            </h2>
            <button
              type="button"
              onClick={addStep}
              className="inline-flex items-center gap-1 rounded-lg bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground transition-colors hover:bg-secondary/80"
            >
              + Add Step
            </button>
          </div>

          {errors.steps && (
            <p className="text-xs text-destructive">{errors.steps}</p>
          )}

          <div className="space-y-3">
            {steps.map((step, index) => (
              <div
                key={index}
                className="flex gap-3 rounded-lg border border-border bg-background p-3"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground mt-1">
                  {index + 1}
                </div>
                <textarea
                  value={step.instruction}
                  onChange={(e) => updateStep(index, e.target.value)}
                  placeholder={`Describe step ${index + 1}...`}
                  rows={2}
                  className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                />
                <button
                  type="button"
                  onClick={() => removeStep(index)}
                  disabled={steps.length <= 1}
                  className="self-start rounded-lg p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-30 disabled:cursor-not-allowed"
                  title="Remove step"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Tags */}
        {availableTags.length > 0 && (
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-semibold text-foreground">Tags</h2>
            <p className="text-sm text-muted-foreground">
              Select tags to categorize your recipe.
            </p>
            <div className="flex flex-wrap gap-2">
              {availableTags.map((tag) => {
                const isSelected = selectedTagIds.has(tag.id);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggleTag(tag.id)}
                    className={cn(
                      'rounded-full border px-3 py-1.5 text-sm font-medium transition-colors',
                      isSelected
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                    )}
                  >
                    {isSelected ? '✓ ' : ''}
                    {tag.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Form Actions */}
        <div className="flex items-center gap-3 pt-2 pb-8">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                {isEditing ? 'Saving...' : 'Creating...'}
              </>
            ) : (
              <>{isEditing ? 'Save Changes' : 'Create Recipe'}</>
            )}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-lg border border-border bg-card px-6 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
