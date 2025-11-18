# Speqq AI Plan

## Purpose
Build Speqq AI: a chat interface with two entry points (sidebar button → Dialog, document FAB → Sheet) using shared UI components. Implementation follows a phased, UI-first approach with mocked responses, building persistence and real AI integration only after UI is complete. All code must be SDK-only (shadcn/ui, Vercel AI SDK) with maximum component reuse.

## Implementation Strategy
**Phase 1–3: UI Shells + Navigation** (Dialog + Sheet + shared chat scaffolding with static placeholders)
**Phase 4: Lightweight mocked flows** (optional, only if UAT requests interaction)
**Phase 5: Backend + Real AI** (Persistence + Vercel AI SDK integration)

## Reference Design
- **Notion AI** as the UX reference: floating chat interface, contextual assistance, source toggles (web, workspace, apps)
- Provided screenshots show:
  - Notion's AI chat panel with search input, quick actions, starter suggestions
  - Settings panel with toggles: Web search, Apps and integrations, All sources, Help Center, Connect apps
- **Two UI modes**:
  1. **Global chat**: Full-screen dialog from sidebar button (workspace-wide scope)
  2. **Document chat**: Corner-anchored popover/sheet from FAB (document-scoped, contextual)

## Current State
- Sidebar exists at [app-sidebar.tsx](src/components/workspace/app-sidebar.tsx) with three groups: Workspace nav, Team Spaces, Initiatives
- Workspace nav items defined in [workspace-nav.tsx](src/components/workspace/sidebar/workspace-nav.tsx): Home, Inbox, Files, Projects, Marketplace (lines 10-16)
- Tab system at [workspace-tabs.tsx](src/components/workspace/workspace-tabs.tsx) handles navigation with closable tabs
- Resource icons centralized via `<ResourceIcon>` component (recently standardized)
- No AI functionality or chat interface exists

- **Two entry points, one shared chat UI**:
  1. **Workspace tab/page**: Sidebar “Speqq AI” link navigates to `/ai` (same shell as Home/Files) and loads the main chat interface.
  2. **Document FAB**: Floating button in Files/Requirements/Roadmaps/Projects opens a contextual sheet that reuses the same chat component wherever possible.
- **Shared chat component**: Both entry points render identical chat interface (messages, input, settings) with different container wrappers (Dialog vs Sheet)
- **Persistent conversations**: All chats stored in database (`ChatConversation`, `ChatMessage` models), accessible from both entry points
- **Advanced UI toggles** (Notion-style):
  - **Model selector**: Dropdown to choose AI model (GPT-4, GPT-3.5, Claude Opus, Claude Sonnet, Claude Haiku)
  - **Context toggle**: Checkbox to include current document as context (auto-enabled for FAB, optional for sidebar)
  - **Source selector**: Toggle options (Web, Workspace, Team Space) - stubbed for MVP, backend TBD
- **Conversation list**: Sidebar shows saved conversations, clicking loads history in chat UI
- All UI uses shadcn components; all AI logic uses Vercel AI SDK (no custom wrappers)

## SDK Stack (Approved)
- **shadcn/ui**: Dialog, Sheet, ScrollArea, Button, Input, Badge, Separator, Avatar, Select, Checkbox, Switch, etc.
- **Vercel AI SDK**: `useChat` hook for streaming responses, message management, conversation IDs
- **Lucide React**: Icons (Sparkles for AI button/FAB, MessageSquare, Send, Settings, etc.)
- **Next.js App Router**: API route handlers for AI endpoints
- **AI Provider SDKs** (via Vercel AI SDK):
  - `@ai-sdk/openai`: GPT-4 Turbo, GPT-3.5 Turbo
  - `@ai-sdk/anthropic`: Claude Opus, Claude Sonnet, Claude Haiku
- **Prisma**: Database models for `ChatConversation`, `ChatMessage` (persistence)

## Feature Constraints & Rules

