import type { ReactNode } from "react";

import { WorkspaceDocumentLayout } from "@/components/workspace/workspace-document-layout";
import { RequirementPropertiesBar } from "@/components/workspace/document-properties-bar";

export default function RequirementLayout({ children }: { children: ReactNode }) {
  return (
    <WorkspaceDocumentLayout wrapWithRequirement propertiesBar={<RequirementPropertiesBar />}>
      {children}
    </WorkspaceDocumentLayout>
  );
}
