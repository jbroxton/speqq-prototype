# Spotify Seed Data

This scope initializes a single demo workspace that models Spotify’s product organization so stakeholders instantly understand the domain. Every entity referenced below should exist after running the Prisma seed; use the exact names to keep UI references in sync.

## Workspace & Membership
- `workspace_id`: `spotify-demo`
- `workspace_name`: “Spotify Product Studio”
- Users (all members of the workspace):
| user_id | name | email | role |
| --- | --- | --- | --- |
| `user-alma` | Alma Rivera | alma@spotify.com | Product Manager |
| `user-daniel` | Daniel Ahn | daniel@spotify.com | Designer |
| `user-soren` | Søren Patel | soren@spotify.com | Engineer |

Keep this exact trio of users in the database—only ensure their usernames follow the `firstInitial + lastName` rule:
- Alma Rivera → `arivera`
- Daniel Ahn → `dahn`
- Søren Patel → `spatel`

## Teamspaces
1. `Playback Platform` (teamspace_id `team-playback`, color emerald)
2. `Creator Tools` (`team-creator`, color sky)
3. `Discovery & Personalization` (`team-discovery`, color purple)

Each teamspace belongs to the Spotify workspace and can later be surfaced in the sidebar selectors.

## Projects
Seed at least three active projects spread across teamspaces:

| project_id | name | teamspace | status | priority | lead |
| --- | --- | --- | --- | --- | --- |
| `project-crossfade` | “Crossfade Everywhere” | Playback Platform | `IN_PROGRESS` | `HIGH` | Alma Rivera |
| `project-dj-mixes` | “DJ Mixes for Creators” | Creator Tools | `PLANNED` | `MEDIUM` | Daniel Ahn |
| `project-sessions` | “Shared Sessions v2” | Discovery & Personalization | `IN_REVIEW` | `HIGH` | Søren Patel |

Populate `project_description`, `project_due_date`, and `project_version` (start at `1.0`).

## Files (Requirements / Roadmaps)
For each project, create at least two files (one requirement, one roadmap). Example rows:

| file_id | project | type | title | summary | owner | status |
| --- | --- | --- | --- | --- | --- | --- |
| `file-crossfade-req` | Crossfade Everywhere | REQUIREMENT | “Adaptive Crossfade Settings” | “Expose advanced controls for blend time + per-device defaults.” | Alma | `IN_REVIEW` |
| `file-crossfade-roadmap` | Crossfade Everywhere | ROADMAP | “Crossfade Rollout Plan” | “Q1 desktop → Q2 mobile → Q3 TVs.” | Alma | `DRAFT` |
| `file-mixes-req` | DJ Mixes for Creators | REQUIREMENT | “Mix Upload Flow” | “Allow DJs to upload mixes with track timestamps + rights metadata.” | Daniel | `DRAFT` |
| `file-sessions-req` | Shared Sessions v2 | REQUIREMENT | “Invite Flow Revamp” | “Link-based invites + Spotify Codes for instant joining.” | Søren | `APPROVED` |

All requirement-type files should link to a `Requirement` row so the editor loads real content. Seed the `requirement_body` column with realistic Tiptap JSON (e.g., Markdown paragraphs describing the feature). Each requirement should have an associated `RequirementTable` and a few rows (e.g., Objectives, Success Metrics) so the inline table UI renders immediately.

## Default Metadata Values
- `file_priority`: use `urgent/high/medium/low`.
- `file_lead_user_id`: point at the user table.
- `file_due_date`: spread across current and upcoming quarters to show variation.
- `version`: start all files at `1.0`.

## Seed Script Outline
1. Create users ➜ workspace ➜ memberships.
2. Insert teamspaces, projects.
3. For each file:
   - Insert into `files`.
   - If `type === REQUIREMENT`, insert into `requirements` and create default `RequirementTable` + rows.
4. Log the created IDs for quick reference.

This gives us a coherent Spotify-themed dataset that matches the UI copy and lets PMs explore the demo without seeing lorem ipsum.
