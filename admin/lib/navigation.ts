import {
  Briefcase,
  Building2,
  Calculator,
  CalendarDays,
  ClipboardList,
  CreditCard,
  History,
  LayoutDashboard,
  MessageSquare,
  Scissors,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Store,
  Tags,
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
  { label: "Catégories", href: "/categories", icon: Tags },
  { label: "Utilisateurs", href: "/users", icon: Users },
  { label: "Propriétaires", href: "/proprietaires", icon: Briefcase },
  { label: "Abonnements", href: "/abonnements", icon: CreditCard },
  { label: "Modération", href: "/moderation", icon: ShieldAlert },
  { label: "Journal", href: "/journal", icon: History },
  { label: "Administrateurs", href: "/admins", icon: UserCog, superAdminOnly: true },
  { label: "Paramètres", href: "/settings", icon: SlidersHorizontal },
];

export const OWNER_NAV: NavItem[] = [
  { label: "Tableau de bord", href: "/dashboard", icon: LayoutDashboard },
  { label: "Agenda & horaires", href: "/agenda", icon: CalendarDays },
  { label: "Réservations", href: "/reservations", icon: ClipboardList },
  { label: "Comptabilité", href: "/comptabilite", icon: Calculator },
  { label: "Clients", href: "/clients", icon: Users },
  { label: "Avis", href: "/avis", icon: MessageSquare },
  { label: "Services & tarifs", href: "/services", icon: Scissors },
  { label: "Équipe", href: "/equipe", icon: ShieldCheck },
  { label: "Établissement", href: "/Etablissement", icon: Store },
  { label: "Abonnement", href: "/abonnement", icon: CreditCard },
  { label: "Paramètres", href: "/parametres", icon: SlidersHorizontal },
];

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
