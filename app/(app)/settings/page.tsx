import { Topbar } from "@/components/topbar";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui";
import { ProviderSettingsForm } from "./ProviderSettingsForm";
import { getAgency } from "@/lib/db";

export default async function SettingsPage() {
  const agency = await getAgency();
  return (
    <>
      <Topbar title="Settings" />
      <main className="flex-1 space-y-6 p-6">
        <Card>
          <CardHeader>
            <CardTitle>Agency</CardTitle>
          </CardHeader>
          <CardBody className="text-sm text-slate-700">
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Name
                </dt>
                <dd className="mt-0.5 text-slate-900">{agency.name}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Agency ID
                </dt>
                <dd className="mt-0.5 font-mono text-xs text-slate-700">{agency.id}</dd>
              </div>
            </dl>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>WhatsApp messaging provider</CardTitle>
          </CardHeader>
          <CardBody>
            <ProviderSettingsForm
              initial={{
                provider: agency.provider,
                whatsappNumber: agency.whatsappNumber ?? "",
                metaPhoneNumberId: agency.metaPhoneNumberId ?? "",
                metaAccessToken: agency.metaAccessToken ?? "",
                metaBusinessAccountId: agency.metaBusinessAccountId ?? "",
                metaTemplateName: agency.metaTemplateName ?? "",
                n8nOutboundWebhookUrl: agency.n8nOutboundWebhookUrl ?? "",
                n8nWebhookSecret: agency.n8nWebhookSecret ?? "",
              }}
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Inbound webhook</CardTitle>
          </CardHeader>
          <CardBody className="space-y-3 text-sm text-slate-700">
            <p>
              Replies are received at the URL below. Configure this on Meta&apos;s WhatsApp
              dashboard, or in your n8n workflow as the &quot;reply&quot; HTTP Request node target.
            </p>
            <div className="rounded-lg bg-slate-50 px-3 py-2 font-mono text-xs text-slate-700">
              https://your-app.example.com/api/webhooks/{`{provider}`}/{agency.id}
            </div>
            <p className="text-xs text-slate-500">
              <span className="font-medium">{`{provider}`}</span> is one of <code>meta</code>{" "}
              or <code>n8n</code>. The agency ID is appended so we can route replies to the
              right tenant.
            </p>
          </CardBody>
        </Card>
      </main>
    </>
  );
}
