import Link from "next/link";
import { notFound } from "next/navigation";
import { Topbar } from "@/components/topbar";
import { Badge, Button, Card, CardBody, CardHeader, CardTitle } from "@/components/ui";
import { getJob, getOutreachesForJob } from "@/lib/db";
import { formatDistanceToNow } from "date-fns";
import { Send, Edit3, ArrowLeft } from "lucide-react";
import { formatPhone } from "@/lib/utils";
import { OutreachRow } from "./OutreachRow";
import { DeleteJobButton } from "./DeleteJobButton";
import type { OutreachStatus, ReplyValue } from "@prisma/client";

const statusColor = {
  OPEN: "emerald",
  PAUSED: "amber",
  FILLED: "violet",
  CLOSED: "slate",
} as const;

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const job = await getJob(id);
  if (!job) notFound();

  const outreaches = await getOutreachesForJob(job.id);
  const replied = outreaches.filter((o) => o.status === "REPLIED").length;
  const yes = outreaches.filter((o) => o.responseValue === "YES").length;
  const responseRate =
    outreaches.length === 0 ? 0 : Math.round((replied / outreaches.length) * 100);

  return (
    <>
      <Topbar title={job.title} />
      <main className="flex-1 space-y-6 p-6">
        <div>
          <Link
            href="/jobs"
            className="inline-flex items-center text-sm text-slate-500 hover:text-slate-700"
          >
            <ArrowLeft className="mr-1 h-3 w-3" />
            Back to jobs
          </Link>
        </div>

        <div className="flex items-start justify-between gap-6">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                {job.title}
              </h2>
              <Badge color={statusColor[job.status]}>{job.status}</Badge>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              {job.client} · {job.location}
            </p>
          </div>
          <div className="flex gap-2">
            <DeleteJobButton
              jobId={job.id}
              jobTitle={job.title}
              outreachCount={outreaches.length}
            />
            <Link href={`/jobs/${job.id}/edit`}>
              <Button variant="secondary">
                <Edit3 className="h-4 w-4" />
                Edit
              </Button>
            </Link>
            <Link href={`/jobs/${job.id}/send`}>
              <Button>
                <Send className="h-4 w-4" />
                Send outreach
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <Card>
            <CardBody>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Outreach sent
              </p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">{outreaches.length}</p>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Replied
              </p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">{replied}</p>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Yes responses
              </p>
              <p className="mt-1 text-2xl font-semibold text-emerald-700">{yes}</p>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Response rate
              </p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">{responseRate}%</p>
            </CardBody>
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Outreach</CardTitle>
            </CardHeader>
            <CardBody className="p-0">
              {outreaches.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <p className="text-sm text-slate-500">No outreach sent yet for this job.</p>
                  <Link href={`/jobs/${job.id}/send`} className="mt-4 inline-block">
                    <Button size="sm">
                      <Send className="h-4 w-4" />
                      Send outreach
                    </Button>
                  </Link>
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Candidate</th>
                      <th className="px-6 py-3">Phone</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3">Reply</th>
                      <th className="px-6 py-3">When</th>
                      <th className="px-6 py-3 text-right">Simulate reply</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {outreaches.map((o) => (
                      <OutreachRow
                        key={o.id}
                        id={o.id}
                        candidateName={o.candidate.name}
                        candidatePhone={formatPhone(o.candidate.phone)}
                        status={o.status as OutreachStatus}
                        reply={o.responseValue as ReplyValue}
                        responseText={o.responseText}
                        sentAt={o.sentAt ? formatDistanceToNow(o.sentAt, { addSuffix: true }) : null}
                        repliedAt={
                          o.repliedAt ? formatDistanceToNow(o.repliedAt, { addSuffix: true }) : null
                        }
                      />
                    ))}
                  </tbody>
                </table>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardBody className="space-y-3 text-sm">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Client
                </p>
                <p className="text-slate-900">{job.client}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Location
                </p>
                <p className="text-slate-900">{job.location}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Description
                </p>
                <p className="whitespace-pre-line text-slate-700">{job.description}</p>
              </div>
            </CardBody>
          </Card>
        </div>
      </main>
    </>
  );
}