### SDK-Only (Zero Custom Code)
- **No custom chat components**: Use shadcn Dialog + ScrollArea + existing UI primitives
- **No custom AI wrappers**: Use `useChat` from Vercel AI SDK directly
- **No custom markdown renderers**: Use existing shadcn typography or add shadcn's recommended markdown library (react-markdown + remark-gfm)
- **No custom state management**: React useState + Vercel AI SDK's built-in state
- **No custom routing helpers**: Use Next.js `useRouter` + `activateTab` from existing tab context

### Chat Interface Requirements
- Full-screen modal (shadcn Dialog with `className="max-w-4xl h-[90vh]"`)
- Three sections: Header (title + close), Body (messages scroll area), Footer (input + send)
- Message rendering: User messages (right-aligned), AI messages (left-aligned, avatar icon)
- Streaming responses: Vercel AI SDK `useChat` handles this automatically
- Quick actions: Buttons for common tasks ("Summarize requirements", "Create roadmap outline", etc.)

### Workspace Context Integration
- AI should be aware of current workspace, active tab, selected project/requirement
- Pass context via `body` parameter in `useChat` hook (workspace ID, tab metadata, etc.)
- API route receives context and includes it in system prompt for GPT-4
- No database persistence for MVP (messages lost on modal close)

### Visual Design
- GPU icon from `lucide-react` (`import { Gpu } from "lucide-react"`), used for every Speqq AI trigger (sidebar button, FAB, dialog header badge)
- AI avatar: Simple gradient circle with Sparkles icon (no custom images)
- Message bubbles: shadcn Card component with variant styling
- Input: shadcn Input with Send button (Lucide Send icon)
- Quick actions: shadcn Button with size="sm" variant="outline"

## Work Plan (Phased UI-First Approach)

### Phase 1: Workspace AI Page + Sidebar Nav (No Chat Yet)
**Goal**: Add `/ai` route inside the workspace shell. The sidebar gets a “Speqq AI” entry (Unicorn icon) that navigates to this page, and breadcrumbs display `Workspace > AI`. The page renders static placeholder copy for now.

**Tasks**:
1. Edit [workspace-nav.tsx](src/components/workspace/sidebar/workspace-nav.tsx):
   - Add `{ name: "Speqq AI", href: "/ai", icon: Gpu }` between Projects and Marketplace
2. Add `/ai` page at `src/app/(workspace)/ai/page.tsx`:
   ```tsx
   export default function AIPage() {
     return (
       <div className="flex flex-col flex-1 min-h-0 bg-card">
         <section className="px-6 py-6">
           <h1 className="text-2xl font-semibold">Speqq AI</h1>
           <p className="text-muted-foreground">Chat UI coming soon.</p>
         </section>
       </div>
     );
   }
   ```
3. Update workspace navigation context:
   - In `useWorkspaceNavigation` consumer for `/ai`, set breadcrumbs to:
     ```ts
     setNavigationState({
       breadcrumbs: [
         { label: "Workspace", navigationMode: "tab", tabId: HOME_TAB_ID },
         { label: "AI", navigationMode: "in-page", href: "/ai", tabId: HOME_TAB_ID },
       ],
     });
     ```
4. Ensure `workspace-tabs` opens/closes `/ai` like other tabs (optional if using same tab ID as Home).

**Acceptance**: Clicking “Speqq AI” opens `/ai` inside the workspace shell with breadcrumbs `Workspace > AI`. Page shows placeholder copy.

---

### Phase 2: Document Inline Panel + FAB (Requirements & Projects Pages)
**Goal**: Add a floating action button (GPU icon) that toggles an inline AI panel on the right—similar to Notion’s contextual sheet. The panel lives inside the existing page layout (reuse its outer flex container; no extra wrappers) and pushes the main content left instead of overlaying it. Still static copy only.

**Tasks**:
1. Create navigation action button `src/components/workspace/speqq-ai/speqq-ai-nav-button.tsx`:
   ```tsx
   import { Button } from '@/components/ui/button';
   import { Gpu } from 'lucide-react';

   export function SpeqqAINavButton({ onClick, pressed }: { onClick: () => void; pressed: boolean }) {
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
   ```
