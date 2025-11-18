import { redirect } from "next/navigation";

import { listUsers } from "@/lib/data/users";
import { auth } from "@/lib/auth";
import { DemoUserCard } from "@/components/auth/demo-user-card";

const DEMO_PATH = "/home";

export default async function Home() {
  const session = await auth();
  if (session?.user) {
    redirect(DEMO_PATH);
  }

  const users = await listUsers();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-10 bg-background px-6 py-12 text-foreground">
      <div className="space-y-2 text-center">
        <span className="font-[family-name:var(--font-dotgothic16)] text-3xl lowercase tracking-[0.28em] text-muted-foreground">
          speqq.
        </span>
        <h1 className="text-3xl font-semibold">Demo Workspace</h1>
      </div>

      <ul className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
        {users.map((user) => (
          <li key={user.userId}>
            <DemoUserCard user={user} redirectTo={DEMO_PATH} />
          </li>
        ))}
      </ul>
    </main>
  );
}
