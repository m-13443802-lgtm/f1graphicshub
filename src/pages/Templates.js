import { useEffect, useState } from "react";
import api from "../lib/api";
import TemplateCard from "../components/TemplateCard";
import { Button } from "../components/ui/button";

const categories = [
    { id: "all", label: "All" },
    { id: "race-poster", label: "Race Posters" },
    { id: "driver-graphic", label: "Driver Graphics" },
    { id: "thumbnail", label: "Thumbnails" },
    { id: "intro", label: "Intros" },
    { id: "other", label: "Other" },
];
const fileTypes = [
    { id: "all", label: "All Files" },
    { id: "PSD", label: "PSD" },
    { id: "AEP", label: "After Effects" },
];

export default function Templates() {
    const [items, setItems] = useState([]);
    const [cat, setCat] = useState("all");
    const [ft, setFt] = useState("all");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        api.get("/templates", { params: { category: cat, file_type: ft } })
            .then(({ data }) => setItems(data))
            .finally(() => setLoading(false));
    }, [cat, ft]);

    return (
        <div className="px-6 md:px-12 py-12" data-testid="templates-page">
            <div className="mb-10">
                <p className="font-heading uppercase text-xs tracking-[0.3em] text-racing-red mb-2">Marketplace</p>
                <h1 className="font-heading font-black uppercase italic text-5xl md:text-6xl tracking-tighter">All Templates</h1>
                <p className="mt-3 text-muted-foreground max-w-2xl">Every file is free. Signup required only when you&apos;re ready to download.</p>
            </div>

            <div className="mb-8 space-y-4">
                <div className="flex flex-wrap gap-2" data-testid="filter-category">
                    {categories.map((c) => (
                        <Button
                            key={c.id}
                            variant={cat === c.id ? "default" : "outline"}
                            onClick={() => setCat(c.id)}
                            data-testid={`filter-cat-${c.id}`}
                            className={`rounded-none font-heading uppercase text-xs tracking-widest border-border ${cat === c.id ? "bg-racing-red hover:bg-racing-red-hover border-racing-red text-white" : ""}`}
                        >
                            {c.label}
                        </Button>
                    ))}
                </div>
                <div className="flex flex-wrap gap-2" data-testid="filter-filetype">
                    {fileTypes.map((c) => (
                        <Button
                            key={c.id}
                            variant={ft === c.id ? "default" : "outline"}
                            onClick={() => setFt(c.id)}
                            data-testid={`filter-ft-${c.id}`}
                            className={`rounded-none font-heading uppercase text-xs tracking-widest border-border ${ft === c.id ? "bg-tv-green hover:bg-tv-green/90 border-tv-green text-black" : ""}`}
                        >
                            {c.label}
                        </Button>
                    ))}
                </div>
            </div>

            {loading ? (
                <p className="text-muted-foreground">Loading...</p>
            ) : items.length === 0 ? (
                <p className="text-muted-foreground">No templates found for these filters.</p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {items.map((t, i) => <TemplateCard key={t.id} t={t} index={i} />)}
                </div>
            )}
        </div>
    );
}
