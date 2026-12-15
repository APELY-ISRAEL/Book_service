import type { Metadata } from "next";
import { Toaster } from "@/components/ui/sonner";
import { geistMono, plusJakartaSans } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Sérénité RDV",
    template: "%s · Sérénité RDV",
  },
  description: "Espace de gestion Sérénité RDV : établissements et plateforme.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${plusJakartaSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
