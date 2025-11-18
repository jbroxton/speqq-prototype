import { RequirementStatus } from "@prisma/client";

export type MockRequirement = {
  requirementId: string;
  requirementTitle: string;
  requirementSummary: string;
  owner: string;
  status: RequirementStatus;
  updatedAt: string;
};

export const mockRequirements: MockRequirement[] = [
  {
    requirementId: "r1",
    requirementTitle: "Onboarding checklist refresh",
    requirementSummary: "Revamp the onboarding checklist to reduce activation drop-off.",
    owner: "Justin Broxton",
    status: RequirementStatus.DRAFT,
    updatedAt: new Date("2024-10-02T10:00:00Z").toISOString(),
  },
  {
    requirementId: "r2",
    requirementTitle: "Payments upgrade",
    requirementSummary: "Support cards, ACH, and invoice billing for enterprise tiers.",
    owner: "Annelyse Gast",
    status: RequirementStatus.IN_REVIEW,
    updatedAt: new Date("2024-10-04T12:30:00Z").toISOString(),
  },
  {
    requirementId: "r3",
    requirementTitle: "Mobile navigation redesign",
    requirementSummary: "Implement the new mobile nav IA across iOS and Android.",
    owner: "Aaron Foss",
    status: RequirementStatus.APPROVED,
    updatedAt: new Date("2024-10-01T09:00:00Z").toISOString(),
  },
  {
    requirementId: "r4",
    requirementTitle: "Executive dashboard",
    requirementSummary: "Ship the first version of the exec dashboard with ARR + health.",
    owner: "Luke Hedrick",
    status: RequirementStatus.IN_REVIEW,
    updatedAt: new Date("2024-09-28T18:15:00Z").toISOString(),
  },
];
