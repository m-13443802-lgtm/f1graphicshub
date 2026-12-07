import { TVLogo } from "./TVLogo";
import { useSite } from "../contexts/SiteContext";

export default function Footer() {
    const { site } = useSite();
    return (
        <footer className="mt-24 border-t border-border bg-carbon-gray carbon-texture relative" data-testid="footer">
            <div className="stripe-red h-1 w-full" />
            <div className="px-6 md:px-12 py-12 flex flex-col md:flex-row items-center md:items-end justify-between gap-6">
                <div className="flex flex-col items-center md:items-start gap-2">
                    <TVLogo size="text-6xl" />
                    <p className="font-heading uppercase tracking-[0.35em] text-xs text-muted-foreground" data-testid="footer-brand-text">
                        {site.brand_name}
                    </p>
                </div>
                <div className="text-center md:text-right space-y-1">
                    <p className="font-body text-sm text-muted-foreground" data-testid="footer-copyright">
                        {site.footer_copyright}
                    </p>
                    <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground/60">
                        {site.footer_subtitle}
                    </p>
                </div>
            </div>
        </footer>
    );
}
