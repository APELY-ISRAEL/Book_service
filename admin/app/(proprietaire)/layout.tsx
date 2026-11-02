import { OwnerProvider } from "@/components/proprietaire/owner-context";
import { ShopStatusNotice } from "@/components/proprietaire/shop-switcher";
import { OwnerSidebar } from "@/components/proprietaire/sidebar";
import { OwnerTopbar } from "@/components/proprietaire/topbar";

export default function ProprietaireLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-svh flex-1">
      <OwnerProvider>
        <OwnerSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <OwnerTopbar />
          <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
            <ShopStatusNotice />
            {children}
          </main>
        </div>
      </OwnerProvider>
    </div>
  );
}
