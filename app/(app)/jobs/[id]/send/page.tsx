import { notFound } from "next/navigation";
import Link from "next/link";
import { Topbar } from "@/components/topbar";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui";
import { getJob, listCandidates, getOutreachesForJob } from "@/lib/db";
import { ArrowLeft } from "lucide-react";
import { SendOutreachForm } from "./SendOutreachForm";

export default async function SendOutreachPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const job = await getJob(id);
  if (!job) notFound();

  const [allCandidates, existing] = await Promise.all([
    listCandidates(),
    getOutreachesForJob(job.id),
  ]);
  const alreadyContactedIds = new Set(existing.map((o) => o.candidateId));

  const eligible = allCandidates.map((c) => ({
    id: c.id,
    name: c.name,
    phone: c.phone,
    tags: c.tags,
    optInAt: c.optInAt?.toISOString() ?? undefined,
    alreadyContacted: alreadyContactedIds.has(c.id),
    eligible: Boolean(c.optInAt) && !alreadyContactedIds.has(c.id),
  }));

  return (
    <>
      <Topbar title={`Send outreach — ${job.title}`} />
      <main className="flex-1 space-y-6 p-6">
        <div>
          <Link
            href={`/jobs/${job.id}`}
            className="inline-flex items-center text-sm text-slate-500 hover:text-slate-700"
          >
            <ArrowLeft className="mr-1 h-3 w-3" />
            Back to job
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Pick candidates</CardTitle>
            </CardHeader>
            <CardBody>
              <SendOutreachForm jobId={job.id} jobTitle={job.title} candidates={eligible} />
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Message preview</CardTitle>
            </CardHeader>
            <CardBody>
              <div className="rounded-2xl bg-emerald-50 p-4 text-sm text-slate-800">
                <p>Hi <span className="font-medium">{`{{candidate_name}}`}</span>,</p>
                <p className="mt-2">
                  We have a new role that might suit you:{" "}
                  <span className="font-medium">{job.title}</span> at {job.client}.
                </p>
                <p className="mt-2">{job.description}</p>
                <p className="mt-3">Are you interested in hearing more?</p>
                <div className="mt-3 flex gap-2">
                  <span className="rounded-md bg-white px-3 py-1.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-600/20">
                    ✅ Yes, interested
                  </span>
                  <span className="rounded-md bg-white px-3 py-1.5 text-xs font-medium text-slate-600 ring-1 ring-slate-300">
                    ❌ No thanks
                  </span>
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500">
                Sent via the messaging provider configured for your agency. Replies are logged
                automatically against this job.
              </p>
            </CardBody>
          </Card>
        </div>
      </main>
    </>
  );
}
