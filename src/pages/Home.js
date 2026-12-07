import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Zap, Flag, Download, Heart } from "lucide-react";
import api from "../lib/api";
import TemplateCard from "../components/TemplateCard";
import { Button } from "../components/ui/button";
import { useSite } from "../contexts/SiteContext";

export default function Home() {
    const { site } = useSite();
    const [featured, setFeatured] = useState([]);
    const [stats, setStats] = useState({ downloads: 0, templates: 0, likes: 0 });

    useEffect(() => {
        api.get("/templates").then(({ data }) => {
            setFeatured(data.slice(0, 6));
            setStats({
                templates: data.length,
                downloads: data.reduce((a, b) => a + (b.downloads || 0), 0),
                likes: data.reduce((a, b) => a + (b.likes || 0), 0),
            });
        }).catch(() => {});
    }, []);

    const heroPos = site.hero_image_position || "50% 80%";
    const heroScale = (Number(site.hero_image_zoom) || 100) / 100;

    return (
        <div data-testid="home-page">
            <section className="relative overflow-hidden border-b border-border">
                <div className="absolute inset-0 overflow-hidden">
                    <img
                        src={site.hero_image_url}
                        alt=""
                        style={{
                            objectPosition: heroPos,
                            transform: `scale(${heroScale})`,
                            transformOrigin: heroPos,
                        }}
                        className="w-full h-full object-cover opacity-55 contrast-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-carbon-black via-carbon-black/80 to-transparent" />
                </div>
                <div className="relative px-6 md:px-12 py-20 md:py-28 max-w-5xl">
                    <div className="flex items-center gap-2 mb-6 animate-slide-in-left">
                        <span className="stripe-red w-10 h-1" />
                        <span className="font-heading uppercase text-xs tracking-[0.2em] text-racing-red font-bold">{site.hero_label}</span>
                    </div>
                    <h1 className="font-heading font-black uppercase text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-tight animate-slide-in-left">
                        {site.hero_title_line1}<br />
                        <span className="text-racing-red">{site.hero_title_line2}</span><br />
                        {site.hero_title_line3}
                    </h1>
                    <p className="mt-6 text-base md:text-lg text-muted-foreground max-w-2xl font-body leading-relaxed animate-fade-up" style={{ animationDelay: "200ms" }}>
                        {site.hero_subtitle}
                    </p>
                    <div className="mt-8 flex flex-wrap gap-3 animate-fade-up" style={{ animationDelay: "300ms" }}>
                        <Link to="/templates">
                            <Button data-testid="hero-cta-browse" className="rounded-none bg-racing-red hover:bg-racing-red-hover text-white font-heading uppercase tracking-widest text-sm shadow-glow-red px-6 py-6">
                                Browse Templates <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        </Link>
                        <Link to="/description">
                            <Button variant="outline" data-testid="hero-cta-about" className="rounded-none border-border hover:border-racing-red hover:text-racing-red font-heading uppercase tracking-widest text-sm px-6 py-6 bg-transparent">
                                About the Designer
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>

            <section className="border-b border-border bg-carbon-gray">
                <div className="grid grid-cols-3 divide-x divide-border">
                    {[
                        { label: "Templates", value: stats.templates, icon: Flag },
                        { label: "Downloads", value: stats.downloads.toLocaleString(), icon: Download },
                        { label: "Community Likes", value: stats.likes, icon: Heart },
                    ].map(({ label, value, icon: Icon }) => (
                        <div key={label} className="px-6 md:px-10 py-8 flex items-center gap-4">
                            <Icon className="w-6 h-6 text-racing-red stroke-[1.5]" />
                            <div>
                                <p className="font-heading font-black text-3xl md:text-4xl">{value}</p>
                                <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-heading">{label}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section className="px-6 md:px-12 py-16">
                <div className="flex items-end justify-between mb-8">
                    <div>
                        <p className="font-heading uppercase text-xs tracking-[0.2em] text-racing-red mb-2 flex items-center gap-2">
                            <Zap className="w-3.5 h-3.5" /> Featured Templates
                        </p>
                        <h2 className="font-heading font-bold uppercase text-3xl md:text-4xl">Fresh off the grid</h2>
                    </div>
                    <Link to="/templates" className="hidden md:inline-flex items-center gap-2 text-sm font-heading uppercase tracking-widest text-muted-foreground hover:text-racing-red transition-colors" data-testid="home-see-all">
                        See all <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {featured.map((t, i) => <TemplateCard key={t.id} t={t} index={i} />)}
                </div>
            </section>
        </div>
    );
}
