import type { ReactNode } from "react";

import { WorkspaceDocumentLayout } from "@/components/workspace/workspace-document-layout";
import { ProjectPropertiesBar } from "@/components/workspace/document-properties-bar";
import { ProjectPageWrapper } from "@/components/workspace/project-page-wrapper";

export default function ProjectLayout({ children }: { children: ReactNode }) {
  return (
    <ProjectPageWrapper>
      <WorkspaceDocumentLayout propertiesBar={<ProjectPropertiesBar />}>
        {children}
      </WorkspaceDocumentLayout>
    </ProjectPageWrapper>
  );
}
