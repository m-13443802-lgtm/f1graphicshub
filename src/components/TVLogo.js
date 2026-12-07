import { useSite } from "../contexts/SiteContext";

const sizeMap = {
    "text-2xl": "h-10 w-16",
    "text-3xl": "h-12 w-20",
    "text-4xl": "h-14 w-24",
    "text-5xl": "h-16 w-28",
    "text-6xl": "h-20 w-36",
    "text-7xl": "h-24 w-40",
};

export function TVLogo({ size = "text-4xl", showBrand = false }) {
    const { site } = useSite();
    const boxSize = sizeMap[size] || "h-12 w-20";

    return (
        <div className="flex items-center gap-3" data-testid="tv-logo">
            {site.logo_image_url ? (
                <div className={`${boxSize} flex items-center justify-center overflow-hidden flex-shrink-0`}>
                    <img
                        src={site.logo_image_url}
                        alt={site.brand_name || "Logo"}
                        className="w-full h-full object-contain scale-150"
                        data-testid="tv-logo-image"
                    />
                </div>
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
