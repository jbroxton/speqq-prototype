"use client";

import type { ReactNode } from "react";
import { CalendarDays, Circle, CircleDot, Dot, FlagTriangleRight, Octagon, UserCircle2 } from "lucide-react";

import { useFileProperties } from "@/contexts/file-properties-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

type PropertyOption = {
  label: string;
  value: string;
  icon?: ReactNode;
};

type PropertySelectProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: PropertyOption[];
};

function PropertySelect({ label, value, onChange, options }: PropertySelectProps) {
  const selected = options.find((option) => option.value === value) ?? options[0];

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} size="sm" variant="outline">
        <div className="flex items-center gap-2">
          {selected?.icon}
          <span className="font-medium text-foreground">{selected?.label}</span>
        </div>
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value} className="flex items-center gap-2">
            <div className="mr-2 inline-flex items-center">{option.icon}</div>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function PropertiesRow({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3 bg-card px-6 py-3 text-sm text-foreground min-w-0">
      {children}
    </div>
  );
}

export function ProjectPropertiesBar() {
  const {
    status,
    priority,
    lead,
    dueDate,
    team,
    version,
    ownerOptions,
    onStatusChange,
    onPriorityChange,
    onLeadChange,
    onDueDateChange,
    onTeamChange,
  } = useFileProperties();

  const statusOptions: PropertyOption[] = [
    { label: "Backlog", value: "BACKLOG", icon: <Dot className="h-3 w-3 text-muted-foreground" /> },
    { label: "Planned", value: "PLANNED", icon: <CircleDot className="h-3 w-3 text-sky-500" /> },
    { label: "In Progress", value: "IN_PROGRESS", icon: <Circle className="h-3 w-3 text-emerald-400" /> },
    { label: "At Risk", value: "AT_RISK", icon: <Octagon className="h-3 w-3 text-orange-400" /> },
    { label: "Complete", value: "COMPLETE", icon: <Circle className="h-3 w-3 text-purple-400" /> },
  ];

  const priorityOptions: PropertyOption[] = [
    { label: "No priority", value: "none", icon: <Dot className="h-3 w-3 text-muted-foreground" /> },
    { label: "Urgent", value: "urgent", icon: <FlagTriangleRight className="h-3 w-3 text-rose-500" /> },
    { label: "High", value: "high", icon: <FlagTriangleRight className="h-3 w-3 text-orange-400" /> },
    { label: "Medium", value: "medium", icon: <FlagTriangleRight className="h-3 w-3 text-amber-400" /> },
    { label: "Low", value: "low", icon: <FlagTriangleRight className="h-3 w-3 text-slate-300" /> },
  ];

  return (
    <PropertiesRow>
      <PropertySelect label="Status" value={status} onChange={onStatusChange} options={statusOptions} />
      <PropertySelect label="Priority" value={priority} onChange={onPriorityChange} options={priorityOptions} />
      <Select value={lead} onValueChange={onLeadChange}>
        <SelectTrigger aria-label="Owner" size="sm" variant="outline" className="w-[220px]">
          <div className="flex items-center gap-2">
            {lead && lead !== "unassigned" ? (
              <Avatar className="h-6 w-6">
                {ownerOptions.find((option) => option.id === lead)?.avatarUrl ? (
                  <AvatarImage
                    src={ownerOptions.find((option) => option.id === lead)?.avatarUrl ?? ""}
                    alt={ownerOptions.find((option) => option.id === lead)?.name}
                  />
                ) : (
                  <AvatarFallback>
                    {(ownerOptions.find((option) => option.id === lead)?.name ?? "U")
                      .split(" ")
                      .map((part) => part.charAt(0))
                      .join("")
                      .toUpperCase()}
                  </AvatarFallback>
                )}
              </Avatar>
            ) : (
              <UserCircle2 className="h-4 w-4 text-muted-foreground" />
            )}
            <span className="font-medium text-foreground">
              {lead && lead !== "unassigned"
                ? ownerOptions.find((option) => option.id === lead)?.name || "Unassigned"
                : "Unassigned"}
            </span>
          </div>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="unassigned">
            <div className="flex items-center gap-2">
              <UserCircle2 className="h-4 w-4 text-muted-foreground" />
              Unassigned
            </div>
          </SelectItem>
          {ownerOptions.map((option) => (
            <SelectItem key={option.id} value={option.id}>
              <div className="flex items-center gap-2">
                <Avatar className="h-6 w-6">
                  {option.avatarUrl ? (
                    <AvatarImage src={option.avatarUrl} alt={option.name} />
                  ) : (
                    <AvatarFallback>
                      {option.name
                        .split(" ")
                        .map((part) => part.charAt(0))
                        .join("")
                        .toUpperCase()}
                    </AvatarFallback>
                  )}
                </Avatar>
                {option.name}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="flex items-center gap-2">
        <div className="relative">
          <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="date"
            value={dueDate ? dueDate.slice(0, 10) : ""}
            onChange={(event) => onDueDateChange(event.target.value)}
            className="h-9 w-44 pl-9"
          />
        </div>
        {dueDate ? (
          <Button variant="ghost" size="sm" onClick={() => onDueDateChange("")}>
            Clear
          </Button>
        ) : null}
      </div>
      <PropertySelect
        label="Workspace"
        value={team}
        onChange={onTeamChange}
        options={[
          { label: "Myfunapp", value: "myfunapp", icon: <Circle className="h-3 w-3 text-sky-400" /> },
          { label: "Consumer Platform", value: "consumer", icon: <Circle className="h-3 w-3 text-emerald-400" /> },
          { label: "Creator Tools", value: "creator", icon: <Circle className="h-3 w-3 text-amber-400" /> },
        ]}
      />
      <Button variant="outline" size="sm" className="min-w-[90px]" disabled>
        Version {version}
      </Button>
    </PropertiesRow>
  );
}

export function RequirementPropertiesBar() {
  const {
    status,
    priority,
    lead,
    dueDate,
    team,
    version,
    ownerOptions,
    onStatusChange,
    onPriorityChange,
    onLeadChange,
    onDueDateChange,
    onTeamChange,
  } = useFileProperties();

  const statusOptions: PropertyOption[] = [
    { label: "Draft", value: "DRAFT", icon: <Dot className="h-3 w-3 text-muted-foreground" /> },
    { label: "In Review", value: "IN_REVIEW", icon: <CircleDot className="h-3 w-3 text-amber-500" /> },
    { label: "Approved", value: "APPROVED", icon: <Circle className="h-3 w-3 text-emerald-400" /> },
    { label: "Archived", value: "ARCHIVED", icon: <Octagon className="h-3 w-3 text-muted-foreground" /> },
  ];

  const priorityOptions: PropertyOption[] = [
    { label: "Low", value: "LOW", icon: <FlagTriangleRight className="h-3 w-3 text-slate-300" /> },
    { label: "Medium", value: "MEDIUM", icon: <FlagTriangleRight className="h-3 w-3 text-amber-400" /> },
    { label: "High", value: "HIGH", icon: <FlagTriangleRight className="h-3 w-3 text-orange-400" /> },
    { label: "Critical", value: "CRITICAL", icon: <FlagTriangleRight className="h-3 w-3 text-rose-500" /> },
  ];

  return (
    <PropertiesRow>
      <PropertySelect label="Status" value={status} onChange={onStatusChange} options={statusOptions} />
      <PropertySelect label="Priority" value={priority} onChange={onPriorityChange} options={priorityOptions} />
      <Select value={lead} onValueChange={onLeadChange}>
        <SelectTrigger aria-label="Owner" size="sm" variant="outline" className="w-[220px]">
          <div className="flex items-center gap-2">
            {lead && lead !== "unassigned" ? (
              <Avatar className="h-6 w-6">
                {ownerOptions.find((option) => option.id === lead)?.avatarUrl ? (
                  <AvatarImage
                    src={ownerOptions.find((option) => option.id === lead)?.avatarUrl ?? ""}
                    alt={ownerOptions.find((option) => option.id === lead)?.name}
                  />
                ) : (
                  <AvatarFallback>
                    {(ownerOptions.find((option) => option.id === lead)?.name ?? "U")
                      .split(" ")
                      .map((part) => part.charAt(0))
                      .join("")
                      .toUpperCase()}
                  </AvatarFallback>
                )}
              </Avatar>
            ) : (
              <UserCircle2 className="h-4 w-4 text-muted-foreground" />
            )}
            <span className="font-medium text-foreground">
              {lead && lead !== "unassigned"
                ? ownerOptions.find((option) => option.id === lead)?.name || "Unassigned"
                : "Unassigned"}
            </span>
          </div>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="unassigned">
            <div className="flex items-center gap-2">
              <UserCircle2 className="h-4 w-4 text-muted-foreground" />
              Unassigned
            </div>
          </SelectItem>
          {ownerOptions.map((option) => (
            <SelectItem key={option.id} value={option.id}>
              <div className="flex items-center gap-2">
                <Avatar className="h-6 w-6">
                  {option.avatarUrl ? (
                    <AvatarImage src={option.avatarUrl} alt={option.name} />
                  ) : (
                    <AvatarFallback>
                      {option.name
                        .split(" ")
                        .map((part) => part.charAt(0))
                        .join("")
                        .toUpperCase()}
                    </AvatarFallback>
                  )}
                </Avatar>
                {option.name}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="flex items-center gap-2">
        <div className="relative">
          <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="date"
            value={dueDate ? dueDate.slice(0, 10) : ""}
            onChange={(event) => onDueDateChange(event.target.value)}
            className="h-9 w-44 pl-9"
          />
        </div>
        {dueDate ? (
          <Button variant="ghost" size="sm" onClick={() => onDueDateChange("")}>
            Clear
          </Button>
        ) : null}
      </div>
      <PropertySelect
        label="Workspace"
        value={team}
        onChange={onTeamChange}
        options={[
          { label: "Myfunapp", value: "myfunapp", icon: <Circle className="h-3 w-3 text-sky-400" /> },
          { label: "Consumer Platform", value: "consumer", icon: <Circle className="h-3 w-3 text-emerald-400" /> },
          { label: "Creator Tools", value: "creator", icon: <Circle className="h-3 w-3 text-amber-400" /> },
        ]}
      />
      <Button variant="outline" size="sm" className="min-w-[90px]" disabled>
        Version {version}
      </Button>
    </PropertiesRow>
  );
}
