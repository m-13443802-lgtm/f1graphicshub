import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api from "../lib/api";

export default function TutorialDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [t, setT] = useState(null);
    useEffect(() => { api.get(`/tutorials/${id}`).then(({ data }) => setT(data)); }, [id]);
    if (!t) return <div className="px-6 md:px-12 py-16 text-muted-foreground">Loading...</div>;

    return (
        <div className="px-6 md:px-12 py-8 max-w-3xl" data-testid="tutorial-detail-page">
            <button onClick={() => navigate(-1)} data-testid="tutorial-back-btn" className="flex items-center gap-2 text-xs font-heading uppercase tracking-widest text-muted-foreground hover:text-racing-red mb-6">
                <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <p className="font-heading uppercase text-xs tracking-[0.3em] text-racing-red mb-2">Tutorial</p>
            <h1 className="font-heading font-black uppercase italic text-4xl md:text-5xl tracking-tighter leading-none mb-4">{t.title}</h1>
            <p className="text-muted-foreground mb-8">{t.description}</p>
            {t.media_url && <img src={t.media_url} alt="" className="border border-border w-full h-auto mb-8" />}
            {t.video_url && (
                <div className="aspect-video border border-border mb-8">
                    <iframe src={t.video_url} title={t.title} className="w-full h-full" allowFullScreen />
                </div>
            )}
            <article className="prose prose-invert max-w-none whitespace-pre-line text-foreground leading-relaxed">
                {t.body}
            </article>
        </div>
    );
}
