import NextAuth, { getServerSession, type NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

import { prisma } from "@/lib/prisma";

const NEXTAUTH_SECRET = process.env.NEXTAUTH_SECRET;

if (!NEXTAUTH_SECRET) {
  throw new Error("NEXTAUTH_SECRET is not set. Add it to your environment variables.");
}

const credentials = Credentials({
  credentials: {
    email: { label: "Email", type: "email" },
    password: { label: "Password", type: "password" },
  },
  authorize: async (input) => {
    console.log("[auth] authorize input", input);
    if (!input?.email || !input.password) {
      console.warn("[auth] missing email or password");
      return null;
    }

    const user = await prisma.user.findUnique({
      where: { userEmail: input.email },
      select: {
        userId: true,
        userEmail: true,
        userFirstName: true,
        userLastName: true,
        userUsername: true,
        userPrimaryRole: true,
        userAvatarUrl: true,
        userPasswordHash: true,
      },
    });

    if (!user) {
      console.warn("[auth] user not found", input.email);
      return null;
    }

    const passwordHash = user.userPasswordHash;
    if (!passwordHash) {
      console.warn("[auth] user missing password hash", user.userId);
      return null;
    }

    const isValid = await bcrypt.compare(input.password, passwordHash);
    if (!isValid) {
      console.warn("[auth] invalid credentials", input.email);
      return null;
    }

    return {
      id: user.userId,
      email: user.userEmail,
      firstName: user.userFirstName,
      lastName: user.userLastName,
      username: user.userUsername,
      role: user.userPrimaryRole,
      avatarUrl: user.userAvatarUrl,
    };
  },
});

export const authOptions: NextAuthOptions = {
  providers: [credentials],
  session: {
    strategy: "jwt",
  },
  secret: NEXTAUTH_SECRET,
  pages: {
    signIn: "/",
  },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.user = user;
      }
      return token;
    },
    session({ session, token }) {
      if (token.user) {
        session.user = token.user as typeof session.user;
      }
      return session;
    },
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };

export function auth() {
  return getServerSession(authOptions);
}
