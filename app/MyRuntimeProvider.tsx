"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  AssistantRuntimeProvider,
  type ThreadMessage,
} from "@assistant-ui/react";
import { HttpAgent } from "@ag-ui/client";
import { useAgUiRuntime } from "@assistant-ui/react-ag-ui";
import {
  createEmptyThreadState,
  loadThreadState,
  saveThreadState,
  type StoredThreadState,
} from "@/lib/threads/thread-storage";

function createThreadId() {
  return globalThis.crypto?.randomUUID?.() ?? `thread_${Date.now()}`;
}

function loadInitialThreadState(): StoredThreadState<ThreadMessage> {
  if (typeof window !== "undefined") {
    const stored = loadThreadState<ThreadMessage>(window.localStorage);
    if (stored) return stored;
  }

  return createEmptyThreadState<ThreadMessage>(createThreadId());
}

function persistThreadState(state: StoredThreadState<ThreadMessage>) {
  if (typeof window === "undefined") return;
  saveThreadState(window.localStorage, state);
}

export function MyRuntimeProvider({
  children,
}: Readonly<{ children: ReactNode }>) {
  const agentUrl = "/api/agui/agent";

  // Client-side thread storage. Phase 1 keeps this local; the API-backed
  // message store will replace it when persistence moves to the BFF database.
  const initialThreadStateRef = useRef<StoredThreadState<ThreadMessage> | null>(
    null
  );
  const [currentThreadId, setCurrentThreadId] = useState<string>(() => {
    const initialState = loadInitialThreadState();
    initialThreadStateRef.current = initialState;
    return initialState.currentThreadId;
  });
  const threadsRef = useRef<Map<string, StoredThreadState<ThreadMessage>["threads"][number]>>(
    new Map(initialThreadStateRef.current?.threads.map((thread) => [thread.id, thread]) ?? [])
  );

  function persistCurrentThreads(nextCurrentThreadId = currentThreadId) {
    persistThreadState({
      currentThreadId: nextCurrentThreadId,
      threads: Array.from(threadsRef.current.values()),
    });
  }

  const agent = useMemo(
    () =>
      new HttpAgent({
        url: agentUrl,
        headers: { Accept: "text/event-stream" },
      }),
    [agentUrl]
  );

  const threadListAdapter = useMemo(
    () => ({
      threadId: currentThreadId,
      onSwitchToNewThread: async () => {
        const newId = createThreadId();
        threadsRef.current.set(newId, { id: newId, messages: [] });
        persistCurrentThreads(newId);
        setCurrentThreadId(newId);
      },
      onSwitchToThread: async (threadId: string) => {
        const thread = threadsRef.current.get(threadId);
        if (!thread) throw new Error(`Thread ${threadId} not found`);
        persistCurrentThreads(threadId);
        setCurrentThreadId(threadId);
        return { messages: thread.messages };
      },
    }),
    [currentThreadId]
  );

  const runtime = useAgUiRuntime({
    agent,
    showThinking: false,
    adapters: {
      threadList: threadListAdapter,
    },
  });

  // Persist messages to threadsRef when they change
  useEffect(() => {
    return runtime.thread.subscribe(() => {
      threadsRef.current.set(currentThreadId, {
        id: currentThreadId,
        messages: runtime.thread.getState().messages,
      });
      persistCurrentThreads();
    });
  }, [runtime, currentThreadId]);

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      {children}
    </AssistantRuntimeProvider>
  );
}
