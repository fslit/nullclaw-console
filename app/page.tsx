import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8">
      <h1 className="text-3xl font-bold">NullClaw Console</h1>
      <p className="text-muted-foreground">
        Lightweight AI Chat frontend powered by AG-UI
      </p>
      <nav className="flex gap-4">
        <Link
          href="/chat"
          className="rounded-md bg-primary px-4 py-2 text-primary-foreground hover:opacity-90"
        >
          Open Chat
        </Link>
        <Link
          href="/admin"
          className="rounded-md bg-secondary px-4 py-2 text-secondary-foreground hover:opacity-90"
        >
          Admin
        </Link>
      </nav>
    </main>
  );
}
