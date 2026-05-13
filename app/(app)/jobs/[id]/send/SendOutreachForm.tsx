"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { Badge, Button } from "@/components/ui";
import { formatPhone } from "@/lib/utils";
import { Send, AlertCircle, CheckCircle2, MessageSquareWarning } from "lucide-react";
import { sendOutreachAction } from "@/app/actions";

interface CandidateRow {
  id: string;
  name: string;
  phone: string;
  tags: string[];
  optInAt?: string;
  alreadyContacted: boolean;
  eligible: boolean;
}

export function SendOutreachForm({
  jobId,
  jobTitle,
  candidates,
}: {
  jobId: string;
  jobTitle: string;
  candidates: CandidateRow[];
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState("");
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<null | { sent: number }>(null);

  const filtered = useMemo(() => {
    const f = filter.toLowerCase();
    return candidates.filter(
      (c) =>
        !f ||
        c.name.toLowerCase().includes(f) ||
        c.tags.some((t) => t.toLowerCase().includes(f)),
    );
  }, [candidates, filter]);

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAllEligible = () => {
    setSelected(new Set(filtered.filter((c) => c.eligible).map((c) => c.id)));
  };

  const clear = () => setSelected(new Set());

  const onSend = (e: React.FormEvent) => {
    e.preventDefault();
    const ids = Array.from(selected);
    startTransition(async () => {
      const res = await sendOutreachAction(jobId, ids);
      setResult(res);
    });
  };

  if (result) {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
        <p className="mt-3 text-base font-medium text-emerald-900">
          Sent {result.sent} {result.sent === 1 ? "message" : "messages"}
        </p>
        <p className="mt-1 text-sm text-emerald-700">
          Replies will appear on the job page as candidates respond.
        </p>
        <div className="mt-4 flex justify-center gap-2">
          <Link href={`/jobs/${jobId}`}>
            <Button>Back to {jobTitle}</Button>
          </Link>
          <button
            type="button"
            className="text-sm font-medium text-emerald-700 hover:text-emerald-800"
            onClick={() => {
              setResult(null);
              setSelected(new Set());
            }}
          >
            Send to more
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSend} className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <input
          type="search"
          placeholder="Filter by name or tag…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="h-9 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        />
        <button
          type="button"
          onClick={selectAllEligible}
          className="text-sm font-medium text-emerald-700 hover:text-emerald-800"
        >
          Select all eligible
        </button>
        <button
          type="button"
          onClick={clear}
          className="text-sm font-medium text-slate-500 hover:text-slate-700"
        >
          Clear
        </button>
      </div>

      <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
        {filtered.map((c) => {
          const checked = selected.has(c.id);
          return (
            <li
              key={c.id}
              className={`flex items-center gap-3 px-4 py-3 ${
                !c.eligible ? "bg-slate-50" : ""
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggle(c.id)}
                disabled={!c.eligible}
                className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 disabled:cursor-not-allowed"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900">{c.name}</p>
                <p className="truncate text-xs text-slate-500">
                  {formatPhone(c.phone)}
                  {c.tags.length > 0 && ` · ${c.tags.join(", ")}`}
                </p>
              </div>
              {!c.optInAt && (
                <Badge color="amber">
                  <AlertCircle className="h-3 w-3" />
                  No opt-in
                </Badge>
              )}
              {c.alreadyContacted && (
                <Badge color="slate">
                  <MessageSquareWarning className="h-3 w-3" />
                  Already contacted
                </Badge>
              )}
            </li>
          );
        })}
        {filtered.length === 0 && (
          <li className="px-4 py-8 text-center text-sm text-slate-500">No candidates match.</li>
        )}
      </ul>

      <div className="flex items-center justify-between border-t border-slate-100 pt-4">
        <p className="text-sm text-slate-600">
          <span className="font-medium text-slate-900">{selected.size}</span> selected
        </p>
        <Button type="submit" disabled={selected.size === 0 || pending}>
          <Send className="h-4 w-4" />
          {pending
            ? "Sending…"
            : `Send WhatsApp to ${selected.size} candidate${selected.size === 1 ? "" : "s"}`}
        </Button>
      </div>
    </form>
  );
}
