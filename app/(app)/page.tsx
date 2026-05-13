import Link from "next/link";
import { Topbar } from "@/components/topbar";
import { Badge, Button, Card, CardBody, CardHeader, CardTitle } from "@/components/ui";
import { getDashboardStats, listJobs, getRecentReplies } from "@/lib/db";
import {
  Briefcase,
  Send,
  CheckCircle2,
  TrendingUp,
  ArrowRight,
  CircleDot,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default async function DashboardPage() {
  const [stats, recentReplies, jobs] = await Promise.all([
    getDashboardStats(),
    getRecentReplies(5),
    listJobs(),
  ]);

  const tiles = [
    {
      label: "Open jobs",
      value: stats.openJobs,
      sub: `${stats.totalJobs} total`,
      icon: Briefcase,
      color: "text-sky-600",
      bg: "bg-sky-50",
    },
    {
      label: "Outreach sent",
      value: stats.totalOutreach,
      sub: `${stats.replied} replies`,
      icon: Send,
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
    {
      label: "Response rate",
      value: `${stats.responseRate}%`,
      sub: `${stats.replied} of ${stats.totalOutreach}`,
      icon: TrendingUp,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Yes responses",
      value: stats.yes,
      sub: `${stats.yesRate}% of replies`,
      icon: CheckCircle2,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
  ];

  return (
    <>
      <Topbar title="Dashboard" />
      <main className="flex-1 space-y-6 p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <Card key={tile.label}>
                <CardBody className="flex items-center gap-4">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${tile.bg}`}>
                    <Icon className={`h-6 w-6 ${tile.color}`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">{tile.label}</p>
                    <p className="text-2xl font-semibold text-slate-900">{tile.value}</p>
                    <p className="text-xs text-slate-500">{tile.sub}</p>
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Recent replies</CardTitle>
              <Link href="/jobs" className="text-sm font-medium text-emerald-700 hover:text-emerald-800">
                View all jobs <ArrowRight className="ml-1 inline h-3 w-3" />
              </Link>
            </CardHeader>
            <CardBody className="p-0">
              {recentReplies.length === 0 ? (
                <p className="px-6 py-8 text-center text-sm text-slate-500">
                  No replies yet. Send some outreach from a job page.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {recentReplies.map((o) => (
                    <li key={o.id} className="flex items-center gap-4 px-6 py-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-sm font-medium text-slate-700">
                        {o.candidate.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .slice(0, 2)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {o.candidate.name}{" "}
                          <span className="font-normal text-slate-500">replied to</span>{" "}
                          {o.job.title}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {o.responseText ?? "—"}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {o.responseValue === "YES" && <Badge color="emerald">Yes</Badge>}
                        {o.responseValue === "NO" && <Badge color="red">No</Badge>}
                        {o.responseValue === "OTHER" && <Badge color="amber">Other</Badge>}
                        <span className="text-xs text-slate-400">
                          {o.repliedAt
                            ? formatDistanceToNow(o.repliedAt, { addSuffix: true })
                            : ""}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Open jobs</CardTitle>
            </CardHeader>
            <CardBody className="p-0">
              <ul className="divide-y divide-slate-100">
                {jobs
                  .filter((j) => j.status === "OPEN")
                  .map((job) => (
                    <li key={job.id}>
                      <Link
                        href={`/jobs/${job.id}`}
                        className="flex items-start gap-3 px-6 py-4 hover:bg-slate-50"
                      >
                        <CircleDot className="mt-1 h-4 w-4 flex-shrink-0 text-emerald-500" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-900">
                            {job.title}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {job.client} · {job.location}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
              </ul>
              <div className="border-t border-slate-100 p-4">
                <Link href="/jobs/new">
                  <Button variant="secondary" size="sm" className="w-full">
                    + New job
                  </Button>
                </Link>
              </div>
            </CardBody>
          </Card>
        </div>
      </main>
    </>
  );
}
