import type { Metadata } from "next";
import "@fontsource/bitter/500.css";
import "@fontsource/bitter/600.css";
import "@fontsource/bitter/700.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import { NavDrawer } from "@/components/NavDrawer";
import "./globals.css";

export const metadata: Metadata = {
  title: "Peaky Blind'as",
  description: "Le site de la liste Peaky Blind'as",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className="h-full">
      <body className="min-h-full bg-ink font-sans text-paper antialiased">
        <NavDrawer />
        <main className="relative z-10 mx-auto w-full max-w-4xl px-6 pb-24 pt-16 sm:px-10 sm:pt-20">
          {children}
        </main>
      </body>
    </html>
  );
}
