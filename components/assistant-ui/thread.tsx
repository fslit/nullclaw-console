"use client";

import {
  ThreadPrimitive,
  MessagePrimitive,
  ComposerPrimitive,
  ActionBarPrimitive,
} from "@assistant-ui/react";
import { MarkdownTextPrimitive } from "@assistant-ui/react-markdown";
import {
  ArrowDownIcon,
  CopyIcon,
  RefreshCwIcon,
  SendIcon,
  SquareIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function Thread() {
  return (
    <ThreadPrimitive.Root className="flex h-full flex-col bg-background">
      <ThreadPrimitive.Viewport className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4">
          <ThreadPrimitiveEmpty />
          <ThreadPrimitiveMessages />
        </div>
        <ThreadPrimitive.ViewportFooter>
          <ThreadScrollToBottom />
        </ThreadPrimitive.ViewportFooter>
      </ThreadPrimitive.Viewport>

      <div className="border-t border-border bg-background p-4">
        <div className="mx-auto max-w-3xl">
          <ThreadComposer />
        </div>
      </div>
    </ThreadPrimitive.Root>
  );
}

function ThreadPrimitiveEmpty() {
  return (
    <ThreadPrimitive.Empty>
      <div className="flex h-[60vh] flex-col items-center justify-center gap-4">
        <h2 className="text-xl font-semibold text-foreground">
          NullClaw Console
        </h2>
        <p className="text-sm text-muted-foreground">
          Send a message to start chatting
        </p>
      </div>
    </ThreadPrimitive.Empty>
  );
}

function ThreadPrimitiveMessages() {
  return (
    <ThreadPrimitive.Messages
      components={{
        UserMessage: UserMessage,
        AssistantMessage: AssistantMessage,
      }}
    />
  );
}

function UserMessage() {
  return (
    <MessagePrimitive.Root className="flex justify-end py-3">
      <div className="max-w-[80%] rounded-2xl bg-primary px-4 py-2.5 text-primary-foreground">
        <MessagePrimitive.Parts
          components={{
            Text: ({ text }) => (
              <p className="whitespace-pre-wrap text-sm">{text}</p>
            ),
          }}
        />
      </div>
    </MessagePrimitive.Root>
  );
}

function AssistantMessage() {
  return (
    <MessagePrimitive.Root className="flex justify-start py-3">
      <div className="max-w-[85%] space-y-2">
        <div className="rounded-2xl bg-muted px-4 py-2.5">
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <MessagePrimitive.Parts
              components={{
                Text: AssistantTextPart,
                tools: {
                  Fallback: ToolCallFallback,
                },
              }}
            />
          </div>
        </div>
        <AssistantActionBar />
      </div>
    </MessagePrimitive.Root>
  );
}

function AssistantTextPart() {
  return <MarkdownTextPrimitive />;
}

function ToolCallFallback() {
  return (
    <div className="my-2 rounded-lg border border-border bg-background p-3 text-sm">
      <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
        <RefreshCwIcon className="size-3" />
        <span>Tool call</span>
      </div>
    </div>
  );
}

function AssistantActionBar() {
  return (
    <ActionBarPrimitive.Root
      hideWhenRunning
      autohide="not-last"
      autohideFloat="single-branch"
      className="flex gap-1"
    >
      <ActionBarPrimitive.Copy asChild>
        <ToolButton tooltip="Copy">
          <CopyIcon className="size-3.5" />
        </ToolButton>
      </ActionBarPrimitive.Copy>
      <ActionBarPrimitive.Reload asChild>
        <ToolButton tooltip="Regenerate">
          <RefreshCwIcon className="size-3.5" />
        </ToolButton>
      </ActionBarPrimitive.Reload>
    </ActionBarPrimitive.Root>
  );
}

function ThreadComposer() {
  return (
    <ComposerPrimitive.Root className="flex items-end gap-2 rounded-xl border border-input bg-background px-3 py-2 focus-within:ring-2 focus-within:ring-ring">
      <ComposerPrimitive.Input
        className="min-h-[24px] flex-1 resize-none bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none"
        rows={1}
        placeholder="Type a message..."
        autoFocus
      />
      <ComposerPrimitive.Cancel asChild>
        <ToolButton tooltip="Stop generating" variant="destructive">
          <SquareIcon className="size-4" />
        </ToolButton>
      </ComposerPrimitive.Cancel>
      <ComposerPrimitive.Send asChild>
        <ToolButton tooltip="Send">
          <SendIcon className="size-4" />
        </ToolButton>
      </ComposerPrimitive.Send>
    </ComposerPrimitive.Root>
  );
}

function ThreadScrollToBottom() {
  return (
    <ThreadPrimitive.ScrollToBottom asChild>
      <button
        type="button"
        className="fixed bottom-24 right-8 z-10 rounded-full border bg-background p-2 shadow-sm transition-opacity hover:bg-accent"
      >
        <ArrowDownIcon className="size-4" />
      </button>
    </ThreadPrimitive.ScrollToBottom>
  );
}

function ToolButton({
  children,
  tooltip,
  variant = "ghost",
  ...props
}: {
  children: ReactNode;
  tooltip: string;
  variant?: "ghost" | "destructive";
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      title={tooltip}
      className={cn(
        "inline-flex items-center justify-center rounded-md p-1.5 transition-colors",
        variant === "ghost" && "hover:bg-accent text-muted-foreground",
        variant === "destructive" && "hover:bg-destructive/10 text-destructive"
      )}
      {...props}
    >
      {children}
    </button>
  );
}
