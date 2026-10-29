"use client";

import { useState } from "react";
import Link from "next/link";
import { LogOut, Menu, Settings } from "lucide-react";
import { Notifications } from "@/components/notifications";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { initials } from "@/lib/format";
import { ADMIN_ROLE_LABELS } from "@/lib/navigation";
import { CURRENT_ADMIN, NOTIFICATIONS } from "@/mocks/admin";
import { AdminNavLinks } from "./sidebar";

export function AdminTopbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const name = `${CURRENT_ADMIN.firstName} ${CURRENT_ADMIN.lastName}`;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-card px-4 sm:px-6">
      <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Ouvrir le menu" onClick={() => setMenuOpen(true)}>
        <Menu />
      </Button>
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="p-4">
          <SheetHeader className="p-0">
            <SheetTitle>Sérénité RDV</SheetTitle>
          </SheetHeader>
          <AdminNavLinks onNavigate={() => setMenuOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex-1" />

      <Notifications initialItems={NOTIFICATIONS} />

      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" className="h-10 gap-2 px-2" aria-label="Menu du compte" />}>
          <Avatar size="sm">
            <AvatarFallback>{initials(name)}</AvatarFallback>
          </Avatar>
          <span className="hidden text-sm font-bold sm:inline">{CURRENT_ADMIN.firstName}</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel>
              <span className="block font-bold text-foreground">{name}</span>
              {ADMIN_ROLE_LABELS[CURRENT_ADMIN.role]}
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem render={<Link href="/settings" />}>
            <Settings />
            Paramètres
          </DropdownMenuItem>
          {/* API: clear the session before leaving. */}
          <DropdownMenuItem variant="destructive" render={<Link href="/login" />}>
            <LogOut />
            Se déconnecter
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
