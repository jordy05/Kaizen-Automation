import Link from "next/link";
import { Topbar } from "@/components/topbar";
import { Badge, Button, Card } from "@/components/ui";
import { listCandidates } from "@/lib/db";
import { formatPhone } from "@/lib/utils";
import { Plus, CheckCircle2, AlertCircle } from "lucide-react";

export default async function CandidatesPage() {
  const candidates = await listCandidates();
  return (
    <>
      <Topbar title="Candidates" />
      <main className="flex-1 space-y-4 p-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            {candidates.length} candidates ·{" "}
            {candidates.filter((c) => c.optInAt).length} opted in
          </p>
          <Link href="/candidates/new">
            <Button>
              <Plus className="h-4 w-4" />
              New candidate
            </Button>
          </Link>
        </div>

        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Phone</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">Tags</th>
                <th className="px-6 py-3">Opt-in</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {candidates.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-6 py-3 font-medium text-slate-900">{c.name}</td>
                  <td className="px-6 py-3 font-mono text-xs text-slate-700">
                    {formatPhone(c.phone)}
                  </td>
                  <td className="px-6 py-3 text-slate-600">{c.email ?? "—"}</td>
                  <td className="px-6 py-3">
                    <div className="flex flex-wrap gap-1">
                      {c.tags.map((t) => (
                        <Badge key={t} color="slate">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    {c.optInAt ? (
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" />
                        Opted in
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-amber-700">
                        <AlertCircle className="h-3 w-3" />
                        No opt-in
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </main>
    </>
  );
}
