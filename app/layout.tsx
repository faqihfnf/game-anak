import type { Metadata, Viewport } from "next";
import { AppUpdater } from "@/components/comp.app-updater";
import { SyncRunner } from "@/components/comp.sync-runner";
import "./globals.css";

export const metadata: Metadata = {
  title: "Belajar",
  appleWebApp: { capable: true, title: "Belajar" },
  description: "Permainan belajar pendek untuk anak usia 2–6 tahun, didampingi orang tua.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffcb2e",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>
        {children}
        <AppUpdater />
        <SyncRunner />
      </body>
    </html>
  );
}
