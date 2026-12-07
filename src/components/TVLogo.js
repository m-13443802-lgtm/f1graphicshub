import { useSite } from "../contexts/SiteContext";

const heightMap = {
    "text-2xl": "h-10",
    "text-3xl": "h-14",
    "text-4xl": "h-16",
    "text-5xl": "h-20",
    "text-6xl": "h-24",
    "text-7xl": "h-28",
};

export function TVLogo({ size = "text-4xl", showBrand = false }) {
    const { site } = useSite();
    const imgHeight = heightMap[size] || "h-14";

    return (
        <div className="flex items-center gap-3" data-testid="tv-logo">
            {site.logo_image_url ? (
                <img
                    src={site.logo_image_url}
                    alt={site.brand_name || "Logo"}
                    className={`${imgHeight} w-auto object-contain`}
                    data-testid="tv-logo-image"
                />
            ) : (
                <span
                    className={`font-heading font-black italic tracking-tighter tv-gradient ${size}`}
                    data-testid="tv-logo-text"
                >
                    {site.logo_text || "TV"}
                </span>
            )}
            {showBrand && (
                <span className="font-heading font-bold uppercase tracking-[0.25em] text-sm text-foreground/80">
                    {site.brand_name || "TypicalAirplane"}
                </span>
            )}
        </div>
    );
}