2. Create inline panel component `src/components/workspace/speqq-ai/speqq-ai-panel.tsx` that renders an `<aside>` with fixed width (e.g., 384px), border-left, and placeholder copy, plus a close button that calls `onClose`.
3. Update Requirements and Projects pages:
   - Add `const [aiPanelOpen, setAiPanelOpen] = useState(false)`
   - When calling `setNavigationState`, append `<SpeqqAINavButton key="speqq-ai" onClick={() => setAiPanelOpen((prev) => !prev)} pressed={aiPanelOpen} />` to `rightActions` (after existing items like properties buttons).
   - Ensure the existing root wrapper (currently `div.flex ... flex-col`) becomes a horizontal flex container (`flex-row`) with the main content using `flex-1`. Conditionally render `<SpeqqAIPanel open={aiPanelOpen} onClose={() => setAiPanelOpen(false)} />` as the final flex child. Do not introduce extra outer divs; reuse the current structure.
4. Repeat for other document surfaces (requirement/project detail pages) once the shared panel is ready.

**Acceptance**: An icon-only GPU button appears in the navigator’s right-actions area. Clicking it reveals a right-hand inline panel that pushes the content aside (no overlay). Clicking again (or the panel’s close button) hides it and returns the layout to full width.

---

### Phase 3: Shared Chat UI Component (Messages, Input, Settings Panel)
**Goal**: Build reusable `ChatInterface` component that renders in both Dialog and Sheet using shadcn primitives only. Populate with static placeholder content to pass UI UAT—no timers, random helpers, or networking.

#### Layout Structure (Tab + Panel)
- **Chat container**: `Card` + `ScrollArea` combination that houses everything. No custom wrappers; use shadcn `Card`, `CardHeader`, `CardContent`, `CardFooter`.
- **Toolbar (CardHeader)**: left-aligned title (`Typography`), optional action buttons (`Button` with `size="icon"`). Same component used for `/ai` tab and inline panel.
- **Message area (CardContent)**: `ScrollArea` that lists placeholder messages (user + assistant). Uses shadcn `Avatar`, `Badge`, etc., for bubble styling. If no messages exist, render the “Getting started” buttons centered as default state.
- **Composer (CardFooter)**: current composer component (Select, Textarea, buttons) built entirely from shadcn primitives. No bespoke wrappers—just Tailwind classes on top of `Select`, `Textarea`, and `Button`.
- **Variant props**: `ChatInterface` accepts `variant="tab" | "panel"` so we can adjust padding and max-width with Tailwind classes, not custom components. Default is `tab`; panel simply adds `className="w-[360px]"` from the caller.

**Tasks**:
1. Create static placeholder data `src/data/speqq-ai-placeholders.ts`:
   ```ts
   export const placeholderConversations = [
     { id: "conv-1", title: "PRD for new feature", updatedAt: "2h ago" },
     { id: "conv-2", title: "Roadmap questions", updatedAt: "1d ago" },
   ];

   export const placeholderMessages = [
     { id: "m-1", role: "user", content: "Summarize this requirement." },
     { id: "m-2", role: "assistant", content: "Here's a high-level summary of the doc…" },
   ];
   ```

