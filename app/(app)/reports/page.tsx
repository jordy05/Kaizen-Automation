import { Topbar } from "@/components/topbar";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui";
import { listJobs, getOutreachCountByJob } from "@/lib/db";
import { ReportsCharts } from "./ReportsCharts";

export default async function ReportsPage() {
  const [jobs, counts] = await Promise.all([listJobs(), getOutreachCountByJob()]);

  type JobSummary = { sent: number; yes: number; no: number; replied: number };
  const summary = new Map<string, JobSummary>();
  for (const row of counts) {
    const s = summary.get(row.jobId) ?? { sent: 0, yes: 0, no: 0, replied: 0 };
    s.sent += row._count;
    if (row.status === "REPLIED") s.replied += row._count;
    if (row.responseValue === "YES") s.yes += row._count;
    if (row.responseValue === "NO") s.no += row._count;
    summary.set(row.jobId, s);
  }

  const perJob = jobs.map((job) => {
    const s = summary.get(job.id) ?? { sent: 0, yes: 0, no: 0, replied: 0 };
    return {
      job: job.title,
      sent: s.sent,
      yes: s.yes,
      no: s.no,
      noReply: s.sent - s.replied,
    };
  });

  const totals = perJob.reduce(
    (acc, r) => ({
      yes: acc.yes + r.yes,
      no: acc.no + r.no,
      other: acc.other + (r.sent - r.yes - r.no - r.noReply),
      noReply: acc.noReply + r.noReply,
    }),
    { yes: 0, no: 0, other: 0, noReply: 0 },
  );

  return (
    <>
      <Topbar title="Reports" />
      <main className="flex-1 space-y-6 p-6">
        <ReportsCharts perJob={perJob} totals={totals} />

        <Card>
          <CardHeader>
            <CardTitle>Per-job breakdown</CardTitle>
          </CardHeader>
          <CardBody className="p-0">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-6 py-3">Job</th>
                  <th className="px-6 py-3">Sent</th>
                  <th className="px-6 py-3">Yes</th>
                  <th className="px-6 py-3">No</th>
                  <th className="px-6 py-3">No reply</th>
                  <th className="px-6 py-3">Yes rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {perJob.map((row) => {
                  const yesRate = row.sent === 0 ? 0 : Math.round((row.yes / row.sent) * 100);
                  return (
                    <tr key={row.job}>
                      <td className="px-6 py-3 font-medium text-slate-900">{row.job}</td>
                      <td className="px-6 py-3">{row.sent}</td>
                      <td className="px-6 py-3 text-emerald-700">{row.yes}</td>
                      <td className="px-6 py-3 text-red-700">{row.no}</td>
                      <td className="px-6 py-3 text-slate-500">{row.noReply}</td>
                      <td className="px-6 py-3 font-medium">{yesRate}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardBody>
        </Card>
      </main>
    </>
  );
}
