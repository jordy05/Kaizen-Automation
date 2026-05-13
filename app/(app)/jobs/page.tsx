import Link from "next/link";
import { Topbar } from "@/components/topbar";
import { Badge, Button, Card } from "@/components/ui";
import { listJobs, getOutreachCountByJob } from "@/lib/db";
import { Plus } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const statusColor = {
  OPEN: "emerald",
  PAUSED: "amber",
  FILLED: "violet",
  CLOSED: "slate",
} as const;

export default async function JobsPage() {
  const [jobs, counts] = await Promise.all([listJobs(), getOutreachCountByJob()]);

  const summaryByJob = new Map<string, { sent: number; replied: number; yes: number }>();
  for (const row of counts) {
    const s = summaryByJob.get(row.jobId) ?? { sent: 0, replied: 0, yes: 0 };
    s.sent += row._count;
    if (row.status === "REPLIED") s.replied += row._count;
    if (row.responseValue === "YES") s.yes += row._count;
    summaryByJob.set(row.jobId, s);
  }

  return (
    <>
      <Topbar title="Jobs" />
      <main className="flex-1 space-y-4 p-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            {jobs.length} jobs · {jobs.filter((j) => j.status === "OPEN").length} open
          </p>
          <Link href="/jobs/new">
            <Button>
              <Plus className="h-4 w-4" />
              New job
            </Button>
          </Link>
        </div>

        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-6 py-3">Role</th>
                <th className="px-6 py-3">Client</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Outreach</th>
                <th className="px-6 py-3">Replies</th>
                <th className="px-6 py-3">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {jobs.map((job) => {
                const s = summaryByJob.get(job.id) ?? { sent: 0, replied: 0, yes: 0 };
                return (
                  <tr key={job.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <Link
                        href={`/jobs/${job.id}`}
                        className="font-medium text-slate-900 hover:text-emerald-700"
                      >
                        {job.title}
                      </Link>
                      <p className="text-xs text-slate-500">{job.location}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-700">{job.client}</td>
                    <td className="px-6 py-4">
                      <Badge color={statusColor[job.status]}>{job.status}</Badge>
                    </td>
                    <td className="px-6 py-4 text-slate-700">{s.sent}</td>
                    <td className="px-6 py-4 text-slate-700">
                      {s.replied} <span className="text-xs text-slate-500">({s.yes} yes)</span>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {formatDistanceToNow(job.createdAt, { addSuffix: true })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      </main>
    </>
  );
}
