"use client";

import { useParams } from "next/navigation";
import { ProjectDetailContent } from "@/components/projects/project-detail-content";

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const projectId = params.id;

  return <ProjectDetailContent projectId={projectId} />;
}
