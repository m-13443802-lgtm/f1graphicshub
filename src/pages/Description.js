import { useSite } from "../contexts/SiteContext";

export default function Description() {
    const { site } = useSite();

    const descPos = site.description_image_position || "50% 50%";
    const descScale = (Number(site.description_image_zoom) || 100) / 100;

    return (
        <div className="relative" data-testid="description-page">
            <div className="relative border-b border-border overflow-hidden">
                <div className="absolute inset-0 overflow-hidden">
                    <img
                        src={site.description_image_url}
                        alt=""
                        style={{
                            objectPosition: descPos,
                            transform: `scale(${descScale})`,
                            transformOrigin: descPos,
                        }}
                        className="w-full h-full object-cover opacity-50 contrast-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-carbon-black via-carbon-black/75 to-transparent" />
                </div>
                <div className="relative px-6 md:px-12 py-20">
                    <p className="font-heading uppercase text-xs tracking-[0.25em] text-racing-red mb-3">Driver Profile</p>
                    <h1 className="font-heading font-black uppercase text-4xl sm:text-5xl md:text-6xl leading-tight">
                        {site.description_heading_line1}<br />
                        <span className="tv-gradient">{site.description_heading_line2}</span>
                    </h1>
                </div>
            </div>

            <div className="px-6 md:px-12 py-16 grid lg:grid-cols-3 gap-12 max-w-6xl">
                <div className="lg:col-span-2 space-y-8">
                    <section>
                        <h2 className="font-heading uppercase text-xs tracking-[0.3em] text-muted-foreground mb-3">Bio</h2>
                        <p className="text-lg leading-relaxed whitespace-pre-line">{site.bio}</p>
                    </section>
                    <section>
                        <h2 className="font-heading uppercase text-xs tracking-[0.3em] text-muted-foreground mb-3">Journey</h2>
                        <p className="leading-relaxed whitespace-pre-line text-muted-foreground">{site.journey}</p>
                    </section>
                </div>

                <aside className="space-y-6">
                    <div className="border border-border bg-carbon-gray p-6">
                        <p className="font-heading uppercase text-xs tracking-[0.3em] text-racing-red mb-2">Age</p>
                        <p className="font-heading font-black text-6xl leading-none">13</p>
                        <p className="text-sm text-muted-foreground mt-2">Class of 2026. Still allowed to stay up for qualifying.</p>
                    </div>
                    <div className="border border-border bg-carbon-gray p-6">
                        <p className="font-heading uppercase text-xs tracking-[0.3em] text-tv-green mb-2">Focus</p>
                        <ul className="space-y-2 text-sm">
                            <li>· Race posters & driver graphics</li>
                            <li>· YouTube thumbnail packs</li>
                            <li>· After Effects intro stings</li>
                            <li>· Custom Discord commissions</li>
                        </ul>
                    </div>
                </aside>
            </div>
        </div>
    );
}
