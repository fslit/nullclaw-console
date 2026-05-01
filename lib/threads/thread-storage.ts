export const THREAD_STORAGE_KEY = "nullclaw:threads:v1";

export type ThreadStorage = Pick<Storage, "getItem" | "setItem">;

export type StoredThread<Message = unknown> = {
  id: string;
  messages: readonly Message[];
};

export type StoredThreadState<Message = unknown> = {
  currentThreadId: string;
  threads: StoredThread<Message>[];
};

export function createEmptyThreadState<Message = unknown>(
  threadId: string
): StoredThreadState<Message> {
  return {
    currentThreadId: threadId,
    threads: [{ id: threadId, messages: [] }],
  };
}

export function loadThreadState<Message = unknown>(
  storage: ThreadStorage
): StoredThreadState<Message> | null {
  const raw = storage.getItem(THREAD_STORAGE_KEY);
  if (!raw) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }

  if (!isStoredThreadState(parsed)) return null;

  return parsed as StoredThreadState<Message>;
}

export function saveThreadState<Message>(
  storage: ThreadStorage,
  state: StoredThreadState<Message>
): void {
  storage.setItem(THREAD_STORAGE_KEY, JSON.stringify(state));
}

function isStoredThreadState(value: unknown): value is StoredThreadState {
  if (!value || typeof value !== "object") return false;

  const candidate = value as Partial<StoredThreadState>;
  if (typeof candidate.currentThreadId !== "string") return false;
  if (!Array.isArray(candidate.threads)) return false;

  let hasCurrentThread = false;
  for (const thread of candidate.threads) {
    if (!thread || typeof thread !== "object") return false;

    const storedThread = thread as Partial<StoredThread>;
    if (typeof storedThread.id !== "string") return false;
    if (!Array.isArray(storedThread.messages)) return false;
    if (storedThread.id === candidate.currentThreadId) hasCurrentThread = true;
  }

  return hasCurrentThread;
}
