# Speqq Demo PRD (Outline)

## 1. Overview
- **Product**: Speqq — SaaS workspace for product managers to draft PRDs and assemble roadmaps.  
- **Demo Goal**: Deliver a functional single-user experience that showcases requirement authoring and roadmap visualization with a clear path to multi-user expansion.  
- **Target Audience**: Product managers evaluating tooling for individual productivity and future team adoption.

## 2. Objectives & Success Metrics
- Demonstrate the end-to-end flow of capturing a product initiative, detailing requirements, and mapping associated roadmap items.  
- Highlight collaboration readiness (comments, sharing) through copy or limited UI affordances.  
- Success measured by qualitative stakeholder review, smooth demo walkthrough, and deployment readiness (Render or Vercel).

## 3. Key User Personas
- **Primary**: Solo product manager drafting requirements and planning releases.  
- **Secondary (Future)**: Collaborating PMs or cross-functional stakeholders (for later expansion).

## 4. User Journeys
1. **Onboard & Create Workspace**  
   - First-run flow greets the PM and captures workspace name (e.g., “Spotify Product Org”).  
   - Collects team lanes (Consumer, Recommendations, etc.) and allows adding/editing later.  
   - Seeds starter templates, personas, and roadmap categories aligned with the chosen teams.  
   - Directs the PM to a quick-start checklist (create first PRD, add roadmap items, review dashboard).

2. **Author a PRD from Scratch**  
   - Access the PRD library dashboard and select `New PRD`.  
   - Choose a base template (demo default) and capture core metadata (title, product area, status).  
   - Add introductory text blocks outlining problem, goals, and success metrics.  
   - Insert requirement blocks with milestone groupings and table entries for requirements, owners, and acceptance criteria.  
   - Save or auto-save changes; open the presentation view to confirm layout and content readiness.

3. **Manage the PRD Library (Single & Bulk)**  
   - Review the library list view with search and simple filters (status, product area).  
   - Open a PRD for reading; invoke edit, duplicate, archive, or delete from the same surface.  
   - Select multiple PRDs to perform bulk archive/delete actions (demo can mock confirmation).  
   - Verify list updates immediately to reflect individual and bulk operations.

4. **Comment on a PRD**  
   - Toggle comment mode within a PRD and attach feedback to a specific block or requirement row.  
   - Edit or delete comments to refine feedback.  
   - Resolve a comment to simulate closure; resolved comments move to a collapsed history panel.  
   - Ensure comments stay associated with the current PRD version for context.

5. **Version the PRD**  
   - Capture a named version snapshot (e.g., `v0.2 – stakeholder review`).  
   - Browse version history, compare snapshots, and highlight key changes (new blocks, status updates).  
   - Restore or duplicate a prior version into a new working draft.  
   - Show metadata for each version (author, timestamp, notes) to maintain auditability.

6. **Share the PRD**  
   - Toggle share state to generate a read-only preview (mock share link for demo).  
   - Configure what viewers see (include comments, include roadmap) before copying the share link.  
   - Revoke sharing to disable access; card status updates to reflect private/shared.

7. **Compose with Blocks**  
   - Add text blocks with selectable heading/body configurations from approved components.  
   - Add requirement blocks featuring structured tables (requirement, priority, owner, status).  
   - Group requirement rows under milestone headers with optional milestone descriptions.  
   - Reorder, duplicate, or remove blocks to reshape the narrative without inline styling.

8. **Plan Feature Roadmaps**  
   - From the roadmap workspace, add a new feature entry and assign it to a team lane.  
   - Break the feature into milestone cards (Milestone 1, Milestone 2, etc.) with timelines and status.  
   - Link each milestone back to the relevant PRD requirement rows for traceability.  
   - Toggle between all-features view (across teams) and filtered team views to validate planning coverage.  
   - Preview the roadmap in presentation mode to support demo storytelling.

