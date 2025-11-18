import { prisma } from "@/lib/prisma";
import type { User, UserRole } from "@prisma/client";

export type UserInput = {
  userId: string;
  userFirstName: string;
  userLastName: string;
  userEmail: string;
  userUsername?: string;
  userPasswordHash?: string;
  userAvatarUrl?: string | null;
  userPrimaryRole?: UserRole;
};

export async function listUsers(): Promise<User[]> {
  return prisma.user.findMany({
    orderBy: [
      { userLastName: "asc" },
      { userFirstName: "asc" },
    ],
  });
}

export async function getUser(userId: string): Promise<User | null> {
  return prisma.user.findUnique({
    where: { userId },
  });
}

export async function createUser(data: UserInput): Promise<User> {
  const username =
    data.userUsername ??
    `${data.userFirstName?.[0] ?? ""}${data.userLastName ?? ""}`.toLowerCase();
  return prisma.user.create({
    data: {
      userId: data.userId,
      userFirstName: data.userFirstName,
      userLastName: data.userLastName,
      userEmail: data.userEmail,
      userUsername: username,
      userPasswordHash: data.userPasswordHash ?? "",
      userAvatarUrl: data.userAvatarUrl ?? null,
      userPrimaryRole: data.userPrimaryRole ?? "PRODUCT_MANAGER",
    },
  });
}

export function getUserDisplayName(user: User | null): string {
  if (!user) return "";
  const name = `${user.userFirstName} ${user.userLastName}`.trim();
  return name || user.userEmail;
}

export async function getDefaultRequirementOwnerId(): Promise<string | null> {
  const owner = await prisma.user.findFirst({
    orderBy: [{ userCreatedAt: "asc" }],
  });
  return owner?.userId ?? null;
}
