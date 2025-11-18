import { type LucideIcon, Pencil, DraftingCompass, ListTodo, Cpu, Radar, DatabaseZap } from "lucide-react";

export const speqqAIContextOptions = [
  { id: "model", label: "Model", icon: Cpu },
  { id: "research", label: "Research", icon: Radar },
  { id: "workspace", label: "All sources", icon: DatabaseZap },
] as const;

export const speqqAIQuickActions: Array<{ id: string; title: string; description: string; icon: LucideIcon }> = [
  { id: "project-status", title: "Check project status", description: "Catch up on risks, owners, and milestones", icon: ListTodo },
  { id: "idea-sprint", title: "What ideas do you have?", description: "Explore new feature concepts for the roadmap", icon: Pencil },
  { id: "build-roadmap", title: "Build a new roadmap", description: "Design the next iteration of your portfolio", icon: DraftingCompass },
];

export const placeholderMessages = [
  { id: "m-1", role: "assistant" as const, content: "Welcome back! Ask me to summarize a requirement or draft a roadmap update." },
  { id: "m-2", role: "user" as const, content: "Great. Give me a quick status on the Growth Initiative project." },
  { id: "m-3", role: "assistant" as const, content: "Sure thing. Growth Initiative is tracking green with design in review and engineering on track for sprint 24." },
];
