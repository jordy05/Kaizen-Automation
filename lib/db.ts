import { prisma } from "./prisma";

const DEMO_AGENCY_ID = "agency_demo";

export async function getAgency() {
  const agency = await prisma.agency.findUnique({ where: { id: DEMO_AGENCY_ID } });
  if (!agency) throw new Error("Demo agency missing — run `npm run db:seed`");
  return agency;
}

export async function listJobs() {
  return prisma.job.findMany({
    where: { agencyId: DEMO_AGENCY_ID },
    orderBy: { createdAt: "desc" },
  });
}

export async function getJob(id: string) {
  return prisma.job.findFirst({
    where: { id, agencyId: DEMO_AGENCY_ID },
  });
}

export async function listCandidates() {
  return prisma.candidate.findMany({
    where: { agencyId: DEMO_AGENCY_ID },
    orderBy: { name: "asc" },
  });
}

export async function getCandidate(id: string) {
  return prisma.candidate.findFirst({
    where: { id, agencyId: DEMO_AGENCY_ID },
  });
}

export async function listOutreaches() {
  return prisma.outreach.findMany({
    where: { agencyId: DEMO_AGENCY_ID },
    include: { candidate: true, job: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getOutreachesForJob(jobId: string) {
  return prisma.outreach.findMany({
    where: { jobId, agencyId: DEMO_AGENCY_ID },
    include: { candidate: true },
    orderBy: { sentAt: "desc" },
  });
}

export async function getDashboardStats() {
  const [totalJobs, openJobs, totalOutreach, replied, yes] = await Promise.all([
    prisma.job.count({ where: { agencyId: DEMO_AGENCY_ID } }),
    prisma.job.count({ where: { agencyId: DEMO_AGENCY_ID, status: "OPEN" } }),
    prisma.outreach.count({ where: { agencyId: DEMO_AGENCY_ID } }),
    prisma.outreach.count({ where: { agencyId: DEMO_AGENCY_ID, status: "REPLIED" } }),
    prisma.outreach.count({ where: { agencyId: DEMO_AGENCY_ID, responseValue: "YES" } }),
  ]);
  const responseRate = totalOutreach === 0 ? 0 : Math.round((replied / totalOutreach) * 100);
  const yesRate = replied === 0 ? 0 : Math.round((yes / replied) * 100);
  return { totalJobs, openJobs, totalOutreach, replied, yes, responseRate, yesRate };
}

export async function getRecentReplies(limit = 5) {
  return prisma.outreach.findMany({
    where: { agencyId: DEMO_AGENCY_ID, repliedAt: { not: null } },
    orderBy: { repliedAt: "desc" },
    take: limit,
    include: { candidate: true, job: true },
  });
}

export async function getOutreachCountByJob() {
  const rows = await prisma.outreach.groupBy({
    by: ["jobId", "status", "responseValue"],
    where: { agencyId: DEMO_AGENCY_ID },
    _count: true,
  });
  return rows;
}

export const AGENCY_ID = DEMO_AGENCY_ID;
