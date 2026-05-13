export type ProviderKey = "MOCK" | "META_CLOUD" | "N8N_WEBHOOK";

export interface AgencyMessagingConfig {
  agencyId: string;
  provider: ProviderKey;
  whatsappNumber?: string | null;
  metaPhoneNumberId?: string | null;
  metaAccessToken?: string | null;
  metaTemplateName?: string | null;
  n8nOutboundWebhookUrl?: string | null;
  n8nWebhookSecret?: string | null;
}

export interface OutreachSendInput {
  outreachId: string;
  jobId: string;
  jobTitle: string;
  candidateId: string;
  candidateName: string;
  candidatePhone: string;
  templateVariables?: Record<string, string>;
}

export interface SendResult {
  ok: boolean;
  providerMessageId?: string;
  errorMessage?: string;
  rawResponse?: unknown;
}

export interface MessagingAdapter {
  readonly key: ProviderKey;
  send(input: OutreachSendInput): Promise<SendResult>;
}
