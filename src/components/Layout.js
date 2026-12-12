
import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import {
    Home, Grid3X3, User, Share2, GraduationCap, Shield,
    LogIn, LogOut, Menu, X, Accessibility
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useSite } from "../contexts/SiteContext";
import { TVLogo } from "./TVLogo";
import { Button } from "./ui/button";
import AccessibilityPanel from "./AccessibilityPanel";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";

const navItems = [
    { to: "/", label: "Home", icon: Home, end: true },
    { to: "/templates", label: "Categories", icon: Grid3X3 },
    { to: "/description", label: "Description", icon: User },
    { to: "/socials", label: "Socials", icon: Share2 },
    { to: "/tutorials", label: "Tutorials", icon: GraduationCap },
];

export default function Layout({ children }) {
    const { user, signInWithGoogle, logout } = useAuth();
    const { site } = useSite();
    const [open, setOpen] = useState(false);
    const [a11yOpen, setA11yOpen] = useState(false);
    const [privacyOpen, setPrivacyOpen] = useState(false);

    const acceptPrivacyAndSignIn = async () => {
        localStorage.setItem("f1gh-privacy-accepted-v1", "true");
        setPrivacyOpen(false);
        await signInWithGoogle();
    };

    const linkClass = ({ isActive }) =>
        `group flex items-center gap-3 px-4 py-3 text-xs font-heading uppercase tracking-widest border-l-2 transition-colors ${
            isActive
                ? "border-racing-red bg-carbon-hover text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground hover:bg-carbon-hover/60"
        }`;

    const SidebarInner = () => (
        <div className="flex flex-col h-full">
            <div className="px-[5px] py-5 border-b border-border carbon-texture">
                <Link to="/" className="flex items-center justify-between gap-1.5 w-full" onClick={() => setOpen(false)} data-testid="brand-link">
                    <TVLogo size="text-2xl" />
                    <div className="flex-1 min-w-0 leading-none">
                        <p className="font-heading font-bold uppercase text-[13.5px] tracking-normal">{site.brand_name}</p>
                        <p className="text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground mt-1">{site.tagline}</p>
                    </div>
                </Link>
            </div>

            <nav className="flex-1 py-4 space-y-1" aria-label="Main navigation">
                <p className="px-4 pb-2 text-[10px] font-heading uppercase tracking-[0.25em] text-muted-foreground/70">Navigate</p>
                {navItems.map(({ to, label, icon: Icon, end }) => (
                    <NavLink key={to} to={to} end={end} className={linkClass} onClick={() => setOpen(false)} data-testid={`nav-${label.toLowerCase()}`}>
                        <Icon className="w-4 h-4 stroke-[1.5]" />
                        <span>{label}</span>
                    </NavLink>
                ))}
                {user?.is_admin && (
                    <NavLink to="/admin" className={linkClass} onClick={() => setOpen(false)} data-testid="nav-admin">
                        <Shield className="w-4 h-4 stroke-[1.5] text-tv-green" />
                        <span>Admin</span>
                    </NavLink>
                )}
            </nav>

            <div className="p-4 border-t border-border space-y-3">
                <button
                    onClick={() => setA11yOpen(true)}
                    data-testid="open-accessibility"
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-heading uppercase tracking-widest border border-border hover:border-racing-red hover:text-racing-red transition-colors text-muted-foreground"
                >
                    <Accessibility className="w-4 h-4 stroke-[1.5]" />
                    <span>Accessibility</span>
                </button>
                {user ? (
                    <div className="space-y-2">
                        <div className="flex items-center gap-2.5">
                            {user.picture ? (
                                <img src={user.picture} alt="" className="w-8 h-8 rounded-full border border-border object-cover" />
                            ) : (
                                <div className="w-8 h-8 rounded-full bg-racing-red flex items-center justify-center font-heading font-bold text-xs text-white">
                                    {user.name?.[0] || "U"}
                                </div>
                            )}
                            <div className="min-w-0 flex-1">
                                <p className="text-xs font-medium truncate">{user.name}</p>
                                <p className="text-[10px] text-muted-foreground truncate">{user.email}</p>
                            </div>
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={logout}
                            data-testid="logout-btn"
                            className="w-full rounded-none border-border hover:bg-racing-red hover:text-white hover:border-racing-red text-xs font-heading uppercase tracking-widest"
                        >
                            <LogOut className="w-3.5 h-3.5 mr-2" /> Sign Out
                        </Button>
                    </div>
                ) : (
                    <Button
                        onClick={() => setPrivacyOpen(true)}
                        data-testid="login-btn"
                        className="w-full rounded-none bg-racing-red hover:bg-racing-red-hover text-white text-xs font-heading uppercase tracking-widest shadow-glow-red"
                    >
                        <LogIn className="w-3.5 h-3.5 mr-2" /> Sign in with Google
                    </Button>
                )}
                <div className="pt-2 flex items-center gap-2 text-[10px] text-muted-foreground/70 font-mono">
                    <span className="inline-block w-2 h-2 bg-racing-red" />
                    <span>FAST LANE SINCE 2023</span>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen flex flex-col md:flex-row bg-background text-foreground">
            <aside className="hidden md:block w-64 shrink-0 border-r border-border bg-carbon-gray/60 sticky top-0 h-screen overflow-y-auto">
                <SidebarInner />
            </aside>

            <header className="md:hidden sticky top-0 z-40 flex items-center justify-between px-4 py-3 border-b border-border bg-carbon-black/90 backdrop-blur-md">
                <Link to="/" className="flex items-center gap-2">
                    <TVLogo size="text-2xl" />
                    <span className="font-heading font-bold uppercase text-xs tracking-tight">{site.brand_name}</span>
                </Link>
                <button
                    onClick={() => setOpen(!open)}
                    aria-label="Toggle menu"
                    data-testid="mobile-menu-toggle"
                    className="p-2 border border-border hover:border-racing-red"
                >
                    {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
            </header>

            {open && (
                <div className="md:hidden fixed inset-0 z-30 bg-carbon-black pt-14 overflow-y-auto">
                    <SidebarInner />
                </div>
            )}

            <main className="flex-1 min-w-0 flex flex-col">
                <div className="flex-1">{children}</div>
                <footer className="border-t border-border px-6 md:px-12 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-3">
                        <TVLogo size="text-2xl" />
                        <span>{site.footer_copyright}</span>
                    </div>
                    <p className="font-mono text-[11px]">{site.footer_subtitle}</p>
                </footer>
            </main>

            <AccessibilityPanel open={a11yOpen} onClose={() => setA11yOpen(false)} />

            <Dialog open={privacyOpen} onOpenChange={setPrivacyOpen}>
                <DialogContent className="max-w-xl rounded-none border-border bg-carbon-gray p-0 text-foreground shadow-2xl">
                    <div className="border-b border-border px-6 py-5">
                        <DialogHeader>
                            <DialogTitle className="font-heading text-2xl uppercase tracking-wide">
                                Privacy Policy
                            </DialogTitle>
                            <p className="text-xs text-muted-foreground font-mono mt-2">
                                F1 Graphics Hub · Before you sign in
                            </p>
                        </DialogHeader>
                    </div>

                    <div className="max-h-[55vh] overflow-y-auto px-6 py-5 space-y-4 text-sm leading-relaxed">
                        <section>
                            <h3 className="font-heading uppercase text-sm mb-1">Information we receive</h3>
                            <p className="text-muted-foreground">
                                When you choose to sign in with Google, F1 Graphics Hub receives basic
                                account information made available by Google, such as your name, email
                                address and profile picture.
                            </p>
                        </section>
                        <section>
                            <h3 className="font-heading uppercase text-sm mb-1">How it is used</h3>
                            <p className="text-muted-foreground">
                                This information is used to authenticate you, create or identify your
                                account, display your profile in the site interface and support
                                account-related features. The site does not ask you to enter or share
                                your Google password with F1 Graphics Hub.
                            </p>
                        </section>
                        <section>
                            <h3 className="font-heading uppercase text-sm mb-1">Storage and services</h3>
                            <p className="text-muted-foreground">
                                Sign-in is handled by Google OAuth through Supabase Authentication.
                                The site stores your account ID, email, name and profile picture in its
                                profiles database. Google and Supabase process information as needed
                                to provide their services and are subject to their own privacy terms.
                            </p>
                        </section>
                        <section>
                            <h3 className="font-heading uppercase text-sm mb-1">Your choice</h3>
                            <p className="text-muted-foreground">
                                Signing in is optional. Choose “Reject” to close this notice without
                                signing in, or “Accept & Continue” to proceed to Google sign-in.
                            </p>
                        </section>
                        <p className="text-[11px] text-muted-foreground border-t border-border pt-3">
                            Privacy notice version 1. Please review and complete this notice with
                            the site owner's contact details, data-retention period and account/data
                            deletion instructions before treating it as a final legal policy.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 border-t border-border">
                        <button
                            type="button"
                            onClick={() => setPrivacyOpen(false)}
                            className="px-4 py-4 font-heading uppercase text-sm bg-carbon-hover hover:bg-carbon-line transition-colors"
                        >
                            Reject
                        </button>
                        <button
                            type="button"
                            onClick={acceptPrivacyAndSignIn}
                            className="px-4 py-4 font-heading uppercase text-sm bg-racing-red text-white hover:bg-racing-red-hover transition-colors"
                        >
                            Accept &amp; Continue
                        </button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
