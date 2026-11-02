"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { adminApi, clearAdminSession, errorMessage, getAdminSession, leaveTo } from "@/lib/api";
import type { Admin } from "@/types/admin";

/** Closes the session on the API, then reloads: the next account sees nothing of this one. */
export async function logoutAdmin() {
  await adminApi("/admin/auth/logout", { method: "POST" }).catch(() => {});
  clearAdminSession();
  leaveTo("/login");
}

interface AdminContextValue {
  admin: Admin;
  isSuperAdmin: boolean;
  setAdmin: (admin: Admin) => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin() {
  const value = useContext(AdminContext);
  if (!value) throw new Error("useAdmin must be used inside AdminProvider");
  return value;
}

/**
 * Signed-in admin. The console only renders once `/admin/me` has answered: the role comes from the
 * API, never from the browser, and a deactivated account is sent back to the login page.
 */
export function AdminProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getAdminSession()) {
      router.replace("/login");
      return;
    }
    let stale = false;
    adminApi<Admin>("/admin/me")
      .then((me) => {
        if (stale) return;
        setAdmin(me);
        setError("");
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
  if (!admin) return <p className="flex flex-1 items-center justify-center p-6 text-muted-foreground">Chargement…</p>;

  return <AdminContext.Provider value={{ admin, isSuperAdmin: admin.role === "super_admin", setAdmin }}>{children}</AdminContext.Provider>;
}
