import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../lib/api";
import { GraduationCap, ArrowRight } from "lucide-react";

export default function Tutorials() {
    const [items, setItems] = useState([]);
    useEffect(() => { api.get("/tutorials").then(({ data }) => setItems(data)); }, []);

    return (
        <div className="px-6 md:px-12 py-12" data-testid="tutorials-page">
            <p className="font-heading uppercase text-xs tracking-[0.3em] text-racing-red mb-2">Trackside Notes</p>
            <h1 className="font-heading font-black uppercase italic text-5xl md:text-6xl tracking-tighter mb-4">Tutorials</h1>
            <p className="max-w-2xl text-muted-foreground mb-12">How to open, edit, and export every template. Written by me, tested on race weekends.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {items.map((t, i) => (
                    <Link
                        key={t.id}
                        to={`/tutorials/${t.id}`}
                        data-testid={`tutorial-card-${t.id}`}
                        className="group border border-border bg-carbon-gray hover:border-racing-red hover:-translate-y-1 hover:shadow-glow-red transition-[transform,box-shadow,border-color] duration-300 overflow-hidden animate-fade-up"
                        style={{ animationDelay: `${i * 60}ms` }}
                    >
                        {t.media_url && (
                            <div className="aspect-[16/9] overflow-hidden bg-carbon-hover relative">
                                <img src={t.media_url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                <div className="absolute inset-0 bg-gradient-to-t from-carbon-black/90 to-transparent" />
                                <span className="absolute bottom-3 left-3 inline-flex items-center gap-2 text-xs font-heading uppercase tracking-widest text-white">
                                    <GraduationCap className="w-4 h-4" /> Read Tutorial
                                </span>
                            </div>
                        )}
                        <div className="p-6 space-y-3">
                            <h3 className="font-heading font-bold uppercase italic text-2xl tracking-tight group-hover:text-racing-red transition-colors">{t.title}</h3>
                            <p className="text-sm text-muted-foreground line-clamp-2">{t.description}</p>
                            <span className="inline-flex items-center gap-2 text-xs font-heading uppercase tracking-widest text-racing-red">
                                Open <ArrowRight className="w-3.5 h-3.5" />
                            </span>
                        </div>
                    </Link>
                ))}
                {items.length === 0 && <p className="text-muted-foreground">No tutorials yet — drop by the admin panel to add some.</p>}
            </div>
        </div>
    );
}
