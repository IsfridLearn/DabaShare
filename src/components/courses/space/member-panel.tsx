import { CalendarDays, Check, ExternalLink, MapPin } from "lucide-react";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import { Button } from "@/components/ui/button";
import { cancelEnrollment } from "@/lib/courses/actions";
import type { Lesson } from "@/lib/courses/space-queries";
import { isWebLink } from "@/lib/courses/space-validation";
import { clockRange, sessionDay } from "@/lib/sessions/validation";

// The side panel for an enrolled student. Once you've joined, the price no
// longer matters and the next lesson does, so it leads. On phones it's one
// slim block above the tabs; "Leave" lives at the end of the Overview there.
export function MemberPanel({
  enrollmentId,
  next,
  scheduleHref,
  paymentNote,
}: {
  enrollmentId: string;
  next: Lesson | undefined;
  scheduleHref: string;
  paymentNote: string | null;
}) {
  const day = next ? sessionDay(next.starts_at) : null;
  return (
    <section aria-labelledby="member-panel-title" className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4 lg:gap-4 lg:p-5">
      <h2 id="member-panel-title" className="flex items-center gap-1.5 text-label">
        <span className="inline-flex items-center gap-1 text-success-ink lg:hidden">
          <Check className="size-3.5" aria-hidden="true" />
          Enrolled ·
        </span>
        <span className="text-fg-subtle">Next lesson</span>
      </h2>

      {next && day ? (
        <div className="flex items-center gap-3 lg:flex-col lg:items-stretch">
          <div className="min-w-0 flex-1">
            <Link href={scheduleHref} className="block font-medium break-words text-fg hover:underline lg:font-display lg:text-[1.375rem] lg:leading-tight">
              {next.title}
            </Link>
            <p className="mt-0.5 text-small text-fg-muted">
              {day.weekday}, {day.month} {day.day} · {clockRange(next.starts_at, next.ends_at)}
            </p>
            {next.location && !isWebLink(next.location) && (
              <p className="mt-1 flex items-start gap-1.5 text-small text-fg-muted">
                <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                <span className="min-w-0 break-words">{next.location}</span>
              </p>
            )}
          </div>
          {next.location && isWebLink(next.location) && (
            <a
              href={next.location}
              target="_blank"
              rel="noopener noreferrer"
              className={`${buttonClasses({ size: "sm" })} shrink-0 lg:h-10 lg:w-full`}
            >
              <ExternalLink className="size-4" aria-hidden="true" />
              <span className="lg:hidden">Join</span>
              <span className="hidden lg:inline">Join lesson</span>
            </a>
          )}
        </div>
      ) : (
        <p className="flex items-start gap-2 text-small text-fg-muted">
          <CalendarDays className="mt-0.5 size-4 shrink-0 text-fg-subtle" aria-hidden="true" />
          No lessons scheduled yet. Your tutor adds them to the Schedule tab, and you get a notification.
        </p>
      )}

      {paymentNote && <p className="text-small text-fg-muted">{paymentNote}</p>}

      <div className="hidden flex-col items-start gap-1 border-t border-line pt-3 lg:flex">
        <span className="inline-flex items-center gap-1.5 text-small font-medium text-success-ink">
          <Check className="size-4" aria-hidden="true" />
          You&apos;re enrolled
        </span>
        <LeaveCourse enrollmentId={enrollmentId} className="-ml-3" />
      </div>
    </section>
  );
}

export function LeaveCourse({
  enrollmentId,
  variant = "ghost",
  className,
}: {
  enrollmentId: string;
  variant?: "ghost" | "secondary";
  className?: string;
}) {
  return (
    <form action={cancelEnrollment.bind(null, enrollmentId)}>
      <Button type="submit" variant={variant} size="sm" className={className}>
        Leave this course
      </Button>
    </form>
  );
}
