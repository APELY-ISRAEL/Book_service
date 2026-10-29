"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { AppNotification } from "@/types/admin";

/** Bell button of the topbar: opens the notifications panel. Used by both spaces. */
export function Notifications({ initialItems }: { initialItems: AppNotification[] }) {
  const [items, setItems] = useState(initialItems);
  const [open, setOpen] = useState(false);
  const unread = items.filter((item) => !item.read).length;

  function markRead(id?: string) {
    // API: mark one (or every) notification as read.
    setItems(items.map((item) => (!id || item.id === id ? { ...item, read: true } : item)));
  }

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="relative"
        aria-label={unread ? `Notifications, ${unread} non lues` : "Notifications"}
        onClick={() => setOpen(true)}
      >
        <Bell />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white">
            {unread}
          </span>
        )}
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full gap-0 sm:max-w-sm">
          <SheetHeader className="border-b">
            <SheetTitle>Notifications</SheetTitle>
            <SheetDescription>{unread ? `${unread} non lue${unread > 1 ? "s" : ""}` : "Tout est lu"}</SheetDescription>
            {unread > 0 && (
              <Button variant="link" size="sm" className="self-start px-0" onClick={() => markRead()}>
                Tout marquer comme lu
              </Button>
            )}
          </SheetHeader>

          <ul className="flex flex-col overflow-y-auto">
            {items.map((item) => {
              const content = (
                <>
                  <span className="flex items-center gap-2 text-sm font-bold">
                    {!item.read && <span className="size-2 shrink-0 rounded-full bg-primary" aria-label="Non lue" />}
                    {item.title}
                  </span>
                  <span className="text-sm text-muted-foreground">{item.description}</span>
                  <span className="text-xs text-muted-foreground">{item.when}</span>
                </>
              );
              const className = cn("flex w-full flex-col gap-1 border-b p-4 text-left hover:bg-muted", !item.read && "bg-secondary/50");
              return (
                <li key={item.id}>
                  {item.href ? (
                    <Link
                      href={item.href}
                      className={className}
                      onClick={() => {
                        markRead(item.id);
                        setOpen(false);
                      }}
                    >
                      {content}
                    </Link>
                  ) : (
                    <button type="button" className={className} onClick={() => markRead(item.id)}>
                      {content}
                    </button>
                  )}
                </li>
              );
            })}
            {items.length === 0 && <li className="p-6 text-center text-sm text-muted-foreground">Aucune notification.</li>}
          </ul>
        </SheetContent>
      </Sheet>
    </>
  );
}
