export type InboxItem = {
  id: string;
  title: string;
  preview: string;
  time: string;
  status: "New" | "Unread" | "Read" | "Archived";
  authorInitials: string;
  avatar: string;
};

export const inboxItems: InboxItem[] = [
  {
    id: "update-1",
    title: "Homepage v3",
    preview: "New project update by Julian",
    time: "10h",
    status: "New",
    authorInitials: "J",
    avatar: "/avatars/avatar-01.jpg",
  },
  {
    id: "update-2",
    title: "UI Refresh",
    preview: "New project update by Yann",
    time: "11h",
    status: "Unread",
    authorInitials: "Y",
    avatar: "/avatars/avatar-02.jpg",
  },
  {
    id: "update-3",
    title: "Launch readiness",
    preview: "Checklist review by Ops",
    time: "1d",
    status: "Read",
    authorInitials: "A",
    avatar: "/avatars/avatar-03.jpg",
  },
  {
    id: "update-4",
    title: "Payments risk review",
    preview: "New comments from Finance",
    time: "2d",
    status: "Unread",
    authorInitials: "F",
    avatar: "/avatars/avatar-04.jpg",
  },
  {
    id: "update-5",
    title: "Creator launch",
    preview: "QA check-in from Sam",
    time: "4d",
    status: "Read",
    authorInitials: "S",
    avatar: "/avatars/avatar-05.jpg",
  },
  {
    id: "update-6",
    title: "Experiment rollout",
    preview: "Growth experiment status update",
    time: "4d",
    status: "Unread",
    authorInitials: "G",
    avatar: "/avatars/avatar-06.jpg",
  },
  {
    id: "update-7",
    title: "Docs refresh",
    preview: "Technical writing review",
    time: "5d",
    status: "Read",
    authorInitials: "D",
    avatar: "/avatars/avatar-07.jpg",
  },
  {
    id: "update-8",
    title: "Analytics sync",
    preview: "Data team shared latest dashboard",
    time: "6d",
    status: "Read",
    authorInitials: "A",
    avatar: "/avatars/avatar-08.jpg",
  },
  {
    id: "update-9",
    title: "Support escalations",
    preview: "Customer success flagged issues",
    time: "1w",
    status: "Unread",
    authorInitials: "C",
    avatar: "/avatars/avatar-09.jpg",
  },
  {
    id: "update-10",
    title: "Billing migration",
    preview: "Finance confirmed go-live window",
    time: "2w",
    status: "Archived",
    authorInitials: "B",
    avatar: "/avatars/avatar-10.jpg",
  },
];

export const unreadInboxCount = inboxItems.filter((item) => item.status !== "Read").length;
