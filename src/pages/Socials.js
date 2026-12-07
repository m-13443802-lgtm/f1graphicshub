import { useSite } from "../contexts/SiteContext";
import { MessageCircle, Twitter, Instagram, Youtube, Music2, ArrowUpRight } from "lucide-react";

const socialConfig = [
    { key: "discord", label: "Discord", icon: MessageCircle, color: "from-[#5865F2] to-[#3d47c9]" },
    { key: "twitter", label: "Twitter / X", icon: Twitter, color: "from-[#1DA1F2] to-[#0d7dc7]" },
    { key: "instagram", label: "Instagram", icon: Instagram, color: "from-[#F58529] via-[#DD2A7B] to-[#8134AF]" },
    { key: "youtube", label: "YouTube", icon: Youtube, color: "from-[#FF0000] to-[#c00000]" },
    { key: "tiktok", label: "TikTok", icon: Music2, color: "from-[#25F4EE] via-white to-[#FE2C55]" },
];

export default function Socials() {
    const { site } = useSite();
    const socials = site.socials || {};

    return (
        <div className="px-6 md:px-12 py-12" data-testid="socials-page">
            <p className="font-heading uppercase text-xs tracking-[0.3em] text-racing-red mb-2">Radio Channels</p>
            <h1 className="font-heading font-black uppercase italic text-5xl md:text-6xl tracking-tighter mb-4">Follow the pit wall</h1>
            <p className="max-w-2xl text-muted-foreground mb-12">Every drop, tutorial and commission update goes out here first.</p>

            <div className="border border-racing-red/40 bg-racing-red/10 p-6 mb-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                    <p className="font-heading uppercase text-xs tracking-[0.3em] text-racing-red mb-1">Custom Requests</p>
                    <h2 className="font-heading font-bold uppercase italic text-2xl">{site.custom_request_heading}</h2>
                    <p className="text-sm text-muted-foreground mt-1">{site.custom_request_subtitle}</p>
                </div>
                {socials.discord && (
                    <a href={socials.discord} target="_blank" rel="noreferrer" data-testid="discord-cta"
                       className="inline-flex items-center gap-2 bg-racing-red hover:bg-racing-red-hover text-white px-6 py-3 font-heading uppercase tracking-widest text-xs shadow-glow-red">
                        Open Discord <ArrowUpRight className="w-4 h-4" />
                    </a>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {socialConfig.map(({ key, label, icon: Icon, color }) => {
                    const url = socials[key];
                    return (
                        <a
                            key={key}
                            href={url || "#"}
                            target={url ? "_blank" : undefined}
                            rel="noreferrer"
                            data-testid={`social-${key}`}
                            className={`relative border border-border bg-carbon-gray p-6 group ${url ? "hover:border-racing-red hover:-translate-y-1 transition-[transform,border-color] duration-300" : "opacity-60"}`}
                        >
                            <div className={`inline-flex w-12 h-12 items-center justify-center bg-gradient-to-br ${color} mb-4`}>
                                <Icon className="w-6 h-6 text-white" />
                            </div>
                            <p className="font-heading font-bold uppercase italic text-xl tracking-tight">{label}</p>
                            <p className="text-xs text-muted-foreground truncate mt-1">{url || "Coming soon"}</p>
                            {url && <ArrowUpRight className="absolute top-6 right-6 w-5 h-5 text-muted-foreground group-hover:text-racing-red transition-colors" />}
                        </a>
                    );
                })}
            </div>
        </div>
    );
}
