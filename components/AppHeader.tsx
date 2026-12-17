"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Tab = { href: string; label: string };

const AREAS = {
  teacher: {
    label: "Teacher",
    subtitle: "Paste the homework, check the preview and publish it for your student.",
    tabs: [
      { href: "/teacher", label: "Homework" },
      { href: "/teacher/new", label: "New homework" },
    ],
  },
  student: {
    label: "Student",
    subtitle: "Your English homework. Pick your answers and submit.",
    tabs: [{ href: "/student", label: "My homework" }],
  },
} satisfies Record<string, { label: string; subtitle: string; tabs: Tab[] }>;

export default function AppHeader({ area }: { area: keyof typeof AREAS }) {
  const pathname = usePathname();
  const cfg = AREAS[area];
  const home = `/${area}`;
  const active = (href: string) =>
    href === home ? pathname === home || pathname.startsWith(`${home}/homework`) : pathname.startsWith(href);

  return (
    <header className="top">
      <div className="wrap">
        <h1>
          <Link href="/">
            English <mark>homework</mark>
          </Link>
          <span className="role">{cfg.label}</span>
        </h1>
        <p>{cfg.subtitle}</p>
        <nav className="tabs">
          {cfg.tabs.map((t) => (
            <Link key={t.href} href={t.href} aria-current={active(t.href) ? "page" : undefined}>
              {t.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
