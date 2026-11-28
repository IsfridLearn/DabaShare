"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/primitives";
import { Toast } from "@/components/ui/toast";
import { deleteReview } from "@/lib/courses/space-actions";
import type { Review } from "@/lib/courses/space-queries";
import { formatWhen } from "@/lib/feed/validation";
import { ReviewForm } from "./review-form";
import { Stars } from "./stars";

type Mode = "view" | "edit" | "delete";

// The signed-in student's own review, above everyone else's: read first,
// then edit. Without a review yet (but allowed to write one) it's a short
// prompt that opens the form. It stays mounted while the review is posted,
// so the confirmation toast survives the refresh.
export function MyReview({ courseId, review, canEdit }: { courseId: string; review: Review | null; canEdit: boolean }) {
  const [mode, setMode] = useState<Mode>("view");
  const [toast, setToast] = useState<string | null>(null);
  const saved = (message: string) => {
    setMode("view");
    setToast(message);
  };
  const form = (
    <ReviewForm
      courseId={courseId}
      existing={review ? { rating: review.rating, body: review.body } : null}
      onSaved={saved}
      onCancel={() => setMode("view")}
    />
  );

  return (
    <>
      {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
      {review ? (
        <article id="my-review" aria-label="Your review" className="flex gap-3 border-t border-line py-5">
          <Avatar name={review.author?.display_name ?? "You"} path={review.author?.avatar_path ?? null} size={32} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-semibold text-fg">You</span>
              <Badge tone="brand">Your review</Badge>
              <Stars rating={review.rating} />
              <time dateTime={review.updated_at} className="text-caption text-fg-subtle" suppressHydrationWarning>
                {formatWhen(review.updated_at)}
              </time>
            </div>
            {mode === "edit" ? (
              <div className="mt-3">{form}</div>
            ) : (
              <>
                {review.body && <p className="mt-1.5 max-w-[66ch] break-words whitespace-pre-line text-fg">{review.body}</p>}
                {mode === "delete" ? (
                  <div role="group" aria-label="Delete your review" className="mt-3 flex flex-col gap-3 rounded-control border border-danger/25 bg-danger-soft p-3 text-small text-fg sm:flex-row sm:items-center">
                    <p className="min-w-0 flex-1">Delete your review? Your rating is removed from the course.</p>
                    <div className="flex gap-2">
                      <form action={deleteReview.bind(null, review.id)}>
                        <Button type="submit" variant="danger" size="sm">
                          Yes, delete
                        </Button>
                      </form>
                      <Button type="button" variant="ghost" size="sm" onClick={() => setMode("view")}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-1 -ml-2 flex gap-1">
                    {canEdit && (
                      <button type="button" onClick={() => setMode("edit")} className={action("text-brand-ink")}>
                        Edit review
                      </button>
                    )}
                    <button type="button" onClick={() => setMode("delete")} className={action("text-danger-ink")}>
                      Delete
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </article>
      ) : mode === "edit" ? (
        <section aria-label="Write a review" className="mb-6">
          {form}
        </section>
      ) : (
        <section
          aria-labelledby="write-review-title"
          className="mb-6 flex flex-col gap-3 rounded-card border border-line bg-surface p-4 sm:flex-row sm:items-center sm:gap-6 sm:p-5"
        >
          <div className="min-w-0 flex-1">
            <h2 id="write-review-title" className="text-heading">
              You finished this course
            </h2>
            <p className="mt-0.5 text-small text-fg-muted">Tell other students what it was like. Your rating shows on the course.</p>
          </div>
          <Button type="button" onClick={() => setMode("edit")} className="self-start sm:self-auto">
            Write a review
          </Button>
        </section>
      )}
    </>
  );
}

const action = (tone: string) =>
  `inline-flex min-h-9 items-center rounded-control px-2 text-small font-medium ${tone} transition-colors duration-150 hover:bg-subtle`;
