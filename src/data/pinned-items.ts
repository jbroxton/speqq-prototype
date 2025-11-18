import type { ResourceType } from "@/data/resource-types";

export type PinnedItemType = Exclude<ResourceType, "project">;

export type PinnedItem = {
  id: string;
  name: string;
  type: PinnedItemType;
  dueDate: Date | null;
  lastUpdated: Date;
  lastUpdatedBy: string;
  owner: {
    name: string;
    avatar: string;
  };
  location: "my-files" | "team-space";
  teamSpace?: string;
  isPinned: boolean;
};

export const pinnedItems: PinnedItem[] = [
  {
    id: "item-1",
    name: "New user onboarding PRD",
    type: "requirement",
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
    lastUpdated: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    lastUpdatedBy: "Aaron",
    owner: {
      name: "me",
      avatar: "/avatars/avatar-01.jpg",
    },
    location: "my-files",
    isPinned: true,
  },
  {
    id: "item-2",
    name: "Q2 Product Roadmap",
    type: "roadmap",
    dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
    lastUpdated: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
    lastUpdatedBy: "Aaron",
    owner: {
      name: "me",
      avatar: "/avatars/avatar-01.jpg",
    },
    location: "team-space",
    teamSpace: "Consumer Platform",
    isPinned: true,
  },
  {
    id: "item-3",
    name: "Creator Tools Launch",
    type: "launch",
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    lastUpdated: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
    lastUpdatedBy: "Aaron",
    owner: {
      name: "me",
      avatar: "/avatars/avatar-01.jpg",
    },
    location: "team-space",
    teamSpace: "Creator Tools",
    isPinned: true,
  },
  {
    id: "item-4",
    name: "Growth Experimentation Initiative",
    type: "initiative",
    dueDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
    lastUpdated: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
    lastUpdatedBy: "Aaron",
    owner: {
      name: "me",
      avatar: "/avatars/avatar-01.jpg",
    },
    location: "my-files",
    isPinned: true,
  },
  {
    id: "item-5",
    name: "Payments Integration PRD",
    type: "requirement",
    dueDate: new Date(Date.now() + 35 * 24 * 60 * 60 * 1000), // 35 days from now (over 4 weeks)
    lastUpdated: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000), // 6 days ago
    lastUpdatedBy: "Aaron",
    owner: {
      name: "me",
      avatar: "/avatars/avatar-01.jpg",
    },
    location: "team-space",
    teamSpace: "Consumer Platform",
    isPinned: true,
  },
  {
    id: "item-6",
    name: "2025 Annual Roadmap",
    type: "roadmap",
    dueDate: null, // No due date
    lastUpdated: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
    lastUpdatedBy: "Aaron",
    owner: {
      name: "me",
      avatar: "/avatars/avatar-01.jpg",
    },
    location: "team-space",
    teamSpace: "Recommendations",
    isPinned: true,
  },
  {
    id: "item-7",
    name: "Mobile App Redesign PRD",
    type: "requirement",
    dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
    lastUpdated: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    lastUpdatedBy: "Aaron",
    owner: {
      name: "me",
      avatar: "/avatars/avatar-01.jpg",
    },
    location: "team-space",
    teamSpace: "Consumer Platform",
    isPinned: false,
  },
  {
    id: "item-8",
    name: "Search Optimization Requirements",
    type: "requirement",
    dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
    lastUpdated: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 hours ago
    lastUpdatedBy: "Aaron",
    owner: {
      name: "me",
      avatar: "/avatars/avatar-01.jpg",
    },
    location: "my-files",
    isPinned: false,
  },
  {
    id: "item-9",
    name: "Accessibility Compliance PRD",
    type: "requirement",
    dueDate: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000), // 18 days from now
    lastUpdated: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    lastUpdatedBy: "Aaron",
    owner: {
      name: "me",
      avatar: "/avatars/avatar-01.jpg",
    },
    location: "team-space",
    teamSpace: "Consumer Platform",
    isPinned: false,
  },
  {
    id: "item-10",
    name: "Push Notifications Feature Spec",
    type: "requirement",
    dueDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000), // 12 days from now
    lastUpdated: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
    lastUpdatedBy: "Aaron",
    owner: {
      name: "me",
      avatar: "/avatars/avatar-01.jpg",
    },
    location: "my-files",
    isPinned: false,
  },
  {
    id: "item-11",
    name: "Social Sharing Integration PRD",
    type: "requirement",
    dueDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000), // 8 days from now
    lastUpdated: new Date(Date.now() - 16 * 60 * 60 * 1000), // 16 hours ago
    lastUpdatedBy: "Aaron",
    owner: {
      name: "me",
      avatar: "/avatars/avatar-01.jpg",
    },
    location: "team-space",
    teamSpace: "Creator Tools",
    isPinned: false,
  },
  {
    id: "item-12",
    name: "Performance Monitoring Requirements",
    type: "requirement",
    dueDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000), // 25 days from now
    lastUpdated: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
    lastUpdatedBy: "Aaron",
    owner: {
      name: "me",
      avatar: "/avatars/avatar-01.jpg",
    },
    location: "team-space",
    teamSpace: "Recommendations",
    isPinned: false,
  },
  {
    id: "item-13",
    name: "Content Moderation System PRD",
    type: "requirement",
    dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
    lastUpdated: new Date(Date.now() - 10 * 60 * 60 * 1000), // 10 hours ago
    lastUpdatedBy: "Aaron",
    owner: {
      name: "me",
      avatar: "/avatars/avatar-01.jpg",
    },
    location: "my-files",
    isPinned: false,
  },
  {
    id: "item-14",
    name: "Analytics Dashboard Requirements",
    type: "requirement",
    dueDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), // 20 days from now
    lastUpdated: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
    lastUpdatedBy: "Aaron",
    owner: {
      name: "me",
      avatar: "/avatars/avatar-01.jpg",
    },
    location: "team-space",
    teamSpace: "Consumer Platform",
    isPinned: false,
  },
];
