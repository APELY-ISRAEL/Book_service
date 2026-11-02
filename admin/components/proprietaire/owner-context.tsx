"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { api, errorMessage, getSession, type SessionUser } from "@/lib/api";
import type { Shop } from "@/types/proprietaire";

const SELECTED_SHOP_KEY = "owner-selected-shop";

function storedShopId() {
  try {
    return localStorage.getItem(SELECTED_SHOP_KEY);
  } catch {
    return null;
  }
}

interface OwnerContextValue {
  user: SessionUser;
  shops: Shop[];
  /** The selected shop: null until the owner has created one. */
  shop: Shop | null;
  selectShop: (id: string) => void;
  /** Reloads the shops, then selects `selectId` when given. */
  reloadShops: (selectId?: string) => Promise<void>;
}

const OwnerContext = createContext<OwnerContextValue | null>(null);

export function useOwner() {
  const value = useContext(OwnerContext);
  if (!value) throw new Error("useOwner must be used inside OwnerProvider");
  return value;
}

/** Signed-in owner and their shops. Everything in the owner space follows the selected shop. */
export function OwnerProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [shops, setShops] = useState<Shop[] | null>(null);
  const [shopId, setShopId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const selectShop = useCallback((id: string) => {
    setShopId(id);
    try {
      localStorage.setItem(SELECTED_SHOP_KEY, id);
    } catch {
      // Not remembered: the first shop is selected next time.
    }
  }, []);

  const reloadShops = useCallback(
    async (selectId?: string) => {
      setShops(await api<Shop[]>("/me/shops"));
      if (selectId) selectShop(selectId);
    },
    [selectShop],
  );

  useEffect(() => {
    const session = getSession();
    if (session?.user.role !== "PROPRIETAIRE") {
      router.replace("/connexion");
      return;
    }
    let stale = false;
    api<Shop[]>("/me/shops")
      .then((mine) => {
        if (stale) return;
        setUser(session.user);
        setShops(mine);
        setShopId(storedShopId());
      })
      .catch((err) => {
        if (!stale) setError(errorMessage(err));
      });
    return () => {
      stale = true;
    };
  }, [router]);

  if (error) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6">
        <p role="alert">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Réessayer
        </Button>
      </div>
    );
  }
  if (!user || !shops) return <p className="flex flex-1 items-center justify-center p-6 text-muted-foreground">Chargement…</p>;

  const shop = shops.find((item) => item.id === shopId) ?? shops[0] ?? null;

  return <OwnerContext.Provider value={{ user, shops, shop, selectShop, reloadShops }}>{children}</OwnerContext.Provider>;
}

/** Shown by the pages that need a shop while the owner has none. */
export function NoShop() {
  return (
    <div className="flex flex-col items-start gap-3 rounded-xl border bg-card p-6">
      <p className="font-bold">Vous n&apos;avez pas encore d&apos;établissement.</p>
      <p className="text-sm text-muted-foreground">Créez-en un pour gérer ses services, son équipe et son agenda.</p>
      <Button render={<Link href="/Etablissement" />} nativeButton={false}>
        Créer mon établissement
      </Button>
    </div>
  );
}
