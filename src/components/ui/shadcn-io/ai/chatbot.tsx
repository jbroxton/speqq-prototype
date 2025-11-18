"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ui/shadcn-io/ai/conversation";
import { Message, MessageAvatar, MessageContent } from "@/components/ui/shadcn-io/ai/message";
import {
  PromptInput,
  PromptInputButton,
  PromptInputModelSelect,
  PromptInputModelSelectContent,
  PromptInputModelSelectItem,
  PromptInputModelSelectTrigger,
  PromptInputModelSelectValue,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
} from "@/components/ui/shadcn-io/ai/prompt-input";
import { Reasoning, ReasoningContent, ReasoningTrigger } from "@/components/ui/shadcn-io/ai/reasoning";
import { Response } from "@/components/ui/shadcn-io/ai/response";
import { Source, Sources, SourcesContent, SourcesTrigger } from "@/components/ui/shadcn-io/ai/source";
import type { ChatStatus } from "ai";
import { Mic, Paperclip, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

type ChatbotMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  avatar?: string;
  name?: string;
  reasoning?: string;
  sources?: Array<{ id: string; title: string; url: string }>;
};

const INITIAL_MESSAGES: ChatbotMessage[] = [
  {
    id: "assistant-1",
    role: "assistant",
    content: "Hi there! Ask me to summarize a requirement, draft a roadmap update, or explore your backlog.",
    name: "Speqq AI",
    avatar: "https://avatar.vercel.sh/speqq-ai",
    reasoning: "Scanning workspace context and roadmap milestones to keep responses contextual.",
    sources: [
      { id: "source-1", title: "Growth Initiative PRD", url: "#" },
      { id: "source-2", title: "Sprint 24 Roadmap", url: "#" },
    ],
  },
  {
    id: "user-1",
    role: "user",
    content: "Give me a quick update on the Growth Initiative.",
    name: "You",
    avatar: "https://avatar.vercel.sh/user",
  },
];

const MODEL_OPTIONS = [
  { value: "gpt-4o", label: "GPT-4o" },
  { value: "gpt-4o-mini", label: "GPT-4o mini" },
  { value: "claude-3.5-sonnet", label: "Claude 3.5 Sonnet" },
] as const;

export type AIChatbotProps = {
  className?: string;
};

export function AIChatbot({ className }: AIChatbotProps) {
  const [messages, setMessages] = useState<ChatbotMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<ChatStatus>("idle");
  const [selectedModel, setSelectedModel] = useState<string>(MODEL_OPTIONS[0]?.value ?? "gpt-4o");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = input.trim();
    if (!value) return;

    const userMessage: ChatbotMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: value,
      name: "You",
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setStatus("submitted");

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: `Here's a placeholder response for “${value}”. Once wired to the real API this will stream live output.`,
          name: "Speqq AI",
          avatar: "https://avatar.vercel.sh/speqq-ai",
          reasoning: "Referenced the latest requirement status and planning docs to craft this answer.",
          sources: [
            { id: `source-${Date.now()}-1`, title: "Workspace summary", url: "#" },
            { id: `source-${Date.now()}-2`, title: "Executive sync notes", url: "#" },
          ],
        },
      ]);
      setStatus("idle");
    }, 600);
  };

  const resetChat = () => {
    setMessages(INITIAL_MESSAGES);
    setInput("");
    setStatus("idle");
  };

  const selectedModelLabel = MODEL_OPTIONS.find((model) => model.value === selectedModel)?.label ?? selectedModel;

  return (
    <div className={cn("flex h-full w-full flex-col gap-4 bg-card p-4 shadow-sm", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-transparent text-sm">
        <div className="flex items-center gap-3 font-medium">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            AI Assistant
          </div>
          <span className="text-muted-foreground">|</span>
          <span className="text-muted-foreground">{selectedModelLabel}</span>
        </div>
        <Button variant="ghost" size="sm" className="gap-2" onClick={resetChat}>
          Reset
        </Button>
      </div>

      <Conversation className="flex-1">
        <ConversationContent className="flex flex-col gap-4 px-4 py-6">
          {messages.map((message) => (
            <Message key={message.id} from={message.role}>
              <MessageContent>
                {message.role === "assistant" ? (
                  <>
                    <Response>{message.content}</Response>
                    {message.reasoning ? (
                      <Reasoning defaultOpen={false}>
                        <ReasoningTrigger />
                        <ReasoningContent>{message.reasoning}</ReasoningContent>
                      </Reasoning>
                    ) : null}
                    {message.sources?.length ? (
                      <Sources>
                        <SourcesTrigger count={message.sources.length} />
                        <SourcesContent>
                          {message.sources.map((source) => (
                            <Source key={source.id} href={source.url} title={source.title} />
                          ))}
                        </SourcesContent>
                      </Sources>
                    ) : null}
                  </>
                ) : (
                  <p>{message.content}</p>
                )}
              </MessageContent>
              <MessageAvatar
                src={message.role === "assistant" ? undefined : message.avatar ?? `https://avatar.vercel.sh/${message.role}`}
                className={cn(message.role === "assistant" ? "bg-blue-500 text-white ring-transparent" : "")}
              />
            </Message>
          ))}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>
      <PromptInput className="bg-[color-mix(in_oklab,var(--background),transparent_90%)]" onSubmit={handleSubmit}>
        <PromptInputTextarea
          autoFocus
          placeholder="Type your message..."
          value={input}
          onChange={(event) => setInput(event.target.value)}
        />
        <PromptInputToolbar className="items-center gap-3 px-3 pb-3 pt-2">
          <PromptInputTools>
            <PromptInputButton type="button" aria-label="Attach file">
              <Paperclip className="size-4" />
              Attach
            </PromptInputButton>
            <PromptInputButton type="button" aria-label="Voice input">
              <Mic className="size-4" />
              Voice
            </PromptInputButton>
            <PromptInputButton type="button" aria-label="Magic prompt">
              <Sparkles className="size-4" />
              Magic
            </PromptInputButton>
          </PromptInputTools>

          <div className="flex items-center gap-3">
            <PromptInputModelSelect value={selectedModel} onValueChange={setSelectedModel}>
              <PromptInputModelSelectTrigger className="w-[120px] justify-between">
                <PromptInputModelSelectValue />
              </PromptInputModelSelectTrigger>
              <PromptInputModelSelectContent>
                <PromptInputModelSelectItem value="gpt-4o">GPT-4o</PromptInputModelSelectItem>
                <PromptInputModelSelectItem value="gpt-4o-mini">GPT-4o mini</PromptInputModelSelectItem>
                <PromptInputModelSelectItem value="claude-3.5-sonnet">Claude 3.5 Sonnet</PromptInputModelSelectItem>
              </PromptInputModelSelectContent>
            </PromptInputModelSelect>

            <PromptInputSubmit disabled={!input.trim()} status={status} />
          </div>
        </PromptInputToolbar>
      </PromptInput>
    </div>
  );
}
