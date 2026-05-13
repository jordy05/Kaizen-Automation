import Link from "next/link";
import { notFound } from "next/navigation";
import { Topbar } from "@/components/topbar";
import { Button, Card, CardBody, Input, Label, Select, Textarea } from "@/components/ui";
import { getJob } from "@/lib/db";
import { updateJobAction } from "@/app/actions";
import { ArrowLeft } from "lucide-react";

export default async function EditJobPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const job = await getJob(id);
  if (!job) notFound();

  const action = updateJobAction.bind(null, job.id);

  return (
    <>
      <Topbar title={`Edit — ${job.title}`} />
      <main className="flex-1 p-6">
        <div className="mx-auto max-w-2xl space-y-4">
          <Link
            href={`/jobs/${job.id}`}
            className="inline-flex items-center text-sm text-slate-500 hover:text-slate-700"
          >
            <ArrowLeft className="mr-1 h-3 w-3" />
            Back to job
          </Link>

          <Card>
            <CardBody>
              <form action={action} className="space-y-4">
                <div>
                  <Label htmlFor="title">Job title</Label>
                  <Input
                    id="title"
                    name="title"
                    placeholder="e.g. Senior React Engineer"
                    defaultValue={job.title}
                    required
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="client">Client</Label>
                    <Input
                      id="client"
                      name="client"
                      defaultValue={job.client ?? ""}
                    />
                  </div>
                  <div>
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      name="location"
                      defaultValue={job.location ?? ""}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select id="status" name="status" defaultValue={job.status}>
                    <option value="OPEN">Open</option>
                    <option value="PAUSED">Paused</option>
                    <option value="FILLED">Filled</option>
                    <option value="CLOSED">Closed</option>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    name="description"
                    defaultValue={job.description ?? ""}
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Link href={`/jobs/${job.id}`}>
                    <Button type="button" variant="secondary">
                      Cancel
                    </Button>
                  </Link>
                  <Button type="submit">Save changes</Button>
                </div>
              </form>
            </CardBody>
          </Card>
        </div>
      </main>
    </>
  );
}
