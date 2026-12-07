import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Menu, X, Settings, LogIn, LogOut, Shield } from "lucide-react";
import { TVLogo } from "./TVLogo";
import { useAuth } from "../contexts/AuthContext";
import { useSite } from "../contexts/SiteContext";
import { Button } from "./ui/button";

const items = [
    { to: "/", label: "Home" },
    { to: "/templates", label: "Categories" },
    { to: "/description", label: "Description" },
    { to: "/socials", label: "Socials" },
    { to: "/tutorials", label: "Tutorials" },
];

export default function MobileNav({ onOpenA11y }) {
    const [open, setOpen] = useState(false);
    const { user, login, logout } = useAuth();
    const { site } = useSite();
    const navigate = useNavigate();

    return (
        <>
            <header className="lg:hidden sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur px-4 py-3 flex items-center justify-between">
                <button onClick={() => navigate("/")} className="flex items-center gap-2" data-testid="mobile-brand">
                    <TVLogo size="text-2xl" />
                    <span className="font-heading font-bold uppercase text-sm tracking-tight italic">{site.brand_name}</span>
                </button>
                <button onClick={() => setOpen(true)} data-testid="mobile-menu-open" className="p-2 border border-border">
                    <Menu className="w-5 h-5" />
                </button>
            </header>

            {open && (
                <div className="lg:hidden fixed inset-0 z-50 bg-background flex flex-col" data-testid="mobile-menu">
                    <div className="px-4 py-3 flex items-center justify-between border-b border-border">
                        <TVLogo size="text-2xl" showBrand />
                        <button onClick={() => setOpen(false)} data-testid="mobile-menu-close" className="p-2 border border-border">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    <nav className="flex-1 px-4 py-6 space-y-1">
                        {items.map(({ to, label }) => (
                            <NavLink
                                key={to}
                                to={to}
                                end={to === "/"}
                                onClick={() => setOpen(false)}
                                data-testid={`mobile-link-${label.toLowerCase()}`}
                                className={({ isActive }) =>
                                    `block px-3 py-3 border-l-2 font-heading uppercase text-lg tracking-wide ${
                                        isActive ? "border-racing-red bg-carbon-hover" : "border-transparent text-muted-foreground"
                                    }`
                                }
                            >
                                {label}
                            </NavLink>
                        ))}
                        {user?.is_admin && (
                            <NavLink to="/admin" onClick={() => setOpen(false)} data-testid="mobile-link-admin"
                                className={({ isActive }) =>
                                    `flex items-center gap-2 px-3 py-3 border-l-2 font-heading uppercase text-lg tracking-wide ${
                                        isActive ? "border-tv-green bg-carbon-hover" : "border-transparent text-muted-foreground"
                                    }`
                                }>
                                <Shield className="w-4 h-4" /> Admin
                            </NavLink>
                        )}
                    </nav>
                    <div className="px-4 py-4 border-t border-border space-y-3">
                        <Button onClick={() => { setOpen(false); onOpenA11y(); }} variant="outline" className="w-full rounded-none border-border font-heading uppercase text-xs tracking-widest" data-testid="mobile-a11y-btn">
                            <Settings className="w-4 h-4 mr-2" /> Accessibility
                        </Button>
                        {user ? (
                            <Button onClick={logout} className="w-full rounded-none bg-carbon-hover hover:bg-racing-red border border-border font-heading uppercase text-xs tracking-widest">
                                <LogOut className="w-4 h-4 mr-2" /> Sign out
                            </Button>
                        ) : (
                            <Button onClick={login} className="w-full rounded-none bg-racing-red hover:bg-racing-red-hover text-white font-heading uppercase text-xs tracking-widest">
                                <LogIn className="w-4 h-4 mr-2" /> Sign in with Google
                            </Button>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
