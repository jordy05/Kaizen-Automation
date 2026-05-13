import type { MessagingAdapter, OutreachSendInput, SendResult } from "./types";

export class MockAdapter implements MessagingAdapter {
  readonly key = "MOCK" as const;

  async send(input: OutreachSendInput): Promise<SendResult> {
    return {
      ok: true,
      providerMessageId: `mock_${input.outreachId}_${Date.now()}`,
      rawResponse: { mocked: true, sentTo: input.candidatePhone },
    };
  }
}
