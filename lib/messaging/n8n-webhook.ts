import type {
  AgencyMessagingConfig,
  MessagingAdapter,
  OutreachSendInput,
  SendResult,
} from "./types";

/**
 * N8nWebhookAdapter
 *
 * Posts the outbound payload to a configured n8n webhook. The n8n workflow is
 * responsible for actually sending the WhatsApp message (Meta Cloud, Twilio,
 * or any other channel) and may optionally return a `providerMessageId` in
 * its response so we can correlate replies.
 *
 * Inbound replies should be POSTed by n8n to /api/webhooks/n8n/inbound on
 * this app, with the same shared secret in the X-N8N-Secret header.
 */
export class N8nWebhookAdapter implements MessagingAdapter {
  readonly key = "N8N_WEBHOOK" as const;

  constructor(private readonly config: AgencyMessagingConfig) {}

  async send(input: OutreachSendInput): Promise<SendResult> {
    const { n8nOutboundWebhookUrl, n8nWebhookSecret } = this.config;
    if (!n8nOutboundWebhookUrl) {
      return { ok: false, errorMessage: "n8n outbound webhook URL not configured." };
    }

    const payload = {
      event: "outreach.send",
      agencyId: this.config.agencyId,
      whatsappNumber: this.config.whatsappNumber,
      outreach: {
        id: input.outreachId,
        jobId: input.jobId,
        jobTitle: input.jobTitle,
        candidateId: input.candidateId,
        candidateName: input.candidateName,
        candidatePhone: input.candidatePhone,
      },
      templateVariables: input.templateVariables ?? {},
    };

    try {
      const res = await fetch(n8nOutboundWebhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(n8nWebhookSecret ? { "X-N8N-Secret": n8nWebhookSecret } : {}),
        },
        body: JSON.stringify(payload),
      });
      const text = await res.text();
      let json: unknown;
      try {
        json = JSON.parse(text);
      } catch {
        json = { raw: text };
      }

      if (!res.ok) {
        return {
          ok: false,
          errorMessage: `n8n responded ${res.status}`,
          rawResponse: json,
        };
      }
      const providerMessageId =
        typeof json === "object" && json !== null && "providerMessageId" in json
          ? String((json as { providerMessageId: unknown }).providerMessageId ?? "") || undefined
          : undefined;
      return { ok: true, providerMessageId, rawResponse: json };
    } catch (err) {
      return {
        ok: false,
        errorMessage: err instanceof Error ? err.message : "Unknown n8n send error",
      };
    }
  }
}
