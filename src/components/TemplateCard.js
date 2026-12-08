import { Link } from "react-router-dom";
import { Download, Heart, FileType, FileArchive } from "lucide-react";

export default function TemplateCard({ t, index = 0 }) {
    const badgeColor =
        t.file_type === "PSD"
            ? "bg-racing-red text-white"
            : t.file_type === "BOTH"
            ? "bg-white text-black"
            : "bg-tv-green text-black";

    const pos = t.thumbnail_position || "50% 50%";
    const zoomScale = (Number(t.thumbnail_zoom) || 100) / 100;
    const fileCount = Array.isArray(t.files) ? t.files.length : 0;

    return (
        <Link
            to={`/templates/${t.id}`}
            data-testid={`template-card-${t.id}`}
            className="group block relative border border-border bg-carbon-gray overflow-hidden hover:border-racing-red hover:-translate-y-1 hover:shadow-glow-red transition-[transform,box-shadow,border-color] duration-300 animate-fade-up"
            style={{ animationDelay: `${index * 60}ms` }}
        >
            <div className="relative aspect-[16/10] overflow-hidden bg-carbon-hover">
                <div
                    style={{
                        transform: `scale(${zoomScale})`,
                        transformOrigin: pos,
                    }}
                    className="w-full h-full"
                >
                    <img
                        src={t.thumbnail_url}
                        alt={t.title}
                        loading="lazy"
                        style={{ objectPosition: pos }}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-carbon-black via-carbon-black/30 to-transparent pointer-events-none" />
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className={`px-2.5 py-1 text-[10px] font-heading font-bold uppercase tracking-[0.2em] ${badgeColor}`}>
                        <FileType className="w-3 h-3 inline mr-1 -mt-0.5" />
                        {t.file_type}
                    </span>
                    {fileCount > 1 && (
                        <span className="px-2 py-1 text-[10px] font-heading font-bold uppercase tracking-[0.15em] bg-carbon-black/85 border border-racing-red text-white">
                            <FileArchive className="w-3 h-3 inline mr-1 -mt-0.5 text-racing-red" />
                            {fileCount} Files
                        </span>
                    )}
                </div>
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
