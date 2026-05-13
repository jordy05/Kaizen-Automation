"use client";

import { useState, useTransition } from "react";
import { Button, Input, Label } from "@/components/ui";
import { cn } from "@/lib/utils";
import { CheckCircle2, FlaskConical, Globe, Webhook } from "lucide-react";
import { saveProviderSettingsAction } from "@/app/actions";

type Provider = "MOCK" | "META_CLOUD" | "N8N_WEBHOOK";

interface InitialValues {
  provider: Provider;
  whatsappNumber: string;
  metaPhoneNumberId: string;
  metaAccessToken: string;
  metaBusinessAccountId: string;
  metaTemplateName: string;
  n8nOutboundWebhookUrl: string;
  n8nWebhookSecret: string;
}

const providers: {
  key: Provider;
  title: string;
  description: string;
  icon: typeof Globe;
  badge: string;
}[] = [
  {
    key: "MOCK",
    title: "Mock (no real send)",
    description:
      "For development and demos — messages are logged but not delivered. Replies can be simulated from the job page.",
    icon: FlaskConical,
    badge: "Dev",
  },
  {
    key: "META_CLOUD",
    title: "Meta Cloud API (direct)",
    description:
      "Send and receive directly via Meta. Cheapest at scale. Requires a verified WhatsApp Business Account and approved templates.",
    icon: Globe,
    badge: "Recommended",
  },
  {
    key: "N8N_WEBHOOK",
    title: "n8n webhook",
    description:
      "Send by POSTing to your own n8n workflow. Use this if you want n8n to handle the WhatsApp delivery, fan-out to other tools, or reuse an existing workflow.",
    icon: Webhook,
    badge: "Flexible",
  },
];

export function ProviderSettingsForm({ initial }: { initial: InitialValues }) {
  const [provider, setProvider] = useState<Provider>(initial.provider);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set("provider", provider);
    startTransition(async () => {
      await saveProviderSettingsAction(fd);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {providers.map((p) => {
          const Icon = p.icon;
          const active = provider === p.key;
          return (
            <button
              key={p.key}
              type="button"
              onClick={() => setProvider(p.key)}
              className={cn(
                "flex h-full flex-col rounded-xl border p-4 text-left transition-colors",
                active
                  ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/20"
                  : "border-slate-200 bg-white hover:border-slate-300",
              )}
            >
              <div className="flex items-center justify-between">
                <div
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-lg",
                    active ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600",
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span
                  className={cn(
                    "rounded-md px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide",
                    active ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600",
                  )}
                >
                  {p.badge}
                </span>
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-900">{p.title}</p>
              <p className="mt-1 text-xs text-slate-600">{p.description}</p>
            </button>
          );
        })}
      </div>

      <div className="space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
        <div>
          <Label htmlFor="waNumber">WhatsApp number (E.164)</Label>
          <Input
            id="waNumber"
            name="whatsappNumber"
            placeholder="+447700900123"
            defaultValue={initial.whatsappNumber}
          />
          <p className="mt-1 text-xs text-slate-500">
            The number outbound messages are sent from. Used by all providers.
          </p>
        </div>

        {provider === "META_CLOUD" && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="metaPhoneId">Phone number ID</Label>
              <Input
                id="metaPhoneId"
                name="metaPhoneNumberId"
                placeholder="123456789012345"
                defaultValue={initial.metaPhoneNumberId}
              />
            </div>
            <div>
              <Label htmlFor="metaWaba">Business account ID</Label>
              <Input
                id="metaWaba"
                name="metaBusinessAccountId"
                placeholder="987654321098765"
                defaultValue={initial.metaBusinessAccountId}
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="metaToken">Access token</Label>
              <Input
                id="metaToken"
                name="metaAccessToken"
                type="password"
                placeholder="EAA…"
                defaultValue={initial.metaAccessToken}
              />
              <p className="mt-1 text-xs text-slate-500">
                Generate a system user token in Meta Business Manager.
              </p>
            </div>
            <div>
              <Label htmlFor="metaTemplate">Approved template name</Label>
              <Input
                id="metaTemplate"
                name="metaTemplateName"
                placeholder="recruitment_outreach_v1"
                defaultValue={initial.metaTemplateName}
              />
            </div>
          </div>
        )}

        {provider === "N8N_WEBHOOK" && (
          <div className="space-y-4">
            <div>
              <Label htmlFor="n8nUrl">Outbound webhook URL</Label>
              <Input
                id="n8nUrl"
                name="n8nOutboundWebhookUrl"
                type="url"
                placeholder="https://n8n.your-domain.com/webhook/recruit-send"
                defaultValue={initial.n8nOutboundWebhookUrl}
              />
              <p className="mt-1 text-xs text-slate-500">
                We&apos;ll POST a JSON payload to this URL each time you send outreach. The
                payload includes job, candidate, and template variables.
              </p>
            </div>
            <div>
              <Label htmlFor="n8nSecret">Shared secret</Label>
              <Input
                id="n8nSecret"
                name="n8nWebhookSecret"
                type="password"
                placeholder="e.g. a long random string"
                defaultValue={initial.n8nWebhookSecret}
              />
              <p className="mt-1 text-xs text-slate-500">
                Sent as <code className="rounded bg-slate-100 px-1 py-0.5">X-N8N-Secret</code>{" "}
                header. Verify it in your n8n workflow before processing.
              </p>
            </div>
            <details className="rounded-lg border border-slate-200 bg-white p-3 text-xs">
              <summary className="cursor-pointer font-medium text-slate-700">
                Example payload
              </summary>
              <pre className="mt-2 overflow-x-auto rounded bg-slate-900 p-3 text-[11px] leading-relaxed text-slate-100">
{`{
  "event": "outreach.send",
  "agencyId": "agency_demo",
  "whatsappNumber": "+447700900123",
  "outreach": {
    "id": "out_abc123",
    "jobId": "job_1",
    "jobTitle": "Senior React Engineer",
    "candidateId": "cand_1",
    "candidateName": "Aisha Khan",
    "candidatePhone": "+447700900111"
  },
  "templateVariables": {}
}`}
              </pre>
            </details>
          </div>
        )}

        {provider === "MOCK" && (
          <p className="rounded-md bg-amber-50 p-3 text-xs text-amber-800 ring-1 ring-amber-200">
            No outbound delivery. Use the &quot;Yes/No&quot; buttons on the job page to simulate
            replies and test the inbound flow end-to-end.
          </p>
        )}
      </div>

      <div className="flex items-center justify-end gap-3">
        {saved && (
          <span className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700">
            <CheckCircle2 className="h-4 w-4" /> Saved
          </span>
        )}
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save provider settings"}
        </Button>
      </div>
    </form>
  );
}
