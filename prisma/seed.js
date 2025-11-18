/* eslint-disable @typescript-eslint/no-require-imports */
const {
  PrismaClient,
  RequirementStatus,
  RequirementPriority,
  WorkspaceRole,
} = require("@prisma/client");

const prisma = new PrismaClient();

const SHARED_PASSWORD_HASH = "$2b$10$NEIbjscUrxcekB2zyMmBEOQnXs/P64asvqih8qV0zHo2/A41/uwZ.";

function usernameFor(user) {
  const firstInitial = user.userFirstName?.[0] ?? "";
  const lastName = user.userLastName ?? "";
  return `${firstInitial}${lastName}`.toLowerCase();
}

async function main() {
  const users = [
    {
      userId: "user-justin",
      userFirstName: "Justin",
      userLastName: "Broxton",
      userEmail: "justin@speqq.dev",
      userAvatarUrl: "/avatars/avatar-01.jpg",
      userPrimaryRole: "PRODUCT_MANAGER",
    },
    {
      userId: "user-aaron",
      userFirstName: "Aaron",
      userLastName: "Foss",
      userEmail: "aaron.foss@speqq.dev",
      userAvatarUrl: "/avatars/avatar-02.jpg",
      userPrimaryRole: "ENGINEER",
    },
    {
      userId: "user-luke",
      userFirstName: "Luke",
      userLastName: "Hedrick",
      userEmail: "luke@speqq.dev",
      userAvatarUrl: "/avatars/avatar-03.jpg",
      userPrimaryRole: "STAKEHOLDER",
    },
    {
      userId: "user-annelyse",
      userFirstName: "Annelyse",
      userLastName: "Gast",
      userEmail: "annelyse@speqq.dev",
      userAvatarUrl: "/avatars/avatar-04.jpg",
      userPrimaryRole: "PRODUCT_MANAGER",
    },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { userId: user.userId },
      update: {
        userFirstName: user.userFirstName,
        userLastName: user.userLastName,
        userEmail: user.userEmail,
        userAvatarUrl: user.userAvatarUrl,
        userPrimaryRole: user.userPrimaryRole,
        userUsername: usernameFor(user),
        userPasswordHash: SHARED_PASSWORD_HASH,
      },
      create: {
        ...user,
        userUsername: usernameFor(user),
        userPasswordHash: SHARED_PASSWORD_HASH,
      },
    });
  }

  const workspaces = [
    {
      workspaceId: "workspace-consumer-platform",
      workspaceName: "Consumer Platform",
      workspaceDescription: "Core product experience for end users.",
      ownerUserId: "user-justin",
    },
    {
      workspaceId: "workspace-recommendations",
      workspaceName: "Recommendations",
      workspaceDescription: "Personalization, ranking, and machine learning efforts.",
      ownerUserId: "user-annelyse",
    },
  ];

  for (const workspace of workspaces) {
    await prisma.workspace.upsert({
      where: { workspaceId: workspace.workspaceId },
      update: {
        workspaceName: workspace.workspaceName,
        workspaceDescription: workspace.workspaceDescription,
        ownerUserId: workspace.ownerUserId,
      },
      create: workspace,
    });
  }

  const memberships = [
    {
      membershipId: "membership-consumer-justin",
      workspaceId: "workspace-consumer-platform",
      userId: "user-justin",
      role: WorkspaceRole.WORKSPACE_OWNER,
    },
    {
      membershipId: "membership-consumer-aaron",
      workspaceId: "workspace-consumer-platform",
      userId: "user-aaron",
      role: WorkspaceRole.WORKSPACE_EDITOR,
    },
    {
      membershipId: "membership-consumer-luke",
      workspaceId: "workspace-consumer-platform",
      userId: "user-luke",
      role: WorkspaceRole.WORKSPACE_VIEWER,
    },
    {
      membershipId: "membership-recommendations-annelyse",
      workspaceId: "workspace-recommendations",
      userId: "user-annelyse",
      role: WorkspaceRole.WORKSPACE_OWNER,
    },
    {
      membershipId: "membership-recommendations-luke",
      workspaceId: "workspace-recommendations",
      userId: "user-luke",
      role: WorkspaceRole.WORKSPACE_EDITOR,
    },
    {
      membershipId: "membership-recommendations-justin",
      workspaceId: "workspace-recommendations",
      userId: "user-justin",
      role: WorkspaceRole.WORKSPACE_VIEWER,
    },
  ];

  for (const membership of memberships) {
    await prisma.workspaceMembership.upsert({
      where: { membershipId: membership.membershipId },
      update: {
        workspaceId: membership.workspaceId,
        userId: membership.userId,
        role: membership.role,
      },
      create: membership,
    });
  }

  const projects = [
    {
      projectId: "project-crossfade",
      workspaceId: "workspace-consumer-platform",
      teamspaceTag: "team-playback",
      projectName: "Crossfade Everywhere",
      projectDescription: "Roll out advanced crossfade controls to every platform.",
      projectStatus: "IN_PROGRESS",
      projectPriority: "HIGH",
      leadUserId: "user-justin",
      projectDueDate: new Date("2025-03-01T00:00:00.000Z"),
    },
    {
      projectId: "project-dj-mixes",
      workspaceId: "workspace-consumer-platform",
      teamspaceTag: "team-creator",
      projectName: "DJ Mixes for Creators",
      projectDescription: "Enable DJs to upload mixes with rights metadata.",
      projectStatus: "PLANNED",
      projectPriority: "MEDIUM",
      leadUserId: "user-annelyse",
      projectDueDate: new Date("2025-04-15T00:00:00.000Z"),
    },
    {
      projectId: "project-sessions",
      workspaceId: "workspace-consumer-platform",
      teamspaceTag: "team-discovery",
      projectName: "Shared Sessions v2",
      projectDescription: "Rebuild shared sessions with link invites and synced playback.",
      projectStatus: "IN_REVIEW",
      projectPriority: "HIGH",
      leadUserId: "user-aaron",
      projectDueDate: new Date("2025-05-10T00:00:00.000Z"),
    },
  ];

  for (const project of projects) {
    await prisma.project.upsert({
      where: { projectId: project.projectId },
      update: {
        workspaceId: project.workspaceId,
        teamspaceTag: project.teamspaceTag,
        projectName: project.projectName,
        projectDescription: project.projectDescription,
        projectStatus: project.projectStatus,
        projectPriority: project.projectPriority,
        leadUserId: project.leadUserId,
        projectDueDate: project.projectDueDate,
      },
      create: project,
    });
  }

  const requirements = [
    {
      requirementId: "req-crossfade-settings",
      workspaceId: "workspace-consumer-platform",
      projectId: "project-crossfade",
      teamspaceTag: "team-playback",
      requirementTitle: "Adaptive Crossfade Settings",
      requirementSummary:
        "Expose advanced controls for blend time + per-device defaults.",
      requirementStatus: RequirementStatus.IN_REVIEW,
      requirementPriority: RequirementPriority.HIGH,
      requirementDueDate: new Date("2025-02-14T00:00:00.000Z"),
      ownerUserId: "user-justin",
      requirementBody:
        "## Objective\n\nDeliver personalized crossfade defaults for mobile, desktop, and TV apps.",
    },
    {
      requirementId: "req-crossfade-analytics",
      workspaceId: "workspace-consumer-platform",
      projectId: "project-crossfade",
      teamspaceTag: "team-playback",
      requirementTitle: "Crossfade Cohort Analytics",
      requirementSummary:
        "Measure retention impact once advanced crossfade rolls out globally.",
      requirementStatus: RequirementStatus.DRAFT,
      requirementPriority: RequirementPriority.MEDIUM,
      requirementDueDate: new Date("2025-03-10T00:00:00.000Z"),
      ownerUserId: "user-luke",
      requirementBody:
        "## Metrics\n\nTrack feature adoption by geography, session length, and DAU cohorts.",
    },
    {
      requirementId: "req-mix-upload-flow",
      workspaceId: "workspace-consumer-platform",
      projectId: "project-dj-mixes",
      teamspaceTag: "team-creator",
      requirementTitle: "Mix Upload Flow",
      requirementSummary:
        "Allow DJs to upload mixes with track timestamps + rights metadata.",
      requirementStatus: RequirementStatus.DRAFT,
      requirementPriority: RequirementPriority.HIGH,
      requirementDueDate: new Date("2025-04-20T00:00:00.000Z"),
      ownerUserId: "user-annelyse",
      requirementBody:
        "## Scope\n\nCreators add tracklists, specify ownership, and submit for policy review.",
    },
    {
      requirementId: "req-mix-review-tooling",
      workspaceId: "workspace-consumer-platform",
      projectId: "project-dj-mixes",
      teamspaceTag: "team-creator",
      requirementTitle: "Rights Review Tooling",
      requirementSummary:
        "Internal reviewers need dashboards to approve or reject mix submissions.",
      requirementStatus: RequirementStatus.IN_REVIEW,
      requirementPriority: RequirementPriority.MEDIUM,
      requirementDueDate: new Date("2025-05-05T00:00:00.000Z"),
      ownerUserId: "user-aaron",
      requirementBody:
        "## Review Flow\n\nSurface flagged tracks, auto-suggest license conflicts, and batch approve.",
    },
    {
      requirementId: "req-session-invite",
      workspaceId: "workspace-consumer-platform",
      projectId: "project-sessions",
      teamspaceTag: "team-discovery",
      requirementTitle: "Link-Based Session Invites",
      requirementSummary:
        "Let hosts share join links or QR codes for instant session access.",
      requirementStatus: RequirementStatus.APPROVED,
      requirementPriority: RequirementPriority.CRITICAL,
      requirementDueDate: new Date("2025-03-28T00:00:00.000Z"),
      ownerUserId: "user-aaron",
      requirementBody:
        "## Deliverables\n\nGenerate expiring invite links, surface QR codes, and track join attribution.",
    },
    {
      requirementId: "req-session-metrics",
      workspaceId: "workspace-consumer-platform",
      projectId: "project-sessions",
      teamspaceTag: "team-discovery",
      requirementTitle: "Shared Session Metrics",
      requirementSummary:
        "Report participation, skips, and satisfaction for every shared session.",
      requirementStatus: RequirementStatus.IN_REVIEW,
      requirementPriority: RequirementPriority.MEDIUM,
      requirementDueDate: new Date("2025-05-22T00:00:00.000Z"),
      ownerUserId: "user-luke",
      requirementBody:
        "## KPIs\n\nSession starts, average participants, and sync accuracy across regions.",
    },
  ];

  for (const requirement of requirements) {
    await prisma.requirement.upsert({
      where: { requirementId: requirement.requirementId },
      update: {
        workspaceId: requirement.workspaceId,
        projectId: requirement.projectId,
        teamspaceTag: requirement.teamspaceTag,
        requirementTitle: requirement.requirementTitle,
        requirementSummary: requirement.requirementSummary,
        requirementStatus: requirement.requirementStatus,
        requirementPriority: requirement.requirementPriority,
        requirementDueDate: requirement.requirementDueDate,
        ownerUserId: requirement.ownerUserId,
        requirementBody: requirement.requirementBody,
      },
      create: requirement,
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error("Seed failed", error);
    await prisma.$disconnect();
    process.exit(1);
  });
