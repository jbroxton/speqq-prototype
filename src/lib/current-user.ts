import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function getCurrentUser() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return null;
    }

    const user = await prisma.user.findUnique({
      where: { userId: session.user.id },
    });

    return user;
  } catch (error) {
    console.error("Failed to load current user", error);
    return null;
  }
}
