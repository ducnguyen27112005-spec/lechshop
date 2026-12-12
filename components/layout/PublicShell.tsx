"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import FloatingContactBar from "@/components/shared/FloatingContactBar";

/**
 * The home page ("/") ships its own Zenin Cinematic header/footer,
 * every other public page keeps the classic chrome.
 */
export default function PublicShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    if (pathname === "/") {
        return <main>{children}</main>;
    }

    return (
        <>
            <Header />
            <main className="min-h-screen">{children}</main>
            <FloatingContactBar />
            <Footer />
        </>
    );
}
