import { OwnerSidebar } from "@/components/proprietaire/sidebar";
import { OwnerTopbar } from "@/components/proprietaire/topbar";

export default function ProprietaireLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-svh flex-1">
      <OwnerSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <OwnerTopbar />
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
