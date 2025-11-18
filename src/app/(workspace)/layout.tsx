import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { WorkspaceClientLayout } from "@/app/(workspace)/workspace-client-layout";

export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  return <WorkspaceClientLayout>{children}</WorkspaceClientLayout>;
}
