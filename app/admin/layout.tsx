import Link from "next/link";

const NAV_ITEMS = [
  { href: "/admin/providers", label: "Providers" },
  { href: "/admin/models", label: "Models" },
  { href: "/admin/skills", label: "Skills" },
  { href: "/admin/tools", label: "Tools" },
  { href: "/admin/agents", label: "Agents" },
  { href: "/admin/runtime", label: "Runtime" },
  { href: "/admin/audit", label: "Audit" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen">
      <aside className="w-56 border-r border-border bg-muted/30 p-4">
        <Link href="/" className="mb-6 block text-sm font-semibold">
          NullClaw Console
        </Link>
        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="flex-1 overflow-y-auto p-6">{children}</main>
    </div>
  );
}