2. Create core chat UI `src/components/workspace/speqq-ai/chat-interface.tsx`:
   ```tsx
   import { useState } from 'react';
   import { ScrollArea } from '@/components/ui/scroll-area';
   import { Button } from '@/components/ui/button';
   import { Input } from '@/components/ui/input';
   import { Send } from 'lucide-react';
   import { placeholderMessages } from "@/data/speqq-ai-placeholders";

   type Message = { id: string; role: "user" | "assistant"; content: string };

   export function ChatInterface({
     conversationId,
     showSettings = false
   }: {
     conversationId?: string;
     showSettings?: boolean;
   }) {
     const [messages] = useState<Message[]>(placeholderMessages);
     const [input, setInput] = useState('');
     const handleSend = (event: React.FormEvent<HTMLFormElement>) => {
       event.preventDefault();
       setInput(""); // purely visual reset; no message mutations until Phase 4
     };

     return (
       <div className="flex flex-col h-full">
         {showSettings && <ChatSettings />}
         <ScrollArea className="flex-1 px-4">
           {messages.map(m => (
             <div key={m.id} className={m.role === 'user' ? 'text-right mb-4' : 'text-left mb-4'}>
               <div className={`inline-block p-3 rounded-lg ${m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                 {m.content}
               </div>
             </div>
           ))}
         </ScrollArea>
         <div className="p-4 border-t">
           <form onSubmit={handleSend} className="flex gap-2">
             <Input
               value={input}
               onChange={(e) => setInput(e.target.value)}
               placeholder="Ask or search Speqq..."
             />
             <Button type="submit" size="icon"><Send className="h-4 w-4" /></Button>
           </form>
         </div>
       </div>
     );
   }
   ```

3. Create settings panel `src/components/workspace/speqq-ai/chat-settings.tsx`:
   ```tsx
   import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
   import { Switch } from '@/components/ui/switch';
   import { Label } from '@/components/ui/label';

   export function ChatSettings() {
     return (
       <div className="p-4 border-b space-y-3">
         {/* Model Selector */}
         <div className="flex items-center justify-between">
           <Label>Model</Label>
           <Select defaultValue="gpt-4">
             <SelectTrigger className="w-[180px]">
               <SelectValue />
             </SelectTrigger>
             <SelectContent>
               <SelectItem value="gpt-4">GPT-4 Turbo</SelectItem>
               <SelectItem value="gpt-3.5">GPT-3.5 Turbo</SelectItem>
               <SelectItem value="claude-opus">Claude Opus</SelectItem>
               <SelectItem value="claude-sonnet">Claude Sonnet</SelectItem>
               <SelectItem value="claude-haiku">Claude Haiku</SelectItem>
             </SelectContent>
           </Select>
         </div>

         {/* Context Toggle */}
         <div className="flex items-center justify-between">
           <Label>Use current document as context</Label>
           <Switch defaultChecked />
         </div>

         {/* Source Selector */}
         <div className="flex items-center justify-between">
           <Label>Search sources</Label>
           <Select defaultValue="workspace">
             <SelectTrigger className="w-[180px]">
               <SelectValue />
             </SelectTrigger>
             <SelectContent>
               <SelectItem value="workspace">Workspace</SelectItem>
               <SelectItem value="teamspace">Team Space</SelectItem>
               <SelectItem value="web">Web (coming soon)</SelectItem>
             </SelectContent>
           </Select>
         </div>
       </div>
     );
   }
   ```

4. Replace Dialog/Sheet stubs with `<ChatInterface>`:
   - In `SpeqqAIDialog`: Replace stub div with `<ChatInterface showSettings />`
   - In `SpeqqAISheet`: Replace stub div with `<ChatInterface showSettings />`

**Acceptance**: Both Dialog (sidebar) and Sheet (FAB) show identical chat UI. User can type message, see mock response after 1 second. Settings panel shows model/context/source dropdowns (non-functional, just visual).

---

### Phase 4: Chat History Sidebar + Conversation Switching
**Goal**: Add left sidebar to chat interface showing conversation history. Clicking switches active conversation (using mocked data).

**Tasks**:
1. Create conversation list component `src/components/workspace/speqq-ai/conversation-list.tsx`:
   ```tsx
   import { ScrollArea } from '@/components/ui/scroll-area';
   import { Button } from '@/components/ui/button';
   import { MessageSquare, Plus } from 'lucide-react';
   import { placeholderConversations } from '@/data/speqq-ai-placeholders';

   export function ConversationList({
     activeId,
     onSelect,
     onNew
   }: {
     activeId?: string;
     onSelect: (id: string) => void;
     onNew: () => void;
   }) {
     return (
       <div className="w-64 border-r flex flex-col h-full">
         <div className="p-2 border-b">
           <Button onClick={onNew} size="sm" className="w-full gap-2">
             <Plus className="h-4 w-4" /> New Chat
           </Button>
         </div>
         <ScrollArea className="flex-1">
           <div className="p-2 space-y-1">
             {placeholderConversations.map(conv => (
               <Button
                 key={conv.id}
                 variant={conv.id === activeId ? 'secondary' : 'ghost'}
                 size="sm"
                 className="w-full justify-start gap-2"
                 onClick={() => onSelect(conv.id)}
               >
                 <MessageSquare className="h-4 w-4" />
                 <span className="truncate">{conv.title}</span>
               </Button>
             ))}
           </div>
         </ScrollArea>
       </div>
     );
   }
   ```

2. Update `ChatInterface` to accept `conversationId` and show history panel:
   - Add `<ConversationList>` as left column
   - Load mocked messages when `conversationId` changes
   - Use flex layout: `<div className="flex h-full"><ConversationList /><ChatInterface /></div>`

3. Wire conversation state:
   - In Dialog/Sheet wrappers, add `const [activeConvId, setActiveConvId] = useState<string>()`
   - Pass to `<ChatInterface conversationId={activeConvId} onConversationChange={setActiveConvId} />`

**Acceptance**: Chat interface shows left sidebar with mocked conversation list. Clicking conversation loads its messages. "New Chat" button clears messages and starts fresh conversation.

---

### Phase 5: Backend Integration (Database + Real AI)
**Goal**: Replace mocked data with Prisma models and real AI API routes. This phase happens AFTER all UI is approved.

**Tasks**:
1. **Prisma Schema**:
   ```prisma
   model ChatConversation {
     conversationId   String      @id @default(uuid()) @map("conversation_id")
     workspaceId      String      @map("workspace_id")
     userId           String      @map("user_id")
     title            String      @default("New conversation")
     contextDocumentId String?    @map("context_document_id") // requirement_id, project_id, etc.
     contextDocumentType String?  @map("context_document_type") // 'requirement', 'project', etc.
     createdAt        DateTime    @default(now()) @map("created_at")
     updatedAt        DateTime    @updatedAt @map("updated_at")

     workspace Workspace @relation(...)
     user      User      @relation(...)
     messages  ChatMessage[]

     @@index([workspaceId, userId])
     @@map("chat_conversations")
   }

   model ChatMessage {
     messageId      String   @id @default(uuid()) @map("message_id")
     conversationId String   @map("conversation_id")
     role           String   @map("role") // 'user' | 'assistant'
     content        String   @map("content") @db.Text
     model          String?  @map("model") // 'gpt-4', 'claude-opus', etc.
     createdAt      DateTime @default(now()) @map("created_at")

     conversation ChatConversation @relation(...)

     @@index([conversationId])
     @@map("chat_messages")
   }
   ```

2. **API Routes**:
   - `POST /api/ai/conversations` — Create new conversation
   - `GET /api/ai/conversations` — List user's conversations
   - `GET /api/ai/conversations/[id]` — Get conversation with messages
   - `POST /api/ai/conversations/[id]/messages` — Send message, stream AI response
   - Use Vercel AI SDK `streamText` with dynamic model selection
   - Add inline auth guard (session + workspace membership check)

3. **Replace Mock Data**:
   - Update `ChatInterface` to use `useChat` from `ai/react`
   - Wire conversation list to fetch from `/api/ai/conversations`
   - Save messages to database via API route
   - Remove all `mock-chat.ts` imports

4. **Environment Variables**:
   ```env
   OPENAI_API_KEY=sk-...
   ANTHROPIC_API_KEY=sk-ant-...
   ```

**Acceptance**: Chat uses real AI models (OpenAI GPT-4, Claude). Conversations persist across sessions. History sidebar loads real data from database.

## User Journeys

### Journey 1: Sidebar AI Chat (Global)
1. User clicks "Speqq AI" in sidebar
2. Full-screen dialog opens with:
   - Left: Conversation history sidebar
   - Right: Active chat interface with settings panel (model, context, sources)
3. User types "Help me write a PRD" → mock response appears after 1 second
4. User clicks model dropdown → selects "Claude Opus" (visual only, no backend)
5. User continues conversation
6. User clicks conversation in history → loads that conversation's messages
7. User closes dialog → reopens → sees same conversations (Phase 1-4 uses localStorage, Phase 5 uses database)

### Journey 2: Document FAB Chat (Contextual)
1. User opens a requirement in Files page
2. FAB (MessageSquare icon) appears in bottom-right corner
3. User clicks FAB → right-anchored Sheet opens with:
   - Same chat interface as Dialog
   - "Use current document as context" toggle auto-enabled
   - Settings show current document type (requirement)
4. User asks "Summarize this requirement" → mock response
5. User closes Sheet → returns to requirement
6. User reopens FAB → conversation persists (same conversation ID)

### Journey 3: Conversation History Management
1. User has 5 existing conversations (from mocked data or previous sessions)
2. User opens Speqq AI (sidebar or FAB)
3. Left sidebar shows all conversations with titles
4. User clicks "New Chat" → current conversation clears, fresh chat starts
5. User sends message → conversation auto-titled (Phase 5: AI generates title)
6. User switches between conversations → messages load instantly

### Journey 4: Model + Source Selection (Visual Only, Phase 1-4)
1. User opens Speqq AI
2. Settings panel shows:
   - Model selector: GPT-4 Turbo (default)
   - Context toggle: OFF (for sidebar), ON (for FAB)
   - Source selector: Workspace (default)
3. User changes model to "Claude Sonnet" → selection persists in dropdown (no backend effect until Phase 5)
4. User toggles "Web" source → shows "coming soon" badge (stubbed for Phase 5)

## Milestones & UAT (Aligned with Phases)

### Milestone 1 — Sidebar Button + Dialog Shell (Phase 1)
**Scope**: Add "Speqq AI" sidebar button, open full-screen Dialog with stub text.

**UAT**:
- [ ] "Speqq AI" button visible in sidebar between Projects and Marketplace
- [ ] Button shows Sparkles icon
- [ ] Clicking button opens full-screen dialog
- [ ] Dialog title reads "Speqq AI"
- [ ] Dialog shows stub text: "Dialog stub - chat UI coming in Phase 2"
- [ ] Close button (X) closes dialog
- [ ] ESC key closes dialog
- [ ] No tab appears in tab bar when dialog opens

### Milestone 2 — FAB + Sheet Shell (Phase 2)
**Scope**: Add FAB to Files and Projects pages, open right-anchored Sheet with stub text.

**UAT**:
- [ ] FAB (MessageSquare icon) appears in bottom-right corner of Files page
- [ ] FAB appears in bottom-right corner of Projects page
- [ ] Clicking FAB opens right-anchored Sheet
- [ ] Sheet width is ~480-540px
- [ ] Sheet title reads "Speqq AI"
- [ ] Sheet shows stub text: "Sheet stub - chat UI coming in Phase 2"
- [ ] Close button closes Sheet
- [ ] Clicking outside Sheet closes it (shadcn default behavior)

### Milestone 3 — Chat UI + Mocked Responses (Phase 3)
**Scope**: Replace stubs with full chat interface (messages, input, settings). Use mock AI responses.

**UAT**:
- [ ] Dialog shows chat interface with 3 sections: settings panel (top), messages (middle), input (bottom)
- [ ] Sheet shows identical chat interface
- [ ] Settings panel displays: Model dropdown (GPT-4, GPT-3.5, Claude models), Context toggle, Source selector
- [ ] User can type message in input field
- [ ] Pressing Enter or clicking Send button adds message to chat
- [ ] Mock AI response appears after ~1 second delay
- [ ] User message appears right-aligned with primary background
- [ ] AI message appears left-aligned with muted background
- [ ] Messages scroll correctly in ScrollArea
- [ ] Model/context/source selections persist in UI (no backend effect)

### Milestone 4 — Conversation History (Phase 4)
**Scope**: Add conversation list sidebar, support switching conversations.

**UAT**:
- [ ] Chat interface shows left sidebar (width ~256px) with conversation list
- [ ] "New Chat" button appears at top of conversation list
- [ ] Mocked conversations display with titles and MessageSquare icons
- [ ] Clicking conversation loads its messages in main chat area
- [ ] Active conversation highlighted in list (secondary variant)
- [ ] Clicking "New Chat" clears messages, starts fresh conversation
- [ ] Conversations persist when dialog/sheet closes and reopens (localStorage)
- [ ] Both Dialog and Sheet show same conversation list

### Milestone 5 — Backend Integration (Phase 5)
**Scope**: Add database models, API routes, real AI integration.

**UAT**:
- [ ] Conversations persist to database (not localStorage)
- [ ] Conversation list loads from `/api/ai/conversations`
- [ ] Sending message POSTs to `/api/ai/conversations/[id]/messages`
- [ ] AI response streams from real model (GPT-4 or Claude)
- [ ] Changing model dropdown affects which AI provider is used
- [ ] Context toggle includes/excludes document in system prompt
- [ ] Source selector filters data sources (stub for MVP, backend TBD)
- [ ] Conversations tied to workspace + user (auth guard enforced)
- [ ] Opening FAB on document auto-loads conversation for that document (if exists)

## Acceptance Criteria
- Sidebar has "Speqq AI" button between Projects and Marketplace with Sparkles icon
- Button opens full-screen modal dialog (not a tab)
- Dialog shows chat interface with message history, input field, send button
- AI responses stream in real-time using Vercel AI SDK
- Quick action buttons trigger pre-defined prompts
- API route is protected by workspace membership auth (inline guard, no custom helper)
- All UI uses shadcn components (Dialog, ScrollArea, Button, Input, Card, etc.)
- No custom AI wrappers—only Vercel AI SDK `useChat` hook
- Messages are ephemeral (no persistence for MVP)
- Keyboard shortcut (Cmd/Ctrl + K) is stretch goal, not required for MVP

## Non-Goals (Future Enhancements)
- **Message persistence**: Store conversations in database for history
- **Multi-turn context**: Maintain conversation state across dialog open/close cycles
- **Inline AI**: Notion-style inline AI within requirement editor (separate feature)
- **AI actions**: Direct creation of requirements/roadmaps from AI responses (requires additional API wiring)
- **RAG/Vector search**: Semantic search over workspace data (requires vector DB setup)
- **Custom AI models**: Fine-tuned models or custom prompts (use GPT-4 for MVP)

## Environment Variables
Add to `.env` and document in README:
```env
OPENAI_API_KEY=sk-...
```

## Dependencies
Verify/install:
```bash
npm install ai @ai-sdk/openai
```

## Design Tokens (shadcn)
- AI button: Sparkles icon, default sidebar button styling
- Dialog: `max-w-4xl h-[90vh]`, standard shadcn Dialog
- Message bubbles: Card component with `variant="outline"` for user, `variant="default"` for AI
- AI avatar: Circular div with gradient background + Sparkles icon centered
- Input: Full width with Send button (icon-only, size="icon")

## Security Notes
- API route MUST include auth guard (session + membership check)
- Do NOT expose raw OpenAI responses without sanitization (Vercel AI SDK handles this)
- Do NOT allow users to inject system prompts (validate message roles)
- Rate limiting recommended (future): Use Vercel's edge middleware or Upstash rate limiting

## Testing Checklist
- [ ] API route returns 401 for unauthenticated requests
- [ ] API route returns 403 for non-workspace members
- [ ] Dialog opens when sidebar button clicked
- [ ] Messages render in correct order (user right, AI left)
- [ ] Streaming responses appear character-by-character
- [ ] Input field clears after submit
- [ ] Send button disables during loading
- [ ] Quick actions trigger correct prompts
- [ ] Close button (X) and ESC key close dialog
- [ ] Dialog does NOT create a tab in tab bar
- [ ] Opening dialog multiple times starts fresh conversation (no persistence)

## Documentation Updates
- Update README with OPENAI_API_KEY setup instructions
- Add "Speqq AI" section to user-facing docs (if any)
- Document quick actions and their prompts for future expansion

## Open Questions (Resolve Before Implementation)
1. Which OpenAI model? (Recommend `gpt-4-turbo` for quality, `gpt-3.5-turbo` for speed/cost)
2. System prompt content? (Define AI personality, capabilities, constraints)
3. Quick actions list? (Finalize 3-5 starter prompts)
4. Message persistence? (Explicitly out of scope for MVP, confirm with stakeholders)
5. Keyboard shortcut priority? (Cmd/Ctrl + K conflicts with browser search—use Cmd+Shift+K instead?)

## Success Metrics (Post-Launch)
- % of users who click "Speqq AI" button in first session
- Average messages per AI conversation
- Most-used quick actions
- User feedback on AI response quality (qualitative)
