"use client";

import { usePathname } from "next/navigation";
import "@/app/zenin.css";
import { ZeninProvider } from "@/components/zenin/ui";
import { ZeninFooter, ZeninHeader } from "@/components/zenin/ZeninChrome";
import ZeninModals from "@/components/zenin/ZeninModals";

/**
 * Replaces the legacy cyan Header / Footer / FloatingContactBar across every
 * public page with the Zenin Dark Luxury Tech chrome and modals.
 */
export default function PublicShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isHome = pathname === "/";

    return (
        <ZeninProvider>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
            <link
                rel="stylesheet"
                href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap"
                precedence="default"
            />
            <div className="zenin-root">
                <ZeninHeader />
                <main className={isHome ? "" : "min-h-screen bg-gray-50 text-gray-900"}>{children}</main>
                <ZeninFooter />
                <ZeninModals />
            </div>
        </ZeninProvider>
    );
}
