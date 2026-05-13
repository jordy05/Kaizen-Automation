"use client";

import { useTransition } from "react";
import { Badge } from "@/components/ui";
import { simulateReplyAction } from "@/app/actions";
import type { OutreachStatus, ReplyValue } from "@prisma/client";
import { Check, X } from "lucide-react";

function StatusPill({
  status,
  reply,
}: {
  status: OutreachStatus;
  reply: ReplyValue;
}) {
  if (status === "REPLIED") {
    if (reply === "YES") return <Badge color="emerald">Yes</Badge>;
    if (reply === "NO") return <Badge color="red">No</Badge>;
    return <Badge color="amber">Replied</Badge>;
  }
  if (status === "DELIVERED") return <Badge color="sky">Delivered</Badge>;
  if (status === "READ") return <Badge color="sky">Read</Badge>;
  if (status === "SENT") return <Badge color="slate">Sent</Badge>;
  if (status === "FAILED") return <Badge color="red">Failed</Badge>;
  if (status === "OPTED_OUT") return <Badge color="slate">Opted out</Badge>;
  return <Badge color="slate">Queued</Badge>;
}

export function OutreachRow({
  id,
  candidateName,
  candidatePhone,
  status,
  reply,
  responseText,
  sentAt,
  repliedAt,
}: {
  id: string;
  candidateName: string;
  candidatePhone: string;
  status: OutreachStatus;
  reply: ReplyValue;
  responseText: string | null;
  sentAt: string | null;
  repliedAt: string | null;
}) {
  const [pending, startTransition] = useTransition();

  const onSimulate = (value: "YES" | "NO") => {
    startTransition(async () => {
      await simulateReplyAction(id, value);
    });
  };

  const canSimulate = status !== "REPLIED" && status !== "FAILED" && status !== "OPTED_OUT";

  return (
    <tr>
      <td className="px-6 py-3 font-medium text-slate-900">{candidateName}</td>
      <td className="px-6 py-3 text-slate-600">{candidatePhone}</td>
      <td className="px-6 py-3">
        <StatusPill status={status} reply={reply} />
      </td>
      <td className="px-6 py-3 text-slate-600">
        {responseText ?? <span className="text-slate-400">—</span>}
      </td>
      <td className="px-6 py-3 text-xs text-slate-500">
        {repliedAt ? repliedAt : sentAt ? `sent ${sentAt}` : ""}
      </td>
      <td className="px-6 py-3 text-right">
        {canSimulate ? (
          <div className="inline-flex gap-1">
            <button
              type="button"
              disabled={pending}
              onClick={() => onSimulate("YES")}
              className="inline-flex h-7 items-center gap-1 rounded-md bg-emerald-50 px-2 text-xs font-medium text-emerald-700 ring-1 ring-emerald-600/20 hover:bg-emerald-100 disabled:opacity-50"
              title="Simulate a YES reply"
            >
              <Check className="h-3 w-3" /> Yes
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => onSimulate("NO")}
              className="inline-flex h-7 items-center gap-1 rounded-md bg-red-50 px-2 text-xs font-medium text-red-700 ring-1 ring-red-600/20 hover:bg-red-100 disabled:opacity-50"
              title="Simulate a NO reply"
            >
              <X className="h-3 w-3" /> No
            </button>
          </div>
        ) : (
          <span className="text-xs text-slate-400">—</span>
        )}
      </td>
    </tr>
  );
}
