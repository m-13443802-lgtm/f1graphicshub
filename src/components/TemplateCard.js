import { Link } from "react-router-dom";
import { Download, Heart, FileType } from "lucide-react";

export default function TemplateCard({ t, index = 0 }) {
    const badgeColor = t.file_type === "PSD" ? "bg-racing-red text-white" : "bg-tv-green text-black";
    return (
        <Link
            to={`/templates/${t.id}`}
            data-testid={`template-card-${t.id}`}
            className="group block relative border border-border bg-carbon-gray overflow-hidden hover:border-racing-red hover:-translate-y-1 hover:shadow-glow-red transition-[transform,box-shadow,border-color] duration-300 animate-fade-up"
            style={{ animationDelay: `${index * 60}ms` }}
        >
            <div className="relative aspect-[16/10] overflow-hidden bg-carbon-hover">
                <img
                    src={t.thumbnail_url}
                    alt={t.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-carbon-black via-carbon-black/30 to-transparent" />
                <span className={`absolute top-3 left-3 px-2.5 py-1 text-[10px] font-heading font-bold uppercase tracking-[0.2em] ${badgeColor}`}>
                    <FileType className="w-3 h-3 inline mr-1 -mt-0.5" />
                    {t.file_type}
                </span>
                <span className="absolute top-3 right-3 px-2 py-1 text-[10px] font-heading uppercase tracking-[0.2em] bg-carbon-black/70 border border-border">
                    {t.category.replace("-", " ")}
                </span>
            </div>
            <div className="p-4 space-y-2">
                <h3 className="font-heading font-bold text-lg uppercase tracking-tight leading-tight line-clamp-2 group-hover:text-racing-red transition-colors">
                    {t.title}
                </h3>
                <p className="text-xs text-muted-foreground line-clamp-2">{t.description}</p>
                <div className="flex items-center gap-4 pt-2 text-[11px] font-heading uppercase tracking-[0.2em] text-muted-foreground">
                    <span className="flex items-center gap-1.5"><Download className="w-3.5 h-3.5" />{t.downloads}</span>
                    <span className="flex items-center gap-1.5"><Heart className="w-3.5 h-3.5" />{t.likes}</span>
                </div>
            </div>
        </Link>
    );
}
