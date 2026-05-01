import Link from "next/link";

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen">
      {/* Left rail - thread list placeholder */}
      <aside className="w-64 border-r border-border bg-muted/30 p-4">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/" className="text-sm font-semibold hover:opacity-80">
            NullClaw
          </Link>
        </div>
        <h2 className="mb-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Threads
        </h2>
        <p className="text-sm text-muted-foreground">
          Use the &quot;New&quot; button to start a thread
        </p>
      </aside>

      {/* Main thread area */}
      <main className="flex-1 flex flex-col overflow-hidden">{children}</main>
    </div>
  );
}
