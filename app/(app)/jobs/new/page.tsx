import Link from "next/link";
import { Topbar } from "@/components/topbar";
import { Button, Card, CardBody, Input, Label, Select, Textarea } from "@/components/ui";
import { createJobAction } from "@/app/actions";

export default function NewJobPage() {
  return (
    <>
      <Topbar title="New job" />
      <main className="flex-1 p-6">
        <div className="mx-auto max-w-2xl">
          <Card>
            <CardBody>
              <form action={createJobAction} className="space-y-4">
                <div>
                  <Label htmlFor="title">Job title</Label>
                  <Input id="title" name="title" placeholder="e.g. Senior React Engineer" required />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="client">Client</Label>
                    <Input id="client" name="client" placeholder="Acme FinTech" />
                  </div>
                  <div>
                    <Label htmlFor="location">Location</Label>
                    <Input id="location" name="location" placeholder="London / Remote" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select id="status" name="status" defaultValue="OPEN">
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
                    placeholder="Brief role summary, day rate, requirements…"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Link href="/jobs">
                    <Button type="button" variant="secondary">
                      Cancel
                    </Button>
                  </Link>
                  <Button type="submit">Create job</Button>
                </div>
              </form>
            </CardBody>
          </Card>
        </div>
      </main>
    </>
  );
}
