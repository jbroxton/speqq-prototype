"use client";

import { AIChatbot } from "@/components/ui/shadcn-io/ai/chatbot";

type SpeqqAIPanelProps = {
  open: boolean;
};

export function SpeqqAIPanel({ open }: SpeqqAIPanelProps) {
  if (!open) {
    return null;
  }

  return (
    <aside className="flex flex-1 flex-col border-l border-border bg-card">
      <AIChatbot className="flex-1" />
    </aside>
  );
}
