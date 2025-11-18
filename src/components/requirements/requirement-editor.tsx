"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import UniqueId from "@tiptap/extension-unique-id";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { common, createLowlight } from "lowlight";
import HardBreak from "@tiptap/extension-hard-break";
import HorizontalRule from "@tiptap/extension-horizontal-rule";
import Highlight from "@tiptap/extension-highlight";
import { Color } from "@tiptap/extension-color";
import { TextStyle } from "@tiptap/extension-text-style";
import { DragHandle } from "@tiptap/extension-drag-handle-react";
import {
  Bold,
  Heading1,
  Heading2,
  Italic,
  List,
  ListOrdered,
  MoreHorizontal,
  Quote,
  Strikethrough,
  Undo,
  Redo,
  Link2,
  Code,
  Highlighter,
  Minus,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import type { ReactNode } from "react";

type RequirementEditorProps = {
  title: string;
  body: string;
  onTitleChange: (value: string) => void;
  onBodyChange: (value: string) => void;
  isSaving?: boolean;
  className?: string;
  propertiesTrigger?: ReactNode;
  showTitleInput?: boolean;
  layout?: "default" | "compact";
};

const MIN_BODY_HTML = "<p></p>";

type OutlineItem = {
  id: string;
  anchorId?: string | null;
  text: string;
  level: number;
  position: number;
};

export function RequirementEditor({
  title,
  body,
  onTitleChange,
  onBodyChange,
  isSaving = false,
  className,
  propertiesTrigger,
  showTitleInput = true,
  layout = "default",
}: RequirementEditorProps) {
  const [outlineItems, setOutlineItems] = useState<OutlineItem[]>([]);
  const [activeOutlineId, setActiveOutlineId] = useState<string | null>(null);
  const [copiedAnchorId, setCopiedAnchorId] = useState<string | null>(null);
  const isCompact = layout === "compact";
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const [isToolbarOverflowing, setIsToolbarOverflowing] = useState(false);

  const lowlight = useMemo(() => createLowlight(common), []);

  const editor = useEditor({
    extensions: [
      UniqueId.configure({
        attributeName: "id",
        types: ["heading"],
      }),
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
        codeBlock: false,
        hardBreak: false,
        horizontalRule: false,
      }),
      CodeBlockLowlight.configure({
        lowlight,
      }),
      HardBreak,
      HorizontalRule,
      Highlight.configure({
        multicolor: false,
      }),
      TextStyle,
      Color,
      DragHandle,
      Placeholder.configure({
        placeholder: "Describe your feature here…",
      }),
    ],
    content: body || MIN_BODY_HTML,
    autofocus: false,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "prose prose-sm dark:prose-invert focus:outline-none max-w-full whitespace-pre-wrap break-words min-h-[100px] text-foreground font-editor",
      },
    },
    onUpdate({ editor: nextEditor }) {
      const nextHtml = nextEditor.getHTML();
      onBodyChange(nextHtml === "<p></p>" ? "" : nextHtml);
    },
  });

  const handleTitleBlur = useCallback(() => {
    const trimmed = title.trim();
    if (trimmed !== title) {
      onTitleChange(trimmed);
    }
  }, [title, onTitleChange]);

  const currentBody = body || "";

  useEffect(() => {
    if (!editor) return;
    const editorHtml = editor.getHTML();
    if (currentBody === "" && editorHtml === MIN_BODY_HTML) {
      return;
    }
    if (editorHtml !== currentBody && !(currentBody === "" && editorHtml === MIN_BODY_HTML)) {
      editor.commands.setContent(currentBody || MIN_BODY_HTML, false);
    }
  }, [currentBody, editor]);

  useEffect(() => {
    if (!editor || isCompact) return;

    const updateOutline = () => {
      const items: OutlineItem[] = [];
      editor.state.doc.descendants((node, pos) => {
        if (node.type.name === "heading") {
          const level = node.attrs.level ?? 1;
          const text = node.textContent.trim() || "Untitled heading";
          const anchorId = (node.attrs as { id?: string }).id ?? null;
          items.push({
            id: `heading-${pos}`,
            anchorId,
            text,
            level,
            position: pos,
          });
        }
      });

      const selectionFrom = editor.state.selection.from;
      let activeId: string | null = null;
      for (let index = items.length - 1; index >= 0; index -= 1) {
        const item = items[index];
        if (selectionFrom >= item.position) {
          activeId = item.id;
          break;
        }
      }

      setOutlineItems(items);
      setActiveOutlineId(activeId);
    };

    updateOutline();
    editor.on("update", updateOutline);
    editor.on("selectionUpdate", updateOutline);

    return () => {
      editor.off("update", updateOutline);
      editor.off("selectionUpdate", updateOutline);
    };
  }, [editor, isCompact]);

  const handleOutlineNavigate = useCallback((item: OutlineItem) => {
    if (!editor) return;
    editor.chain().focus().setTextSelection(item.position).run();
    editor.commands.scrollIntoView();
    if (typeof window !== "undefined" && item.anchorId) {
      const url = new URL(window.location.href);
      url.hash = item.anchorId;
      window.history.replaceState(null, "", url.toString());
    }
  }, [editor]);

  const handleCopyAnchorLink = useCallback(async (item: OutlineItem) => {
    if (!item.anchorId || typeof window === "undefined") {
      return;
    }
    try {
      const url = new URL(window.location.href);
      url.hash = item.anchorId;
      await navigator.clipboard.writeText(url.toString());
      setCopiedAnchorId(item.anchorId);
      window.setTimeout(() => {
        setCopiedAnchorId((current) => (current === item.anchorId ? null : current));
      }, 2000);
    } catch (error) {
      console.error("Failed to copy anchor link", error);
    }
  }, []);

  const toolbarGroups = useMemo(
    () => [
      [
        {
          icon: Bold,
          label: "Bold",
          shortcut: "⌘B",
          action: () => editor?.chain().focus().toggleBold().run(),
          isActive: () => editor?.isActive("bold") ?? false,
          canExecute: () => editor?.can().chain().focus().toggleBold().run() ?? false,
        },
        {
          icon: Italic,
          label: "Italic",
          shortcut: "⌘I",
          action: () => editor?.chain().focus().toggleItalic().run(),
          isActive: () => editor?.isActive("italic") ?? false,
          canExecute: () => editor?.can().chain().focus().toggleItalic().run() ?? false,
        },
        {
          icon: Strikethrough,
          label: "Strikethrough",
          shortcut: "⌘⇧X",
          action: () => editor?.chain().focus().toggleStrike().run(),
          isActive: () => editor?.isActive("strike") ?? false,
          canExecute: () => editor?.can().chain().focus().toggleStrike().run() ?? false,
        },
        {
          icon: Highlighter,
          label: "Highlight",
          action: () => editor?.chain().focus().toggleHighlight().run(),
          isActive: () => editor?.isActive("highlight") ?? false,
          canExecute: () => editor?.can().chain().focus().toggleHighlight().run() ?? false,
        },
      ],
      [
        {
          icon: Heading1,
          label: "Heading 1",
          shortcut: "⌘⌥1",
          action: () => editor?.chain().focus().toggleHeading({ level: 1 }).run(),
          isActive: () => editor?.isActive("heading", { level: 1 }) ?? false,
          canExecute: () => editor?.can().chain().focus().toggleHeading({ level: 1 }).run() ?? false,
        },
        {
          icon: Heading2,
          label: "Heading 2",
          shortcut: "⌘⌥2",
          action: () => editor?.chain().focus().toggleHeading({ level: 2 }).run(),
          isActive: () => editor?.isActive("heading", { level: 2 }) ?? false,
          canExecute: () => editor?.can().chain().focus().toggleHeading({ level: 2 }).run() ?? false,
        },
        {
          icon: Quote,
          label: "Blockquote",
          action: () => editor?.chain().focus().toggleBlockquote().run(),
          isActive: () => editor?.isActive("blockquote") ?? false,
          canExecute: () => editor?.can().chain().focus().toggleBlockquote().run() ?? false,
        },
      ],
      [
        {
          icon: List,
          label: "Bullet list",
          action: () => editor?.chain().focus().toggleBulletList().run(),
          isActive: () => editor?.isActive("bulletList") ?? false,
          canExecute: () => editor?.can().chain().focus().toggleBulletList().run() ?? false,
        },
        {
          icon: ListOrdered,
          label: "Ordered list",
          action: () => editor?.chain().focus().toggleOrderedList().run(),
          isActive: () => editor?.isActive("orderedList") ?? false,
          canExecute: () => editor?.can().chain().focus().toggleOrderedList().run() ?? false,
        },
        {
          icon: Code,
          label: "Code block",
          action: () => editor?.chain().focus().toggleCodeBlock().run(),
          isActive: () => editor?.isActive("codeBlock") ?? false,
          canExecute: () => editor?.can().chain().focus().toggleCodeBlock().run() ?? false,
        },
        {
          icon: Minus,
          label: "Horizontal rule",
          action: () => editor?.chain().focus().setHorizontalRule().run(),
          isActive: () => false,
          canExecute: () => editor?.can().chain().focus().setHorizontalRule().run() ?? false,
        },
      ],
      [
        {
          icon: Undo,
          label: "Undo",
          shortcut: "⌘Z",
          action: () => editor?.chain().focus().undo().run(),
          isActive: () => false,
          canExecute: () => editor?.can().chain().focus().undo().run() ?? false,
        },
        {
          icon: Redo,
          label: "Redo",
          shortcut: "⌘⇧Z",
          action: () => editor?.chain().focus().redo().run(),
          isActive: () => false,
          canExecute: () => editor?.can().chain().focus().redo().run() ?? false,
        },
      ],
    ],
    [editor]
  );

  const dropdownToolbarItems = useMemo(() => toolbarGroups.flat(), [toolbarGroups]);

  useEffect(() => {
    const element = toolbarRef.current;
    if (!element) return;

    const checkOverflow = () => {
      const isOverflowingWidth = element.scrollWidth > element.clientWidth + 1;
      const childElements = Array.from(element.children) as HTMLElement[];
      const hasWrappedChild = childElements.some((child) => child.offsetTop > 0);
      setIsToolbarOverflowing(isOverflowingWidth || hasWrappedChild);
    };

    checkOverflow();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(checkOverflow);
      resizeObserver.observe(element);
    } else {
      window.addEventListener("resize", checkOverflow);
    }

    return () => {
      resizeObserver?.disconnect();
      if (typeof ResizeObserver === "undefined") {
        window.removeEventListener("resize", checkOverflow);
      }
    };
  }, [dropdownToolbarItems, isCompact]);

  const renderToolbarButtons = () => (
    <div className="flex w-full flex-nowrap items-center gap-1 overflow-hidden" ref={toolbarRef}>
      {toolbarGroups.map((group, groupIndex) => (
        <div key={`toolbar-group-${groupIndex}`} className="flex items-center gap-1">
          {group.map(({ icon: Icon, label, shortcut, action, isActive, canExecute }, index) => {
            const isButtonActive = isActive?.() ?? false;
            const canRun = canExecute?.() ?? true;
            const disabled = isSaving || !editor || !canRun;

            return (
              <Tooltip key={`${label}-${index}`}>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    aria-pressed={isButtonActive}
                    variant={isButtonActive ? "secondary" : "ghost"}
                    size="icon"
                    className="h-8 w-8"
                    disabled={disabled}
                    onClick={() => {
                      if (!disabled) {
                        action?.();
                      }
                    }}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">{label}</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  <div className="flex items-center gap-2">
                    <span>{label}</span>
                    {shortcut ? (
                      <kbd className="rounded border border-border/60 bg-background/70 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-muted-foreground">
                        {shortcut}
                      </kbd>
                    ) : null}
                  </div>
                </TooltipContent>
              </Tooltip>
            );
          })}
          {groupIndex < toolbarGroups.length - 1 ? (
            <span className="mx-2 hidden h-5 w-px bg-border/50 md:block" aria-hidden="true" />
          ) : null}
        </div>
      ))}
    </div>
  );

  return (
    <div className={cn("flex min-w-0 flex-col", className)}>
      <div className={cn("bg-muted/20", isCompact ? "px-3 py-2" : "px-4 py-2")}
      >
        <div
          className={cn(
            "flex flex-wrap items-center gap-2",
            isCompact ? "justify-start" : "justify-between"
          )}
        >
          <div className="flex flex-1 items-center gap-2 overflow-hidden">
            <div className="min-w-0 flex-1">
              {renderToolbarButtons()}
            </div>
            {isToolbarOverflowing ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                    <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">More editor actions</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56">
                  {dropdownToolbarItems.map(({ icon: Icon, label, shortcut, action, canExecute }, index) => {
                    const canRun = canExecute?.() ?? true;
                    const disabled = isSaving || !editor || !canRun;
                    return (
                      <DropdownMenuItem
                        key={`${label}-overflow-${index}`}
                        disabled={disabled}
                        onSelect={(event) => {
                          if (disabled) {
                            event.preventDefault();
                            return;
                          }
                          action?.();
                        }}
                      >
                        <Icon className="mr-2 h-4 w-4" aria-hidden="true" />
                        <span className="flex-1">{label}</span>
                        {shortcut ? (
                          <span className="text-xs text-muted-foreground">{shortcut}</span>
                        ) : null}
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </div>
          {propertiesTrigger ? (
            <div className={cn("flex w-full justify-end", !isCompact && "sm:w-auto")}>{propertiesTrigger}</div>
          ) : null}
        </div>
      </div>
      {showTitleInput ? (
        <div className={cn(isCompact ? "px-3" : "px-6", "py-4")}>
          <Input
            value={title}
            onChange={(event) => onTitleChange(event.target.value)}
            onBlur={handleTitleBlur}
            placeholder="Untitled"
            disabled={isSaving}
            className={cn(
              "requirement-title-input !border-0 !bg-transparent !rounded-none !shadow-none focus-visible:!ring-0 focus-visible:!ring-offset-0 focus-visible:!border-transparent focus-visible:!outline-none"
            )}
          />
        </div>
      ) : null}
      <div className={cn("flex min-h-[100px] min-w-0 flex-col", !isCompact && "md:min-h-[100px] md:flex-row")}>
        <div
          className={cn(
            "flex-1 px-6 py-0 text-foreground",
            isCompact ? "px-3" : undefined,
            !isCompact && outlineItems.length ? "md:border-r md:border-border/60" : undefined,
            "min-w-0"
          )}
        >
          {editor ? (
            <EditorContent editor={editor} />
          ) : (
            <div className="text-sm text-muted-foreground">Preparing editor…</div>
          )}
        </div>
        {!isCompact && outlineItems.length ? (
          <aside className="border-t border-border/60 px-4 py-4 text-sm text-muted-foreground md:w-64 md:border-t-0 md:border-l">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Outline</h3>
            <ul className="mt-3 space-y-1">
              {outlineItems.map((item) => (
                <li key={item.id}>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOutlineNavigate(item)}
                      className={cn(
                        "flex-1 rounded-md px-2 py-1 text-left text-sm transition",
                        activeOutlineId === item.id
                          ? "bg-secondary text-secondary-foreground"
                          : "hover:bg-muted/60"
                      )}
                      style={{ paddingLeft: `${Math.max(0, item.level - 1) * 12 + 8}px` }}
                    >
                      <span className="block truncate">{item.text}</span>
                    </button>
                    {item.anchorId ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="h-8 w-8"
                            onClick={() => handleCopyAnchorLink(item)}
                          >
                            <Link2 className="h-4 w-4" aria-hidden="true" />
                            <span className="sr-only">Copy link to {item.text}</span>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent side="bottom">
                          {copiedAnchorId === item.anchorId ? "Copied" : "Copy link"}
                        </TooltipContent>
                      </Tooltip>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </aside>
        ) : null}
      </div>
    </div>
  );
}
