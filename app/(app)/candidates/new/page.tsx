import Link from "next/link";
import { Topbar } from "@/components/topbar";
import { Button, Card, CardBody, Input, Label } from "@/components/ui";
import { createCandidateAction } from "@/app/actions";

export default function NewCandidatePage() {
  return (
    <>
      <Topbar title="New candidate" />
      <main className="flex-1 p-6">
        <div className="mx-auto max-w-2xl">
          <Card>
            <CardBody>
              <form action={createCandidateAction} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" name="name" placeholder="Jane Doe" required />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" name="email" type="email" placeholder="jane@example.com" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="phone">WhatsApp number (E.164)</Label>
                  <Input id="phone" name="phone" placeholder="+447700900000" required />
                  <p className="mt-1 text-xs text-slate-500">
                    Must include country code, no spaces. Example: +447700900123
                  </p>
                </div>
                <div>
                  <Label htmlFor="tags">Tags (comma separated)</Label>
                  <Input id="tags" name="tags" placeholder="React, Senior, Remote" />
                </div>
                <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">
                  <input
                    id="optin"
                    name="optin"
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 rounded border-amber-300 text-emerald-600 focus:ring-emerald-500"
                    defaultChecked
                  />
                  <label htmlFor="optin" className="text-amber-900">
                    I confirm this candidate has opted in to receive WhatsApp messages from us.
                    WhatsApp requires explicit opt-in before any outreach.
                  </label>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Link href="/candidates">
                    <Button type="button" variant="secondary">
                      Cancel
                    </Button>
                  </Link>
                  <Button type="submit">Add candidate</Button>
                </div>
              </form>
            </CardBody>
          </Card>
        </div>
      </main>
    </>
  );
}
