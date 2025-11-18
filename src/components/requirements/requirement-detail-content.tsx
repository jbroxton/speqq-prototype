"use client";

import { useCallback, useEffect, useState } from "react";
import { RequirementEditor } from "@/components/requirements/requirement-editor";
import { RequirementTablePanel } from "@/components/requirements/requirement-table-panel";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface RequirementDetailContentProps {
  requirementId: string;
  inSheet?: boolean;
  onTitleSync?: (title: string) => void;
}

export function RequirementDetailContent({ requirementId, inSheet = false, onTitleSync }: RequirementDetailContentProps) {
  const [title, setTitle] = useState("Untitled requirement");
  const [body, setBody] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchRequirement = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMessage(null);
      const response = await fetch(`/api/requirements/${requirementId}`);
      if (!response.ok) {
        throw new Error("Failed to load requirement");
      }
      const data = await response.json();
      const requirement = data.requirement;
      setTitle(requirement?.requirementTitle ?? "Untitled requirement");
      setBody(requirement?.requirementBody ?? "");
    } catch (error) {
      console.error("Unable to load requirement", error);
      setErrorMessage("Unable to load requirement. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [requirementId]);

  useEffect(() => {
    void fetchRequirement();
  }, [fetchRequirement]);

  useEffect(() => {
    onTitleSync?.(title);
  }, [onTitleSync, title]);

  if (isLoading) {
    return (
      <div className="flex flex-1 flex-col gap-4">
        <Skeleton className="h-6 w-64" />
        <Skeleton className="h-[320px] w-full" />
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center space-y-2 text-center text-sm text-muted-foreground">
        <p>{errorMessage}</p>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-1 min-h-0 flex-col bg-card shadow-sm", inSheet ? "rounded-none" : "rounded-xl")}
    >
      <RequirementEditor
        title={title}
        body={body}
        onTitleChange={setTitle}
        onBodyChange={setBody}
        className="flex-none"
        showTitleInput={!inSheet}
        layout={inSheet ? "compact" : "default"}
      />
      <Separator className="bg-border/60" />
      <RequirementTablePanel requirementId={requirementId} className="flex-1 overflow-auto" />
    </div>
  );
}
