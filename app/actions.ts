"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AGENCY_ID } from "@/lib/db";
import { getMessagingAdapter, type AgencyMessagingConfig } from "@/lib/messaging";
import type { JobStatus, MessagingProvider, ReplyValue } from "@prisma/client";

async function loadAgencyConfig(): Promise<AgencyMessagingConfig> {
  const a = await prisma.agency.findUniqueOrThrow({ where: { id: AGENCY_ID } });
  return {
    agencyId: a.id,
    provider: a.provider,
    whatsappNumber: a.whatsappNumber,
    metaPhoneNumberId: a.metaPhoneNumberId,
    metaAccessToken: a.metaAccessToken,
    metaTemplateName: a.metaTemplateName,
    n8nOutboundWebhookUrl: a.n8nOutboundWebhookUrl,
    n8nWebhookSecret: a.n8nWebhookSecret,
  };
}

export async function createJobAction(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) throw new Error("Job title is required");

  const job = await prisma.job.create({
    data: {
      title,
      client: String(formData.get("client") ?? "").trim() || null,
      location: String(formData.get("location") ?? "").trim() || null,
      description: String(formData.get("description") ?? "").trim() || null,
      status: (String(formData.get("status") ?? "OPEN") as JobStatus) || "OPEN",
      agencyId: AGENCY_ID,
    },
  });

  revalidatePath("/jobs");
  revalidatePath("/");
  redirect(`/jobs/${job.id}`);
}

export async function updateJobAction(jobId: string, formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) throw new Error("Job title is required");

  await prisma.job.update({
    where: { id: jobId, agencyId: AGENCY_ID },
    data: {
      title,
      client: String(formData.get("client") ?? "").trim() || null,
      location: String(formData.get("location") ?? "").trim() || null,
      description: String(formData.get("description") ?? "").trim() || null,
      status: (String(formData.get("status") ?? "OPEN") as JobStatus) || "OPEN",
    },
  });

  revalidatePath(`/jobs/${jobId}`);
  revalidatePath("/jobs");
  revalidatePath("/");
  redirect(`/jobs/${jobId}`);
}

export async function deleteJobAction(jobId: string) {
  await prisma.job.delete({ where: { id: jobId, agencyId: AGENCY_ID } });
  revalidatePath("/jobs");
  revalidatePath("/");
  revalidatePath("/reports");
  redirect("/jobs");
}

export async function createCandidateAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  if (!name || !phone) throw new Error("Name and phone are required");

  const tags = String(formData.get("tags") ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const optInAt = formData.get("optin") === "on" ? new Date() : null;

  await prisma.candidate.upsert({
    where: { agencyId_phone: { agencyId: AGENCY_ID, phone } },
    update: {
      name,
      email: String(formData.get("email") ?? "").trim() || null,
      tags,
      optInAt,
    },
    create: {
      name,
      phone,
      email: String(formData.get("email") ?? "").trim() || null,
      tags,
      optInAt,
      agencyId: AGENCY_ID,
    },
  });

  revalidatePath("/candidates");
  redirect("/candidates");
}

export async function sendOutreachAction(jobId: string, candidateIds: string[]) {
  const job = await prisma.job.findFirstOrThrow({
    where: { id: jobId, agencyId: AGENCY_ID },
  });

  // Skip candidates already contacted for this job
  const existing = await prisma.outreach.findMany({
    where: { jobId, candidateId: { in: candidateIds } },
    select: { candidateId: true },
  });
  const existingIds = new Set(existing.map((e) => e.candidateId));
  const toCreate = candidateIds.filter((id) => !existingIds.has(id));

  if (toCreate.length === 0) return { sent: 0 };

  const candidates = await prisma.candidate.findMany({
    where: { id: { in: toCreate }, agencyId: AGENCY_ID },
  });

  const config = await loadAgencyConfig();
  const adapter = getMessagingAdapter(config);

  // Create outreach rows first (status SENT) so the UI updates immediately,
  // then call the adapter; adapter response updates providerMessageId.
  const created = await prisma.$transaction(
    candidates.map((c) =>
      prisma.outreach.create({
        data: {
          agencyId: AGENCY_ID,
          jobId,
          candidateId: c.id,
          status: "SENT",
          sentAt: new Date(),
        },
      }),
    ),
  );

  await Promise.all(
    created.map(async (outreach) => {
      const candidate = candidates.find((c) => c.id === outreach.candidateId);
      if (!candidate) return;
      const result = await adapter.send({
        outreachId: outreach.id,
        jobId: job.id,
        jobTitle: job.title,
        candidateId: candidate.id,
        candidateName: candidate.name,
        candidatePhone: candidate.phone,
      });
      await prisma.outreach.update({
        where: { id: outreach.id },
        data: {
          providerMessageId: result.providerMessageId,
          status: result.ok ? "SENT" : "FAILED",
          errorMessage: result.errorMessage,
        },
      });
      await prisma.messageLog.create({
        data: {
          outreachId: outreach.id,
          direction: "OUTBOUND",
          body: `[${config.provider}] Template: candidate=${candidate.name}, job=${job.title}`,
          providerPayload: result.rawResponse as object | undefined,
        },
      });
    }),
  );

  revalidatePath(`/jobs/${jobId}`);
  revalidatePath("/jobs");
  revalidatePath("/");
  return { sent: created.length };
}

export async function saveProviderSettingsAction(formData: FormData) {
  const provider = String(formData.get("provider") ?? "MOCK") as MessagingProvider;
  const get = (k: string) => {
    const v = formData.get(k);
    return v == null ? null : String(v).trim() || null;
  };
  await prisma.agency.update({
    where: { id: AGENCY_ID },
    data: {
      provider,
      whatsappNumber: get("whatsappNumber"),
      metaPhoneNumberId: get("metaPhoneNumberId"),
      metaAccessToken: get("metaAccessToken"),
      metaBusinessAccountId: get("metaBusinessAccountId"),
      metaTemplateName: get("metaTemplateName"),
      n8nOutboundWebhookUrl: get("n8nOutboundWebhookUrl"),
      n8nWebhookSecret: get("n8nWebhookSecret"),
    },
  });
  revalidatePath("/settings");
}

export async function simulateReplyAction(
  outreachId: string,
  reply: ReplyValue,
) {
  const updated = await prisma.outreach.update({
    where: { id: outreachId },
    data: {
      status: "REPLIED",
      responseValue: reply,
      responseText:
        reply === "YES"
          ? "Yes, interested"
          : reply === "NO"
            ? "No thanks"
            : "Maybe later",
      repliedAt: new Date(),
    },
  });
  await prisma.messageLog.create({
    data: {
      outreachId: updated.id,
      direction: "INBOUND",
      body: `[simulated] ${reply}`,
    },
  });
  revalidatePath(`/jobs/${updated.jobId}`);
  revalidatePath("/jobs");
  revalidatePath("/");
  revalidatePath("/reports");
}