## 5. Information Architecture & AI Context Model
- **Workspace (Org)**: Root container that represents the PM’s company or product org (e.g., “Speqq”, “YouTube”). Stores global metadata such as mission, key metrics, personas, and glossary entries.  
- **Product Family**: High-level product line within the workspace (e.g., YouTube Music, Podcasts). Provides grouping for PRDs and roadmaps that share strategy and audiences.  
- **Product Area**: Functional slice inside a family (e.g., Recommendations, Frontend, Backend). Used to drive AI suggestions, default templates, and filtered views.  
- **Team Lane**: Execution lane or squad aligned to a product area. Determines roadmap swimlanes and ownership metadata on PRDs and features.  
- **Initiative**: Named effort that spans both PRDs and roadmap features. Acts as the bridge between planning and execution.  
- **PRD**: Structured document tied to a product area, optional initiative, and one or more team lanes. Contains ordered blocks (text, requirements, milestones), comments, and version history.  
- **Roadmap Feature**: Item on the roadmap linked to an initiative or PRD requirement, broken into milestones. Each feature inherits product area and team lane metadata for alignment.  
- **Milestone**: Time-bound checkpoint within a roadmap feature, optionally mapped back to specific requirement rows for traceability.  
- **AI Context Bundle**: For any screen, aggregate workspace > family > area > team metadata, personas, glossary, initiative goals, and recent activity. This bundle feeds AI-assisted authoring (suggested sections, requirement drafts, milestone templates).

- **Navigation Surfaces**  
  - Workspace dashboard: cross-team snapshot showing counts of PRDs, roadmap features, and milestones by status.  
  - Product family hub: filters all content to a single family and schedules, surfacing AI insights specific to that audience.  
  - Product area view: focused workspace where PMs draft PRDs, review roadmap items, and see AI prompts tailored to the area’s goals.  
  - Team lane board: execution-first view for teams to see their features/milestones while still giving the PM a roll-up across lanes.

```text
Workspace / Org (e.g., YouTube)
├─ Product Family (Music, Podcasts, Core App)
│  ├─ Product Area (Recommendations, Frontend, Backend)
│  │  ├─ Team Lane / Squad
│  │  │  ├─ Initiatives (cross-cutting goals)
│  │  │  │  ├─ PRDs (block-based documents)
│  │  │  │  └─ Roadmap Features
│  │  │  │      └─ Milestones
│  │  │  └─ Shared AI Context (personas, glossary, goals)
│  │  └─ Area AI Context (metrics, recent activity)
│  └─ Family AI Context (strategic themes)
└─ PM User (single owner today; future team members attach to lanes/org)
```

### Single User vs. Enterprise Fit
- **Solo PM**: Onboarding collapses the hierarchy—workspace = “My Product”, single default family and area auto-created, one team lane named after the PM or product focus. The PM can rename or add more lanes later without mandatory setup. AI context derives from the minimal metadata and grows as the PM adds PRDs and roadmap items.  
- **Growing Team**: PM adds new product families/areas over time; team lanes remain optional until multiple squads are needed. AI context starts surfacing suggestions based on the richer hierarchy (e.g., initiative templates per area).  
- **Enterprise Org**: Admin or lead PM seeds workspace with multiple families, areas, and lanes during onboarding (via CSV or manual entry). PRDs and roadmap features inherit metadata automatically, enabling filtered views and richer AI prompts out of the box.  
- Across all modes, the PM dashboard shows consolidated PRDs and roadmap features first, ensuring single users are never forced into deep navigation while giving enterprises clear structure.

### Drafts vs. Workspace Artifacts
- **Personal Drafts**  
  - Private to the PM until explicitly published/moved into the workspace.  
  - Stored in a “My Drafts” area with lightweight metadata (title, tags) and minimal required structure.  
  - AI assistant can use draft context for ideation without contaminating shared workspace insights.  
  - Ideal for early brainstorming, scratch notes, or experiments that may never be productionized.
- **Workspace PRDs & Roadmaps**  
  - Visible to anyone with workspace access (single PM today; future teams later).  
  - Require alignment metadata (product family, area, initiative) so they can show up in dashboards and AI summaries.  
  - Participate in workflow features: comments, version history, sharing, roadmap linkage.  
  - Treated as source of truth for planning, feeding AI context bundles and stakeholder views.

## 6. Known Gaps & Issues to Resolve
- **Initiative Modeling**: Define how initiatives are created, named, and archived, and whether they can exist without linked PRDs or roadmap features.  
- **Draft Promotion Flow**: Specify the exact steps and required metadata when promoting a personal draft into the shared workspace.  
- **AI Context Inputs**: Clarify which fields are mandatory vs. optional for AI hints, and determine how stale or conflicting data is handled.  
- **Roadmap ↔ PRD Sync**: Decide whether changes to PRD requirements automatically update linked roadmap milestones or require manual reconciliation.  
- **Share State Fidelity**: Determine if the demo produces an actual link/share token or simulates sharing inside the UI.  
- **Persistence Layer Decision**: ✅ Local storage for the demo; document migration path toward a hosted database for multi-user scale.

