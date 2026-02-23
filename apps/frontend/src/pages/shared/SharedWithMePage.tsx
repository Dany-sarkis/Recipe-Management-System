import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  useReceivedShares,
  useSentShares,
  useRevokeShare,
} from '@/hooks/useSharing';

interface SharedRecipe {
  id: string;
  permission: 'VIEW' | 'EDIT';
  message: string | null;
  createdAt: string;
  recipe: {
    id: string;
    title: string;
    description: string | null;
    imageUrl: string | null;
  };
  sender?: {
    id: string;
    displayName: string;
    email: string;
  };
  receiver?: {
    id: string;
    displayName: string;
    email: string;
  };
}

type Tab = 'received' | 'sent';

export default function SharedWithMePage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('received');

  const { data: receivedData, isLoading: receivedLoading } =
    useReceivedShares();
  const { data: sentData, isLoading: sentLoading } = useSentShares();
  const revokeShare = useRevokeShare();

  const receivedShares = (receivedData as SharedRecipe[]) || [];
  const sentShares = (sentData as SharedRecipe[]) || [];

  const isLoading = activeTab === 'received' ? receivedLoading : sentLoading;

  const handleRevoke = async (shareId: string) => {
    try {
      await revokeShare.mutateAsync(shareId);
      toast.success('Share access revoked successfully');
    } catch {
      toast.error('Failed to revoke share access');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Shared Recipes
        </h1>
        <p className="text-muted-foreground">
          Manage recipes shared with you and by you.
        </p>
      </div>

      {/* Tab navigation */}
      <div className="border-b border-border">
        <nav className="-mb-px flex gap-6">
          <button
            onClick={() => setActiveTab('received')}
            className={cn(
              'border-b-2 pb-3 text-sm font-medium transition-colors',
              activeTab === 'received'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'
            )}
          >
            Shared With Me
            {receivedShares.length > 0 && (
              <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                {receivedShares.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('sent')}
            className={cn(
              'border-b-2 pb-3 text-sm font-medium transition-colors',
              activeTab === 'sent'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'
            )}
          >
            Shared By Me
            {sentShares.length > 0 && (
              <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                {sentShares.length}
              </span>
            )}
          </button>
        </nav>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-2">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <p className="text-sm text-muted-foreground">
              Loading shared recipes...
            </p>
          </div>
        </div>
      )}

      {/* Received tab */}
      {!isLoading && activeTab === 'received' && (
        <>
          {receivedShares.length === 0 ? (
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
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                <h2 className="mt-4 text-xl font-semibold text-muted-foreground">
                  No shared recipes yet
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  When someone shares a recipe with you, it will appear here.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {receivedShares.map((share) => (
                <div
                  key={share.id}
                  className="group rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
                >
                  <button
                    onClick={() => navigate(`/recipes/${share.recipe.id}`)}
                    className="flex w-full items-center gap-4 p-4 text-left"
                  >
                    {/* Recipe thumbnail */}
                    {share.recipe.imageUrl ? (
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg">
                        <img
                          src={share.recipe.imageUrl}
                          alt={share.recipe.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <svg
                          className="h-6 w-6 text-muted-foreground/40"
                          xmlns="http://www.w3.org/2000/svg"
                          width="24"
                          height="24"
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

                    {/* Info */}
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-card-foreground line-clamp-1">
                        {share.recipe.title}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                        <span>
                          From{' '}
                          <span className="font-medium text-foreground">
                            {share.sender?.displayName || 'Unknown'}
                          </span>
                        </span>
                        <span className="text-border">|</span>
                        <span
                          className={cn(
                            'rounded-full px-2 py-0.5 text-xs font-medium',
                            share.permission === 'EDIT'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                              : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400'
                          )}
                        >
                          {share.permission}
                        </span>
                        <span className="text-border">|</span>
                        <span className="text-xs">
                          {formatDate(share.createdAt)}
                        </span>
                      </div>
                      {share.message && (
                        <p className="mt-1 text-xs italic text-muted-foreground line-clamp-1">
                          &ldquo;{share.message}&rdquo;
                        </p>
                      )}
                    </div>

                    {/* Arrow icon */}
                    <svg
                      className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Sent tab */}
      {!isLoading && activeTab === 'sent' && (
        <>
          {sentShares.length === 0 ? (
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
                  <path d="M22 2 11 13" />
                  <path d="m22 2-7 20-4-9-9-4 20-7z" />
                </svg>
                <h2 className="mt-4 text-xl font-semibold text-muted-foreground">
                  No recipes shared yet
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Share a recipe from any recipe's detail page to collaborate
                  with others.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {sentShares.map((share) => (
                <div
                  key={share.id}
                  className="group rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="flex items-center gap-4 p-4">
                    {/* Recipe thumbnail */}
                    <button
                      onClick={() => navigate(`/recipes/${share.recipe.id}`)}
                      className="shrink-0"
                    >
                      {share.recipe.imageUrl ? (
                        <div className="h-16 w-16 overflow-hidden rounded-lg">
                          <img
                            src={share.recipe.imageUrl}
                            alt={share.recipe.title}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-muted">
                          <svg
                            className="h-6 w-6 text-muted-foreground/40"
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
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
                    </button>

                    {/* Info */}
                    <button
                      onClick={() => navigate(`/recipes/${share.recipe.id}`)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <h3 className="font-semibold text-card-foreground line-clamp-1">
                        {share.recipe.title}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                        <span>
                          To{' '}
                          <span className="font-medium text-foreground">
                            {share.receiver?.displayName || share.receiver?.email || 'Unknown'}
                          </span>
                        </span>
                        <span className="text-border">|</span>
                        <span
                          className={cn(
                            'rounded-full px-2 py-0.5 text-xs font-medium',
                            share.permission === 'EDIT'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                              : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400'
                          )}
                        >
                          {share.permission}
                        </span>
                        <span className="text-border">|</span>
                        <span className="text-xs">
                          {formatDate(share.createdAt)}
                        </span>
                      </div>
                    </button>

                    {/* Revoke button */}
                    <button
                      onClick={() => handleRevoke(share.id)}
                      disabled={revokeShare.isPending}
                      className="shrink-0 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-destructive hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                      title="Revoke access"
                    >
                      {revokeShare.isPending ? (
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      ) : (
                        'Revoke'
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
