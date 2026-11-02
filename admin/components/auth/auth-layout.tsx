import type { ReactNode } from "react";
import { CalendarCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface AuthLayoutProps {
  /** "Console plateforme" or "Espace professionnel". */
  space: string;
  title: string;
  description: string;
  footer?: ReactNode;
  /** Forms with two fields per line. */
  wide?: boolean;
  children: ReactNode;
}

/** Green brand panel on the left, form on the right. Used by every auth page. */
export function AuthLayout({ space, title, description, footer, wide, children }: AuthLayoutProps) {
  return (
    <main className="grid min-h-svh flex-1 lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-brand-dark p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-white/15">
            <CalendarCheck className="size-5" aria-hidden />
          </span>
          <div className="flex flex-col">
            <span className="font-extrabold">Sérénité RDV</span>
            <span className="text-xs text-white/75">{space}</span>
          </div>
        </div>
        <p className="max-w-md text-4xl leading-tight font-extrabold">Gérez vos rendez-vous en toute sérénité.</p>
        <p className="text-sm text-white/60">© 2026 Sérénité RDV</p>
      </section>

      <section className="flex items-center justify-center px-4 py-10">
        <div className={cn("flex w-full flex-col gap-6", wide ? "max-w-xl" : "max-w-sm")}>
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
            <p className="text-muted-foreground">{description}</p>
          </div>
          {children}
          {footer}
        </div>
      </section>
    </main>
  );
}