## 7. Core Features (Demo Scope)
- Workspace onboarding wizard to capture product context, create teams, and seed templates.  
- PRD editor with structured sections (problem statement, goals, personas, requirements).  
- Requirement detail entries with status tracking and acceptance criteria.  
- Roadmap experience that organizes features into team lanes with milestone breakdowns linked to PRDs.  
- Personal draft workspace for ideation with publish-to-workspace flow.  
- Lightweight sharing/preview state to show collaboration intent.  
- Persistent storage suitable for demo (local-first or simple backend stub).  
- Unified dashboard for the PM to view all PRDs and roadmap items across teams.

## 8. Non-Goals
- Real-time multi-user collaboration.  
- Complex permissions or team management beyond single PM ownership.  
- Integrations beyond approved SDKs.  
- Advanced analytics or reporting beyond basic metrics.

## 9. Functional Requirements (Outline)
- **FR1**: User can onboard a workspace, define product families/areas, and manage workspace metadata.  
- **FR2**: User can create, edit, and archive personal drafts, then promote drafts into the shared workspace.  
- **FR3**: User can create, read, update, delete, duplicate, and bulk-manage shared PRDs.  
- **FR4**: User can add structured blocks (text, requirements, milestones) and reorder them within a PRD.  
- **FR5**: User can create and maintain roadmap features with milestone breakdowns linked to PRDs.  
- **FR6**: User can manage comments and version history for each PRD.  
- **FR7**: System provides a shareable read-only presentation state.  
- **FR8**: Demo data persists between sessions using browser local storage.

## 10. Non-Functional Requirements
- Built exclusively with approved stack (Next.js, shadcn/ui, Tailwind CSS, Phosphor Icons).  
- Clean architecture following DRY and KISS principles; no inline CSS.  
- Ready for deployment on Render or Vercel with minimal configuration.  
- Loading states and error handling in place to support live demo.

## 11. UX & Content Guidance
- Adopt consistent component styling via Tailwind and shadcn/ui.  
- Include guided copy/tooltips to explain sections during demo.  
- Ensure responsive layout for desktop-first demo; tablet support nice-to-have.  
- Provide sample workspace/team names (e.g., Consumer, Recommendations) to ground the onboarding experience.

## 12. Analytics & Telemetry (Future)
- Track PRD creation and roadmap interactions once analytics SDK is approved.  
- Provide hooks for future event instrumentation without blocking demo.

## 13. Dependencies & Constraints
- Limited to approved SDKs; additional tooling requires explicit approval.  
- Demo can rely on mocked or lightweight data sources but must be extensible to production storage.  
- Deployment target TBD (Render vs Vercel) with documented setup steps.

## 14. Risks & Mitigations (Outline)
- **Scope Creep**: Prioritize single-user flow; log enhancements for post-demo iterations.  
- **Data Persistence**: Decide early on storage approach to avoid rework.  
- **UI Consistency**: Use component library tokens and Tailwind config to prevent divergence.  
- **Roadmap Complexity**: Keep milestone modeling simple for demo while enabling future expansion.

## 15. Open Questions
- What storage solution do we demonstrate initially (local storage, hosted DB, mock API)?  
- Which demo narratives or sample products should we preload?  
- Preferred deployment platform (Render vs Vercel) for the first live demo?  
- Do we simulate additional team members or keep placeholders purely notional?  
- How should AI suggestions reference data when personal drafts and shared workspace items diverge?  
- What is the minimum metadata required to unlock AI-powered prompts without overwhelming onboarding?

## 16. Timeline & Milestones (Draft)
- **Week 1**: Finalize scope, set up environment, scaffold Next.js app with approved SDKs, implement onboarding skeleton.  
- **Week 2**: Implement PRD editor, block management, and persistence layer.  
- **Week 3**: Implement roadmap workspace, linking logic, and unified dashboard.  
- **Week 4**: Polish UX, prepare demo data, finalize deployment and QA checklist.

_Last updated: <!-- Update on changes -->_
