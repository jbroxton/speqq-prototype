"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Users } from "lucide-react";
import { toast } from "sonner";

import { useWorkspaceTabs } from "@/contexts/tabs-context";
import { useWorkspaceNavigation } from "@/contexts/workspace-navigation-context";
import { HOME_TAB_ID } from "@/components/workspace/workspace-tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const WORKSPACE_ID = "workspace-consumer-platform";
const TEAMS_TAB_ID = "teams-tab";

type TeamData = {
  teamId: string;
  teamName: string;
  teamDescription: string | null;
  teamKey: string;
  isPrivate: boolean;
  membersCount: number;
  createdAt: string;
  updatedAt: string;
};

type WorkspaceMember = {
  userId: string;
  userFirstName: string;
  userLastName: string;
  userEmail: string;
  userAvatarUrl: string | null;
};

function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export default function TeamDetailPage() {
  const params = useParams();
  const router = useRouter();
  const teamId = params.id as string;
  const isNewTeam = teamId === "new";

  const { ensureTab, activateTab, closeTab } = useWorkspaceTabs();
  const { setNavigationState } = useWorkspaceNavigation();

  const [team, setTeam] = useState<TeamData | null>(null);
  const [isLoading, setIsLoading] = useState(!isNewTeam);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [teamName, setTeamName] = useState("");
  const [teamDescription, setTeamDescription] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [workspaceMembers, setWorkspaceMembers] = useState<WorkspaceMember[]>([]);

  const fetchWorkspaceMembers = useCallback(async () => {
    try {
      const response = await fetch(`/api/workspaces/${WORKSPACE_ID}/members`);
      if (response.ok) {
        const data = await response.json();
        setWorkspaceMembers(data.members || []);
      }
    } catch (error) {
      console.error("Failed to load workspace members", error);
    }
  }, []);

  const fetchTeam = useCallback(async () => {
    if (isNewTeam) {
      await fetchWorkspaceMembers();
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage(null);
      const response = await fetch(`/api/teams/${teamId}`);
      if (!response.ok) {
        throw new Error("Failed to load team");
      }
      const data = await response.json();
      setTeam(data.team);
      setTeamName(data.team.teamName);
      setTeamDescription(data.team.teamDescription || "");
      await fetchWorkspaceMembers();
    } catch (error) {
      console.error(error);
      setErrorMessage("Unable to load team. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [teamId, isNewTeam, fetchWorkspaceMembers]);

  useEffect(() => {
    void fetchTeam();
  }, [fetchTeam]);

  useEffect(() => {
    const tabId = isNewTeam ? "team-new" : `team-${teamId}`;
    const tabTitle = isNewTeam ? "Untitled team" : team?.teamName || "Team";
    ensureTab(tabId, tabTitle, true);
    activateTab(tabId);
  }, [activateTab, ensureTab, teamId, isNewTeam, team?.teamName]);

  useEffect(() => {
    setNavigationState({
      breadcrumbs: [
        { label: "Workspace", navigationMode: "tab", tabId: HOME_TAB_ID },
        { label: "Teams", navigationMode: "in-page", href: "/teams", tabId: TEAMS_TAB_ID },
        {
          label: isNewTeam ? "New team" : team?.teamName || "Team",
          navigationMode: "in-page",
          href: `/teams/${teamId}`,
          tabId: isNewTeam ? "team-new" : `team-${teamId}`
        },
      ],
      onNavigateBack: () => router.back(),
      onNavigateForward: () => router.forward(),
    });

    return () => {
      setNavigationState({ breadcrumbs: [] });
    };
  }, [router, setNavigationState, team?.teamName, teamId, isNewTeam]);

  const handleSave = useCallback(async () => {
    if (!teamName.trim()) {
      toast.error("Team name is required");
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage(null);

      if (isNewTeam) {
        // Create new team
        const response = await fetch("/api/teams", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            workspaceId: WORKSPACE_ID,
            teamName,
            teamDescription,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to create team");
        }

        await response.json();

        // Close the "new" tab
        closeTab("team-new");

        toast.success("Team created successfully");

        // Navigate to teams list
        router.push("/teams");
      } else {
        // Update existing team
        const response = await fetch(`/api/teams/${teamId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            teamName,
            teamDescription,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to update team");
        }

        const data = await response.json();
        setTeam(data.team);
        toast.success("Team updated successfully");
      }
    } catch (error) {
      console.error("Unable to save team", error);
      setErrorMessage("Failed to save team. Please try again.");
      toast.error("Failed to save team");
    } finally {
      setIsSaving(false);
    }
  }, [isNewTeam, teamId, teamName, teamDescription, closeTab, router]);

  const handleCancel = useCallback(() => {
    if (isNewTeam) {
      closeTab("team-new");
    }
    router.push("/teams");
  }, [isNewTeam, closeTab, router]);

  const toggleMember = useCallback((userId: string) => {
    setSelectedMembers((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-1 min-h-0 items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading team...</p>
      </div>
    );
  }

  if (errorMessage && !team && !isNewTeam) {
    return (
      <div className="flex flex-1 min-h-0 items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Error</CardTitle>
            <CardDescription>{errorMessage}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => router.push("/teams")}>Back to Teams</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const hasChanges = isNewTeam || teamName !== team?.teamName || teamDescription !== (team?.teamDescription || "");

  return (
    <div className="flex flex-1 min-h-0 flex-col p-6 overflow-y-auto">
      <div className="mx-auto w-full max-w-4xl space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Users className="h-6 w-6 text-muted-foreground" />
                <div>
                  <CardTitle>{isNewTeam ? "Create new team" : "Team Settings"}</CardTitle>
                  <CardDescription>
                    {isNewTeam ? "Set up your team and add members" : "Manage your team details and settings"}
                  </CardDescription>
                </div>
              </div>
              {!isNewTeam && team && (
                <Badge variant="secondary">
                  {team.membersCount} {team.membersCount === 1 ? "member" : "members"}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {errorMessage && (
              <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
                {errorMessage}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="team-name">Team name *</Label>
              <Input
                id="team-name"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="Enter team name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="team-description">Description</Label>
              <Textarea
                id="team-description"
                value={teamDescription}
                onChange={(e) => setTeamDescription(e.target.value)}
                placeholder="Add a description for your team"
                rows={4}
              />
            </div>

            {isNewTeam && workspaceMembers.length > 0 && (
              <div className="space-y-2">
                <Label>Add members (optional)</Label>
                <Card className="border-border/60">
                  <CardContent className="p-4">
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {workspaceMembers.map((member) => (
                        <div
                          key={member.userId}
                          className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent cursor-pointer"
                          onClick={() => toggleMember(member.userId)}
                        >
                          <input
                            type="checkbox"
                            checked={selectedMembers.includes(member.userId)}
                            onChange={() => toggleMember(member.userId)}
                            className="h-4 w-4"
                          />
                          <Avatar size="sm">
                            <AvatarFallback size="sm">
                              {getInitials(member.userFirstName, member.userLastName)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <p className="text-sm font-medium">
                              {member.userFirstName} {member.userLastName}
                            </p>
                            <p className="text-xs text-muted-foreground">{member.userEmail}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
                {selectedMembers.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {selectedMembers.length} {selectedMembers.length === 1 ? "member" : "members"} selected
                  </p>
                )}
              </div>
            )}

            {!isNewTeam && team && (
              <div className="space-y-2">
                <Label>Team key</Label>
                <Input value={team.teamKey} disabled />
                <p className="text-xs text-muted-foreground">
                  The team key is used in URLs and cannot be changed
                </p>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t">
              <Button variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={!hasChanges || isSaving}>
                {isSaving ? "Saving..." : isNewTeam ? "Create team" : "Save changes"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
