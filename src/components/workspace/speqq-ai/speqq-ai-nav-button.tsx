"use client";

import { Button } from "@/components/ui/button";
import { Gpu } from "lucide-react";

type SpeqqAINavButtonProps = {
  pressed?: boolean;
  onClick: () => void;
};

export function SpeqqAINavButton({ pressed = false, onClick }: SpeqqAINavButtonProps) {
  return (
    <Button
      type="button"
      variant={pressed ? "secondary" : "ghost"}
      size="icon"
      className="h-8 w-8 rounded-md"
      aria-pressed={pressed}
      aria-label="Toggle Speqq AI panel"
      onClick={onClick}
    >
      <Gpu className="h-4 w-4" aria-hidden="true" />
    </Button>
  );
}
