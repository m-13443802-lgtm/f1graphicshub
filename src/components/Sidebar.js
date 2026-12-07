import { NavLink, useNavigate } from "react-router-dom";
import { Home, LayoutGrid, User, Share2, GraduationCap, Settings, Shield, LogOut, LogIn, Zap } from "lucide-react";
import { TVLogo } from "./TVLogo";
import { useAuth } from "../contexts/AuthContext";
import { useSite } from "../contexts/SiteContext";
import { Button } from "./ui/button";

const navItems = [
    { to: "/", label: "Home", icon: Home, testid: "sidebar-link-home" },
    { to: "/templates", label: "Categories", icon: LayoutGrid, testid: "sidebar-link-templates" },
    { to: "/description", label: "Description", icon: User, testid: "sidebar-link-description" },
    { to: "/socials", label: "Socials", icon: Share2, testid: "sidebar-link-socials" },
    { to: "/tutorials", label: "Tutorials", icon: GraduationCap, testid: "sidebar-link-tutorials" },
];

export default function Sidebar({ onOpenA11y }) {
    const { user, login, logout } = useAuth();
    const { site } = useSite();
    const navigate = useNavigate();

    return (
        <aside
            className="hidden lg:flex fixed left-0 top-0 h-screen w-72 flex-col border-r border-border bg-carbon-gray carbon-texture z-40"
            data-testid="sidebar"
        >
            <button
                type="button"
                onClick={() => navigate("/")}
                className="px-6 py-6 border-b border-border flex items-center gap-3 group"
                data-testid="sidebar-brand"
            >
                <TVLogo size="text-3xl" />
                <div className="flex flex-col text-left">
                    <span className="font-heading text-lg font-bold uppercase tracking-tight italic leading-none">{site.brand_name}</span>
                    <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-1">{site.tagline}</span>
                </div>
            </button>

            <nav className="flex-1 px-3 py-6 space-y-1">
                <p className="px-3 pb-2 text-[10px] uppercase tracking-[0.25em] text-muted-foreground font-heading">Navigate</p>
                {navItems.map(({ to, label, icon: Icon, testid }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={to === "/"}
                        data-testid={testid}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-2.5 border-l-2 font-heading uppercase tracking-wider text-sm transition-colors duration-200 ${
                                isActive
                                    ? "border-racing-red bg-carbon-hover text-foreground"
                                    : "border-transparent text-muted-foreground hover:text-foreground hover:bg-carbon-hover"
                            }`
                        }
                    >
                        <Icon className="w-4 h-4 stroke-[1.5]" />
                        {label}
                    </NavLink>
                ))}

                {user?.is_admin && (
                    <NavLink
                        to="/admin"
                        data-testid="sidebar-link-admin"
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-2.5 border-l-2 font-heading uppercase tracking-wider text-sm transition-colors duration-200 ${
                                isActive
                                    ? "border-tv-green bg-carbon-hover text-foreground"
                                    : "border-transparent text-muted-foreground hover:text-foreground hover:bg-carbon-hover"
                            }`
                        }
                    >
                        <Shield className="w-4 h-4 stroke-[1.5]" />
                        Admin
                    </NavLink>
                )}
            </nav>

            <div className="px-3 py-4 border-t border-border space-y-2">
                <button
                    type="button"
                    onClick={onOpenA11y}
                    data-testid="sidebar-a11y-btn"
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-muted-foreground hover:text-foreground hover:bg-carbon-hover transition-colors font-heading uppercase text-xs tracking-widest"
                >
                    <Settings className="w-4 h-4 stroke-[1.5]" />
                    Accessibility
                </button>

                {user ? (
                    <div className="px-3 py-3 border border-border bg-carbon-hover">
                        <div className="flex items-center gap-3">
                            {user.picture ? (
                                <img src={user.picture} alt="" className="w-8 h-8 rounded-full ring-1 ring-border" />
                            ) : (
                                <div className="w-8 h-8 rounded-full bg-racing-red/20 grid place-items-center text-xs">{user.name?.[0]}</div>
                            )}
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium truncate">{user.name}</p>
                                <p className="text-[10px] text-muted-foreground truncate">{user.email}</p>
                            </div>
                        </div>
                        <Button
                            onClick={logout}
                            variant="outline"
                            className="w-full mt-3 rounded-none border-border text-xs font-heading uppercase tracking-widest hover:bg-racing-red hover:text-white hover:border-racing-red"
                            data-testid="sidebar-logout-btn"
                        >
                            <LogOut className="w-3.5 h-3.5 mr-2" /> Sign out
                        </Button>
                    </div>
                ) : (
                    <Button
                        onClick={login}
                        className="w-full rounded-none bg-racing-red hover:bg-racing-red-hover text-white font-heading uppercase tracking-widest text-xs shadow-glow-red"
                        data-testid="sidebar-login-btn"
                    >
                        <LogIn className="w-3.5 h-3.5 mr-2" /> Sign in with Google
                    </Button>
                )}
                <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground/60 text-center pt-2 flex items-center justify-center gap-1">
                    <Zap className="w-3 h-3 text-racing-red" /> Fast lane since 2023
                </p>
            </div>
        </aside>
    );
}
