"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui";
import { deleteJobAction } from "@/app/actions";
import { Trash2, AlertTriangle, X } from "lucide-react";

export function DeleteJobButton({
  jobId,
  jobTitle,
  outreachCount,
}: {
  jobId: string;
  jobTitle: string;
  outreachCount: number;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const onConfirm = () => {
    startTransition(async () => {
      await deleteJobAction(jobId);
    });
  };

  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)} type="button">
        <Trash2 className="h-4 w-4" />
        Delete
      </Button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => !pending && setOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-200 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-red-50">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900">Delete this job?</h2>
                  <p className="mt-0.5 text-sm text-slate-500">This cannot be undone.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !pending && setOpen(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 p-4 text-sm text-slate-700">
              <p>
                <span className="font-medium text-slate-900">{jobTitle}</span> will be
                permanently removed.
              </p>
              {outreachCount > 0 && (
                <div className="rounded-md bg-amber-50 p-3 text-amber-900 ring-1 ring-amber-200">
                  This job has{" "}
                  <span className="font-semibold">
                    {outreachCount} outreach {outreachCount === 1 ? "record" : "records"}
                  </span>{" "}
                  attached. Those will also be deleted, including any replies.
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-200 p-4">
              <Button
                type="button"
                variant="secondary"
                disabled={pending}
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="button" variant="danger" disabled={pending} onClick={onConfirm}>
                <Trash2 className="h-4 w-4" />
                {pending ? "Deleting…" : "Delete job"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
