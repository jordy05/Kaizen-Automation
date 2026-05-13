import type {
  AgencyMessagingConfig,
  MessagingAdapter,
  OutreachSendInput,
  SendResult,
} from "./types";

const META_API_VERSION = "v22.0";

export class MetaCloudAdapter implements MessagingAdapter {
  readonly key = "META_CLOUD" as const;

  constructor(private readonly config: AgencyMessagingConfig) {}

  async send(input: OutreachSendInput): Promise<SendResult> {
    const { metaPhoneNumberId, metaAccessToken, metaTemplateName } = this.config;
    if (!metaPhoneNumberId || !metaAccessToken || !metaTemplateName) {
      return {
        ok: false,
        errorMessage:
          "Meta Cloud config incomplete: phone number id, access token, and template name are required.",
      };
    }

    const url = `https://graph.facebook.com/${META_API_VERSION}/${metaPhoneNumberId}/messages`;
    const body = {
      messaging_product: "whatsapp",
      to: input.candidatePhone.replace(/^\+/, ""),
      type: "template",
      template: {
        name: metaTemplateName,
        language: { code: "en_GB" },
        components: [
          {
            type: "body",
            parameters: [
              { type: "text", text: input.candidateName },
              { type: "text", text: input.jobTitle },
            ],
          },
        ],
      },
    };

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${metaAccessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
      const json = (await res.json()) as {
        messages?: Array<{ id: string }>;
        error?: { message: string };
      };

      if (!res.ok || json.error) {
        return {
          ok: false,
          errorMessage: json.error?.message ?? `HTTP ${res.status}`,
          rawResponse: json,
        };
      }
      return {
        ok: true,
        providerMessageId: json.messages?.[0]?.id,
        rawResponse: json,
      };
    } catch (err) {
      return {
        ok: false,
        errorMessage: err instanceof Error ? err.message : "Unknown send error",
      };
    }
  }
}
