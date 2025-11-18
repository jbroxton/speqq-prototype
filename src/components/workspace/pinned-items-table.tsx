import Image from "next/image";
import { format, differenceInDays } from "date-fns";
import { MoreHorizontal, Pin, Users as UsersIcon, FolderKanban } from "lucide-react";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { pinnedItems, type PinnedItem } from "@/data/pinned-items";
import { useWorkspaceTabs } from "@/contexts/tabs-context";
import { ResourceIcon } from "@/components/workspace/resource-icon";

function formatDueDate(date: Date | null): string {
  if (!date) return "—";

  const now = new Date();
  const daysUntilDue = differenceInDays(date, now);

  if (daysUntilDue < 0) return "Overdue";
  if (daysUntilDue === 0) return "Today";
  if (daysUntilDue === 1) return "Tomorrow";
  if (daysUntilDue <= 28) return `In ${daysUntilDue} days`;

  // After 4 weeks, show absolute date
  const currentYear = now.getFullYear();
  const dueYear = date.getFullYear();

  return format(date, currentYear === dueYear ? "MMM d" : "MMM d, yyyy");
}

function formatLastUpdated(date: Date, userName: string): string {
  const dateStr = format(date, "MMM d");
  return `${dateStr} by ${userName}`;
}

export function PinnedItemsTable() {
  const { openTab } = useWorkspaceTabs();

  const handleRowClick = (item: PinnedItem) => {
    const tabId = item.type === "requirement" ? `requirement-${item.id}` : `file-${item.id}`;
    openTab({
      id: tabId,
      title: item.name,
    });
  };

  return (
    <div className="w-full">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Due in</TableHead>
            <TableHead>Last updated</TableHead>
            <TableHead>Owner</TableHead>
            <TableHead>Location</TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {pinnedItems.map((item) => {
            return (
              <TableRow
                key={item.id}
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => handleRowClick(item)}
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <ResourceIcon type={item.type} aria-hidden="true" />
                    <span className="font-medium text-foreground">{item.name}</span>
                  </div>
                </TableCell>

                <TableCell className="text-sm text-muted-foreground">
                  {formatDueDate(item.dueDate)}
                </TableCell>

                <TableCell className="text-sm text-muted-foreground">
                  {formatLastUpdated(item.lastUpdated, item.lastUpdatedBy)}
                </TableCell>

                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <Image
                        src={item.owner.avatar}
                        alt=""
                        width={24}
                        height={24}
                        className="h-full w-full object-cover"
                      />
                    </Avatar>
                    <span className="text-sm text-muted-foreground">{item.owner.name}</span>
                  </div>
                </TableCell>

                <TableCell>
                  {item.location === "my-files" ? (
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>My Files</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <UsersIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{item.teamSpace}</span>
                    </div>
                  )}
                </TableCell>

                <TableCell onClick={(e) => e.stopPropagation()}>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Actions</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <Pin className="mr-2 h-4 w-4" />
                        Unpin
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleRowClick(item)}>
                        Open
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
