"use client";

import { useEffect } from "react";
import { useParams, useSearchParams } from "next/navigation";

import { useWorkspaceTabs } from "@/contexts/tabs-context";

export default function FileDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const fileId = params.id as string;
  const fileType = searchParams.get("type") || "requirement";

  const { ensureTab, activateTab } = useWorkspaceTabs();

  const fileTabId = `file-${fileId}`;
  const fileTitle = fileId === "new" ? `New ${fileType}` : `File ${fileId}`;

  useEffect(() => {
    ensureTab(fileTabId, fileTitle, true);
    activateTab(fileTabId);
  }, [activateTab, ensureTab, fileTabId, fileTitle]);

  return (
    <div className="flex flex-1 min-h-0 flex-col p-6">
        {/* Empty editor state - Tiptap will go here later */}
        <div className="flex flex-1 flex-col items-center justify-center space-y-4 text-center">
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold text-foreground">
              {fileId === "new" ? `New ${fileType}` : `Editing ${fileType}`}
            </h2>
            <p className="text-sm text-muted-foreground">
              Start writing your document. Editor coming soon.
            </p>
          </div>
          <div className="w-full max-w-3xl rounded-lg border border-border/60 bg-card/50 p-8 text-left">
            <p className="text-muted-foreground">
              Click here to start editing...
            </p>
          </div>
        </div>
      </div>
  );
}
