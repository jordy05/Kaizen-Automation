import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding…");

  // Single demo agency
  const agency = await prisma.agency.upsert({
    where: { id: "agency_demo" },
    update: {},
    create: {
      id: "agency_demo",
      name: "Pinnacle Recruitment",
      provider: "MOCK",
      whatsappNumber: "+447700900123",
    },
  });

  // Demo recruiter
  const owner = await prisma.user.upsert({
    where: { email: "jordy@pinnacle.example" },
    update: {},
    create: {
      email: "jordy@pinnacle.example",
      name: "Jordy Whitehouse",
      role: "ADMIN",
      agencyId: agency.id,
    },
  });

  const candidatesData: {
    id: string;
    name: string;
    phone: string;
    email?: string;
    tags: string[];
    optInAt?: Date;
  }[] = [
    { id: "cand_1", name: "Aisha Khan", phone: "+447700900111", email: "aisha.khan@example.com", tags: ["React", "Senior", "Remote"], optInAt: new Date("2026-04-12T09:00:00Z") },
    { id: "cand_2", name: "Ben Carter", phone: "+447700900112", email: "ben.c@example.com", tags: ["Node.js", "Mid"], optInAt: new Date("2026-04-15T10:30:00Z") },
    { id: "cand_3", name: "Chloe Davies", phone: "+447700900113", tags: ["Python", "Senior", "London"], optInAt: new Date("2026-03-28T14:15:00Z") },
    { id: "cand_4", name: "Daniel Owusu", phone: "+447700900114", email: "d.owusu@example.com", tags: ["Java", "Lead"], optInAt: new Date("2026-04-02T11:00:00Z") },
    { id: "cand_5", name: "Elena Rossi", phone: "+447700900115", email: "elena.r@example.com", tags: ["DevOps", "AWS", "Senior"], optInAt: new Date("2026-04-22T08:45:00Z") },
    { id: "cand_6", name: "Farouk Ahmed", phone: "+447700900116", tags: ["React", "Mid", "Remote"] },
    { id: "cand_7", name: "Grace Thompson", phone: "+447700900117", email: "grace.t@example.com", tags: ["Product", "Senior"], optInAt: new Date("2026-05-01T09:20:00Z") },
    { id: "cand_8", name: "Henrik Larsson", phone: "+447700900118", email: "h.larsson@example.com", tags: ["Go", "Backend", "Senior"], optInAt: new Date("2026-04-30T13:00:00Z") },
  ];
  for (const c of candidatesData) {
    await prisma.candidate.upsert({
      where: { agencyId_phone: { agencyId: agency.id, phone: c.phone } },
      update: {},
      create: { ...c, agencyId: agency.id },
    });
  }

  const jobsData: {
    id: string;
    title: string;
    client: string;
    location: string;
    description: string;
    status: "OPEN" | "PAUSED" | "FILLED" | "CLOSED";
    createdAt: Date;
  }[] = [
    { id: "job_1", title: "Senior React Engineer", client: "Acme FinTech", location: "London / Hybrid", description: "6-month contract, React + TypeScript, day rate to £650.", status: "OPEN", createdAt: new Date("2026-05-05T09:00:00Z") },
    { id: "job_2", title: "DevOps Lead", client: "Brightline Health", location: "Manchester / Remote", description: "Permanent, leading 3-person platform team. £95k base.", status: "OPEN", createdAt: new Date("2026-05-02T11:30:00Z") },
    { id: "job_3", title: "Junior Python Developer", client: "Quantum Logistics", location: "Bristol", description: "Permanent grad role, Django stack.", status: "PAUSED", createdAt: new Date("2026-04-28T15:00:00Z") },
    { id: "job_4", title: "Engineering Manager", client: "Rivermark Insurance", location: "London", description: "Permanent, 2 squads of 6, £120k + 20% bonus.", status: "FILLED", createdAt: new Date("2026-04-10T10:00:00Z") },
  ];
  for (const j of jobsData) {
    await prisma.job.upsert({
      where: { id: j.id },
      update: {},
      create: { ...j, agencyId: agency.id, ownerId: owner.id },
    });
  }

  const outreachData: {
    id: string;
    jobId: string;
    candidateId: string;
    status: "QUEUED" | "SENT" | "DELIVERED" | "READ" | "REPLIED" | "FAILED" | "OPTED_OUT";
    responseValue?: "YES" | "NO" | "OTHER";
    responseText?: string;
    sentAt?: Date;
    repliedAt?: Date;
  }[] = [
    { id: "o1", jobId: "job_1", candidateId: "cand_1", status: "REPLIED", responseValue: "YES", responseText: "Yes, very interested!", sentAt: new Date("2026-05-06T09:00:00Z"), repliedAt: new Date("2026-05-06T09:14:00Z") },
    { id: "o2", jobId: "job_1", candidateId: "cand_2", status: "REPLIED", responseValue: "NO", responseText: "Not for me right now, thanks", sentAt: new Date("2026-05-06T09:00:00Z"), repliedAt: new Date("2026-05-06T11:02:00Z") },
    { id: "o3", jobId: "job_1", candidateId: "cand_6", status: "DELIVERED", sentAt: new Date("2026-05-06T09:00:00Z") },
    { id: "o4", jobId: "job_1", candidateId: "cand_7", status: "READ", sentAt: new Date("2026-05-06T09:00:00Z") },
    { id: "o5", jobId: "job_2", candidateId: "cand_5", status: "REPLIED", responseValue: "YES", responseText: "Interested — can we chat tomorrow?", sentAt: new Date("2026-05-03T14:00:00Z"), repliedAt: new Date("2026-05-03T14:22:00Z") },
    { id: "o6", jobId: "job_2", candidateId: "cand_8", status: "SENT", sentAt: new Date("2026-05-08T16:30:00Z") },
    { id: "o7", jobId: "job_4", candidateId: "cand_3", status: "REPLIED", responseValue: "YES", responseText: "Yes please", sentAt: new Date("2026-04-11T10:00:00Z"), repliedAt: new Date("2026-04-11T10:30:00Z") },
    { id: "o8", jobId: "job_4", candidateId: "cand_4", status: "REPLIED", responseValue: "NO", sentAt: new Date("2026-04-11T10:00:00Z"), repliedAt: new Date("2026-04-11T12:00:00Z") },
  ];
  for (const o of outreachData) {
    await prisma.outreach.upsert({
      where: { jobId_candidateId: { jobId: o.jobId, candidateId: o.candidateId } },
      update: {},
      create: { ...o, agencyId: agency.id },
    });
  }

  const counts = {
    agencies: await prisma.agency.count(),
    users: await prisma.user.count(),
    candidates: await prisma.candidate.count(),
    jobs: await prisma.job.count(),
    outreaches: await prisma.outreach.count(),
  };
  console.log("Seeded:", counts);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
