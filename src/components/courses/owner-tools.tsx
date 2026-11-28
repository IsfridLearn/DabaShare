"use client";

import { Check, Ellipsis } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { decideEnrollment, deleteCourse } from "@/lib/courses/actions";
import type { OwnerEnrollment } from "@/lib/courses/queries";
import { setCompleted, type CompletionState } from "@/lib/courses/space-actions";
import { initialFormState } from "@/lib/forms";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonClasses } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form-message";
import { Menu } from "@/components/ui/menu";
import { Badge, RowList } from "@/components/ui/primitives";

// The tutor's Students tab: waiting requests first, then enrolled students.
// A student's state ("Finished") reads as a status; actions are buttons, and
// removing someone sits in the "More" menu behind a confirmation.
export function EnrollmentRequests({ enrollments }: { enrollments: OwnerEnrollment[] }) {
  const pending = enrollments.filter((e) => e.status === "requested");
  const accepted = enrollments.filter((e) => e.status === "accepted");

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="requests-title" className="flex flex-col gap-2">
        <h2 id="requests-title" className="text-small font-semibold text-fg">
          Requests <span className="font-normal text-fg-subtle">{pending.length ? `${pending.length} waiting` : "(0)"}</span>
        </h2>
        {pending.length ? (
          <RowList>
            {pending.map((e) => (
              <li key={e.id} className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-start">
                <Person enrollment={e} />
                <div className="flex gap-2 sm:ml-auto">
                  <form action={decideEnrollment.bind(null, e.id, "accepted")}>
                    <Button type="submit" size="sm">
                      Accept
                    </Button>
                  </form>
                  <form action={decideEnrollment.bind(null, e.id, "declined")}>
                    <Button type="submit" size="sm" variant="secondary">
                      Decline
                    </Button>
                  </form>
                </div>
              </li>
            ))}
          </RowList>
        ) : (
          <p className="rounded-card border border-dashed border-line-strong px-4 py-5 text-small text-fg-subtle">No requests waiting.</p>
        )}
      </section>

      <section aria-labelledby="students-title" className="flex flex-col gap-2">
        <div>
          <h2 id="students-title" className="text-small font-semibold text-fg">
            Students <span className="font-normal text-fg-subtle">({accepted.length})</span>
          </h2>
          <p className="mt-0.5 text-small text-fg-muted">Mark students as finished when they complete the course. Finished students can review it.</p>
        </div>
        {accepted.length ? (
          <RowList>
            {accepted.map((e) => (
              <StudentRow key={e.id} enrollment={e} />
            ))}
          </RowList>
        ) : (
          <p className="rounded-card border border-dashed border-line-strong px-4 py-5 text-small text-fg-subtle">No students yet.</p>
        )}
      </section>
    </div>
  );
}

function StudentRow({ enrollment }: { enrollment: OwnerEnrollment }) {
  const [state, action] = useActionState<CompletionState, FormData>(setCompleted, {});
  const finished = Boolean(enrollment.completed_at);
  const name = enrollment.student?.display_name ?? "this student";
  const item = "flex w-full rounded-[4px] px-2.5 py-2 text-left text-small text-fg hover:bg-subtle";

  return (
    <li className="flex flex-col gap-2 px-4 py-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Person enrollment={enrollment} />
        <div className="ml-auto flex items-center gap-1.5">
          {finished ? (
            <Badge tone="success" className="h-7 px-2">
              <Check className="size-3.5" aria-hidden="true" />
              Finished
            </Badge>
          ) : (
            <form action={action}>
              <input type="hidden" name="enrollmentId" value={enrollment.id} />
              <input type="hidden" name="done" value="1" />
              <FinishButton name={name} />
            </form>
          )}
          <Menu
            summaryClassName="flex size-8 items-center justify-center rounded-control border border-line text-fg-muted transition-colors duration-150 hover:bg-subtle hover:text-fg"
            panelClassName="absolute right-0 z-30 mt-1 w-64 max-w-[calc(100vw-2rem)] rounded-card border border-line bg-surface p-1 shadow-overlay"
            summary={
              <>
                <Ellipsis className="size-4" aria-hidden="true" />
                <span className="sr-only">More options for {name}</span>
              </>
            }
          >
            {finished && (
              <form action={action}>
                <input type="hidden" name="enrollmentId" value={enrollment.id} />
                <input type="hidden" name="done" value="0" />
                <button type="submit" className={item}>
                  Mark as not finished
                </button>
              </form>
            )}
            {enrollment.student?.username && (
              <Link href={`/u/${enrollment.student.username}`} className={item}>
                View profile
              </Link>
            )}
            <details>
              <summary className={`${item} cursor-pointer list-none text-danger-ink [&::-webkit-details-marker]:hidden`}>
                Remove from course…
              </summary>
              <div className="m-1 rounded-control border border-danger/25 bg-danger-soft p-3 text-small text-fg">
                <p>{name} loses access to the lessons and updates of this course.</p>
                <form action={decideEnrollment.bind(null, enrollment.id, "declined")} className="mt-2">
                  <button type="submit" className={buttonClasses({ variant: "danger", size: "sm", fullWidth: true })}>
                    Yes, remove
                  </button>
                </form>
              </div>
            </details>
          </Menu>
        </div>
      </div>
      {state.error && (
        <p role="alert" className="text-small text-danger-ink sm:text-right">
          {state.error}
        </p>
      )}
    </li>
  );
}

function FinishButton({ name }: { name: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" variant="secondary" loading={pending} aria-label={`Mark ${name} as finished`}>
      Mark as finished
    </Button>
  );
}

function Person({ enrollment }: { enrollment: OwnerEnrollment }) {
  const student = enrollment.student;
  if (!student) return <span className="text-small text-fg-subtle">Student unavailable</span>;
  return (
    <div className="flex min-w-0 items-start gap-3">
      <Avatar name={student.display_name} path={student.avatar_path} size={32} />
      <div className="min-w-0">
        <Link href={`/u/${student.username}`} className="font-medium text-fg hover:underline">
          {student.display_name}
        </Link>
        {student.university && <span className="ml-2 text-small text-fg-subtle">{student.university.short_name}</span>}
        {enrollment.note && (
          <p className="mt-1 border-l-2 border-line-strong pl-2.5 text-small whitespace-pre-line text-fg-muted">{enrollment.note}</p>
        )}
      </div>
    </div>
  );
}

export function DeleteCourseForm({ courseId }: { courseId: string }) {
  const [state, action, pending] = useActionState(deleteCourse.bind(null, courseId), initialFormState);
  return (
    <form action={action} className="flex flex-col gap-3">
      <FormMessage state={state} />
      <label className="flex items-start gap-2.5 text-small text-fg-muted">
        <input type="checkbox" name="confirm" className="mt-0.5 size-4 accent-danger" />
        I understand this permanently deletes the course and its enrollments. Enrolled students are notified.
      </label>
      <div>
        <Button type="submit" variant="danger" size="sm" loading={pending}>
          {pending ? "Deleting…" : "Delete course"}
        </Button>
      </div>
    </form>
  );
}
