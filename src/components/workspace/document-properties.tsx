"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useFileProperties } from "@/contexts/file-properties-context";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Info, ChartLine } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  DRAFT: "bg-slate-400",
  IN_REVIEW: "bg-amber-500",
  APPROVED: "bg-emerald-500",
  ARCHIVED: "bg-muted-foreground",
};

export type DocumentStatusOption = {
  label: string;
  value: string;
};

export type DocumentPropertiesTriggerProps = {
  status: string;
  statusOptions: DocumentStatusOption[];
  onStatusChange: (value: string) => void;
  priority: string;
  onPriorityChange: (value: string) => void;
  lead: string;
  onLeadChange: (value: string) => void;
  dueDate: string;
  onDueDateChange: (value: string) => void;
  team: string;
  onTeamChange: (value: string) => void;
  version: string;
  statusNote?: string;
  onStatusNoteChange?: (value: string) => void;
  triggerVariant?: React.ComponentProps<typeof Button>["variant"];
  triggerSize?: React.ComponentProps<typeof Button>["size"];
  triggerClassName?: string;
  triggerContent?: React.ReactNode;
};

export function DocumentPropertiesTrigger({
  status,
  statusOptions,
  onStatusChange,
  priority,
  onPriorityChange,
  lead,
  onLeadChange,
  dueDate,
  onDueDateChange,
  team,
  onTeamChange,
  version,
  statusNote,
  onStatusNoteChange,
  triggerVariant = "outline",
  triggerSize = "sm",
  triggerClassName,
  triggerContent,
}: DocumentPropertiesTriggerProps) {
  const [open, setOpen] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState("properties");
  const [noteDraft, setNoteDraft] = React.useState(statusNote ?? "");

  React.useEffect(() => {
    setNoteDraft(statusNote ?? "");
  }, [statusNote]);

  const statusOption = statusOptions.find((option) => option.value === status);
  const statusLabel = statusOption?.label ?? status ?? "Status";
  const statusDotClass = STATUS_COLORS[status] ?? "bg-muted-foreground";

  const handleSaveNote = () => {
    if (onStatusNoteChange) {
      onStatusNoteChange(noteDraft);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant={triggerVariant}
          size={triggerSize}
          className={cn(
            "gap-2 rounded-full border-border/60 text-sm",
            triggerVariant === "ghost" ? "rounded-md" : null,
            triggerClassName
          )}
        >
          {triggerContent ?? (
            <>
              <span className={cn("h-2 w-2 rounded-full", statusDotClass)} aria-hidden="true" />
              {statusLabel}
            </>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full max-w-md space-y-6 px-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="properties" className="gap-2">
              <Info className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">Properties</span>
            </TabsTrigger>
            <TabsTrigger value="updates" className="gap-2">
              <ChartLine className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">Status</span>
            </TabsTrigger>
          </TabsList>
          <TabsContent value="properties" className="space-y-4">
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="general">
                <AccordionTrigger>General</AccordionTrigger>
                <AccordionContent className="space-y-4">
                  <div className="grid grid-cols-2 items-center gap-2">
                    <Label htmlFor="document-status">Status</Label>
                    <Select value={status} onValueChange={onStatusChange}>
                      <SelectTrigger id="document-status" className="w-full">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        {statusOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 items-center gap-2">
                    <Label htmlFor="document-priority">Priority</Label>
                    <Select value={priority} onValueChange={onPriorityChange}>
                      <SelectTrigger id="document-priority">
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No priority</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 items-center gap-2">
                    <Label htmlFor="document-owner">Lead</Label>
                    <Select value={lead} onValueChange={onLeadChange}>
                      <SelectTrigger id="document-owner">
                        <SelectValue placeholder="Assign lead" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="no-lead">No lead</SelectItem>
                        <SelectItem value="justin">Justin</SelectItem>
                        <SelectItem value="ari">Ari</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 items-center gap-2">
                    <Label htmlFor="document-due-date">Due date</Label>
                    <Select value={dueDate} onValueChange={onDueDateChange}>
                      <SelectTrigger id="document-due-date">
                        <SelectValue placeholder="Select date" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        <SelectItem value="this-quarter">This quarter</SelectItem>
                        <SelectItem value="next-quarter">Next quarter</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 items-center gap-2">
                    <Label htmlFor="document-team">Team</Label>
                    <Select value={team} onValueChange={onTeamChange}>
                      <SelectTrigger id="document-team">
                        <SelectValue placeholder="Select team" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="myfunapp">Myfunapp</SelectItem>
                        <SelectItem value="consumer">Consumer Platform</SelectItem>
                        <SelectItem value="creator">Creator Tools</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 items-center gap-2">
                    <Label>Version</Label>
                    <Button
                      type="button"
                      variant="outline"
                      className="justify-start"
                      disabled
                    >
                      {version}
                    </Button>
                  </div>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="milestones">
                <AccordionTrigger>Milestones</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground">
                  Track key milestones here (coming soon).
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </TabsContent>
          <TabsContent value="updates" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="status-note">Status note</Label>
              <Textarea
                id="status-note"
                value={noteDraft}
                onChange={(event) => setNoteDraft(event.target.value)}
                placeholder="Share the latest update"
                className="min-h-[140px]"
              />
            </div>
            <div className="flex justify-end">
              <Button type="button" size="sm" onClick={handleSaveNote}>
                Save update
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}

type PropertiesTriggerButtonProps = Partial<
  Pick<DocumentPropertiesTriggerProps, "triggerVariant" | "triggerSize" | "triggerClassName" | "triggerContent">
>;

export function RequirementPropertiesTrigger(buttonProps: PropertiesTriggerButtonProps = {}) {
  const {
    status,
    priority,
    lead,
    dueDate,
    team,
    version,
    description,
    statusNote,
    onStatusChange,
    onPriorityChange,
    onLeadChange,
    onDueDateChange,
    onTeamChange,
    onStatusNoteChange,
  } = useFileProperties();
  const statusOptions: DocumentStatusOption[] = [
    { label: "Draft", value: "DRAFT" },
    { label: "In Review", value: "IN_REVIEW" },
    { label: "Approved", value: "APPROVED" },
    { label: "Archived", value: "ARCHIVED" },
  ];

  return (
    <DocumentPropertiesTrigger
      status={status}
      statusOptions={statusOptions}
      onStatusChange={onStatusChange}
      priority={priority}
      onPriorityChange={onPriorityChange}
      lead={lead}
      onLeadChange={onLeadChange}
      dueDate={dueDate}
      onDueDateChange={onDueDateChange}
      team={team}
      onTeamChange={onTeamChange}
      version={version}
      description={description}
      statusNote={statusNote}
      onStatusNoteChange={onStatusNoteChange}
      {...buttonProps}
    />
  );
}

export function ProjectPropertiesTrigger(buttonProps: PropertiesTriggerButtonProps = {}) {
  const {
    status,
    priority,
    lead,
    dueDate,
    team,
    version,
    description,
    statusNote,
    onStatusChange,
    onPriorityChange,
    onLeadChange,
    onDueDateChange,
    onTeamChange,
    onStatusNoteChange,
  } = useFileProperties();

  const statusOptions: DocumentStatusOption[] = [
    { label: "Draft", value: "DRAFT" },
    { label: "In Review", value: "IN_REVIEW" },
    { label: "Approved", value: "APPROVED" },
    { label: "Archived", value: "ARCHIVED" },
  ];

  return (
    <DocumentPropertiesTrigger
      status={status}
      statusOptions={statusOptions}
      onStatusChange={onStatusChange}
      priority={priority}
      onPriorityChange={onPriorityChange}
      lead={lead}
      onLeadChange={onLeadChange}
      dueDate={dueDate}
      onDueDateChange={onDueDateChange}
      team={team}
      onTeamChange={onTeamChange}
      version={version}
      description={description}
      statusNote={statusNote}
      onStatusNoteChange={onStatusNoteChange}
      {...buttonProps}
    />
  );
}
