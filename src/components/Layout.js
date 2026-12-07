import { useState } from "react";
import Sidebar from "./Sidebar";
import MobileNav from "./MobileNav";
import Footer from "./Footer";
import AccessibilityPanel from "./AccessibilityPanel";

export default function Layout({ children }) {
    const [a11yOpen, setA11yOpen] = useState(false);
    return (
        <div className="min-h-screen bg-background text-foreground">
            <Sidebar onOpenA11y={() => setA11yOpen(true)} />
            <MobileNav onOpenA11y={() => setA11yOpen(true)} />
            <main className="lg:ml-72 min-h-screen flex flex-col">
                <div className="flex-1">{children}</div>
                <Footer />
            </main>
            <AccessibilityPanel open={a11yOpen} onClose={() => setA11yOpen(false)} />
        </div>
    );
}
