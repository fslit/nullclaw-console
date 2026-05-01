"use client";

import { Thread } from "@/components/assistant-ui/thread";
import { RuntimeStatusBadge } from "@/components/runtime/runtime-status-badge";
import { useAui } from "@assistant-ui/react";
import { PlusIcon } from "lucide-react";

function NewThreadButton() {
  const aui = useAui();
  return (
    <button
      type="button"
      onClick={() => aui.threads().switchToNewThread()}
      className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
    >
      <PlusIcon className="size-3.5" />
      New
    </button>
  );
}

export default function ChatPage() {
  return (
    <div className="flex flex-1 flex-col">
      {/* Top bar */}
      <header className="flex items-center justify-between border-b border-border px-6 py-3">
        <div className="flex items-center gap-3">
          <h1 className="text-sm font-medium">Chat</h1>
          <span className="rounded bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
            agent: default
          </span>
        </div>
        <div className="flex items-center gap-3">
          <RuntimeStatusBadge />
          <NewThreadButton />
        </div>
      </header>

      {/* Thread */}
      <Thread />
    </div>
  );
}
