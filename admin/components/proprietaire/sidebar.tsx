"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck } from "lucide-react";
import { isActive, OWNER_NAV } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { useOwner } from "./owner-context";

/** Pages of the owner space. Also used in the mobile menu (topbar). */
export function OwnerNavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Navigation principale" className="flex flex-col gap-1">
      {OWNER_NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={onNavigate}
          aria-current={isActive(pathname, item.href) ? "page" : undefined}
          className={cn(
            "flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-semibold hover:bg-muted",
            isActive(pathname, item.href) && "bg-secondary font-bold text-secondary-foreground",
          )}
        >
          <item.icon className="size-4" aria-hidden />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function OwnerSidebar() {
  const { shop } = useOwner();

  return (
    <aside className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col gap-6 border-r bg-card p-4 lg:flex">
      <div className="flex items-center gap-3 px-2">
        <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <CalendarCheck className="size-5" aria-hidden />
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="font-extrabold">Sérénité RDV</span>
          <span className="truncate text-xs text-muted-foreground">{shop?.name}</span>
        </div>
      </div>
      <OwnerNavLinks />
    </aside>
  );
}
