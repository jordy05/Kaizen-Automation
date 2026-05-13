import type { AgencyMessagingConfig, MessagingAdapter } from "./types";
import { MockAdapter } from "./mock";
import { MetaCloudAdapter } from "./meta-cloud";
import { N8nWebhookAdapter } from "./n8n-webhook";

export function getMessagingAdapter(config: AgencyMessagingConfig): MessagingAdapter {
  switch (config.provider) {
    case "META_CLOUD":
      return new MetaCloudAdapter(config);
    case "N8N_WEBHOOK":
      return new N8nWebhookAdapter(config);
    case "MOCK":
    default:
      return new MockAdapter();
  }
}

export type { AgencyMessagingConfig, MessagingAdapter, OutreachSendInput, SendResult, ProviderKey } from "./types";
