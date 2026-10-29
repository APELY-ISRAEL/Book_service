import {
  Building2,
  Calculator,
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  Scissors,
  ShieldCheck,
  SlidersHorizontal,
  Store,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";

/** Admin console roles, same as `AdminRoleSchema` on the API. */
export type AdminRole = "super_admin" | "admin";

export const ADMIN_ROLE_LABELS: Record<AdminRole, string> = {
  super_admin: "Super Admin",
  admin: "Administrateur",
};

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Admin only: hidden from the other roles. */
  superAdminOnly?: boolean;
}

export const ADMIN_NAV: NavItem[] = [
  { label: "Vue d'ensemble", href: "/", icon: LayoutDashboard },
  { label: "Établissements", href: "/etablissements", icon: Building2 },
  { label: "Réservations", href: "/reservation", icon: ClipboardList },
  { label: "Utilisateurs", href: "/users", icon: Users },
  { label: "Administrateurs", href: "/admins", icon: UserCog, superAdminOnly: true },
  { label: "Paramètres", href: "/settings", icon: SlidersHorizontal },
];

export const OWNER_NAV: NavItem[] = [
  { label: "Tableau de bord", href: "/dashboard", icon: LayoutDashboard },
  { label: "Agenda & horaires", href: "/agenda", icon: CalendarDays },
  { label: "Réservations", href: "/reservations", icon: ClipboardList },
  { label: "Comptabilité", href: "/comptabilite", icon: Calculator },
  { label: "Clients", href: "/clients", icon: Users },
  { label: "Services & tarifs", href: "/services", icon: Scissors },
  { label: "Équipe", href: "/equipe", icon: ShieldCheck },
  { label: "Établissement", href: "/Etablissement", icon: Store },
  { label: "Paramètres", href: "/parametres", icon: SlidersHorizontal },
];

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
