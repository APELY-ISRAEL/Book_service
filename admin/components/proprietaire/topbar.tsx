"use client";

import { useState } from "react";
import Link from "next/link";
import { LogOut, Menu, Plus, Settings } from "lucide-react";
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
import { api, clearSession, getSession } from "@/lib/api";
import { initials } from "@/lib/format";
import { NOTIFICATIONS } from "@/mocks/proprietaire";
import { useOwner } from "./owner-context";
import { ShopSwitcher } from "./shop-switcher";
import { OwnerNavLinks } from "./sidebar";

function logout() {
  const session = getSession();
  if (session) api("/auth/logout", { method: "POST", body: { refreshToken: session.refreshToken } }).catch(() => {});
  clearSession();
}

export function OwnerTopbar() {
  const { user } = useOwner();
  const [menuOpen, setMenuOpen] = useState(false);
  const name = `${user.firstName} ${user.lastName}`;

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
          <OwnerNavLinks onNavigate={() => setMenuOpen(false)} />
        </SheetContent>
      </Sheet>

      <ShopSwitcher />
      <div className="flex-1" />

      <Button render={<Link href="/agenda" />} nativeButton={false} className="hidden sm:inline-flex">
        <Plus />
        Nouveau rendez-vous
      </Button>
      <Notifications initialItems={NOTIFICATIONS} />

      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" className="h-10 gap-2 px-2" aria-label="Menu du compte" />}>
          <Avatar size="sm">
            <AvatarFallback>{initials(name)}</AvatarFallback>
          </Avatar>
          <span className="hidden text-sm font-bold sm:inline">{user.firstName}</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel>
              <span className="block font-bold text-foreground">{name}</span>
              Propriétaire
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem render={<Link href="/parametres" />}>
            <Settings />
            Paramètres
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" render={<Link href="/connexion" />} onClick={logout}>
            <LogOut />
            Se déconnecter
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
