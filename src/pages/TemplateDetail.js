import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Heart, Download, ArrowLeft, MessageCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import api from "../lib/api";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import { useAuth } from "../contexts/AuthContext";

export default function TemplateDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, login } = useAuth();
    const [t, setT] = useState(null);
    const [liked, setLiked] = useState(false);
    const [comments, setComments] = useState([]);
    const [text, setText] = useState("");

    useEffect(() => {
        api.get(`/templates/${id}`).then(({ data }) => setT(data));
        api.get(`/templates/${id}/comments`).then(({ data }) => setComments(data));
        api.get(`/templates/${id}/liked`).then(({ data }) => setLiked(data.liked));
    }, [id]);

    if (!t) return <div className="px-6 md:px-12 py-16 text-muted-foreground">Loading...</div>;

    const handleLike = async () => {
        if (!user) { login(); return; }
        try {
            const { data } = await api.post(`/templates/${id}/like`);
            setLiked(data.liked);
            setT({ ...t, likes: t.likes + (data.liked ? 1 : -1) });
        } catch { toast.error("Could not toggle like"); }
    };

    const handleDownload = async () => {
        if (!user) { login(); return; }
        try {
            const { data } = await api.post(`/templates/${id}/download`);
            toast.success(data.credit_notice);
            setT({ ...t, downloads: t.downloads + 1 });
            if (data.file_url) window.open(data.file_url, "_blank");
        } catch { toast.error("Download failed"); }
    };

    const handleComment = async () => {
        if (!user) { login(); return; }
        if (!text.trim()) return;
        try {
            const { data } = await api.post(`/templates/${id}/comments`, { text });
            setComments([data, ...comments]);
            setText("");
        } catch { toast.error("Failed to post"); }
    };

    return (
        <div className="px-6 md:px-12 py-8" data-testid="template-detail-page">
            <button onClick={() => navigate(-1)} data-testid="back-btn" className="flex items-center gap-2 text-xs font-heading uppercase tracking-widest text-muted-foreground hover:text-racing-red mb-6">
                <ArrowLeft className="w-4 h-4" /> Back
            </button>

            <div className="grid lg:grid-cols-5 gap-8">
                <div className="lg:col-span-3">
                    <div className="border border-border overflow-hidden">
                        <img src={t.thumbnail_url} alt={t.title} className="w-full h-auto" />
                    </div>
                </div>
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex flex-wrap gap-2">
                        <span className={`px-2.5 py-1 text-[10px] font-heading font-bold uppercase tracking-[0.2em] ${t.file_type === "PSD" ? "bg-racing-red text-white" : "bg-tv-green text-black"}`}>{t.file_type}</span>
                        <span className="px-2.5 py-1 text-[10px] font-heading uppercase tracking-[0.2em] border border-border">{t.category.replace("-", " ")}</span>
                    </div>
                    <h1 className="font-heading font-black uppercase italic tracking-tight text-4xl md:text-5xl leading-none">{t.title}</h1>
                    <p className="text-muted-foreground leading-relaxed">{t.description}</p>

                    <div className="flex items-center gap-6 py-4 border-y border-border">
                        <span className="flex items-center gap-2 font-heading uppercase text-xs tracking-widest text-muted-foreground">
                            <Download className="w-4 h-4" /> {t.downloads} downloads
                        </span>
                        <span className="flex items-center gap-2 font-heading uppercase text-xs tracking-widest text-muted-foreground">
                            <Heart className="w-4 h-4" /> {t.likes} likes
                        </span>
                    </div>

                    <div className="border border-racing-red/40 bg-racing-red/10 p-4 flex gap-3">
                        <AlertCircle className="w-5 h-5 text-racing-red flex-shrink-0 mt-0.5" />
                        <p className="text-sm">
                            <strong className="font-heading uppercase tracking-wider">Credit the creator.</strong>{" "}
                            When you use this template, tag <span className="text-racing-red">@TypicalAirplane</span> — it helps me keep making free stuff.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <Button
                            onClick={handleDownload}
                            data-testid="download-btn"
                            className="rounded-none bg-racing-red hover:bg-racing-red-hover text-white font-heading uppercase tracking-widest text-xs py-6 shadow-glow-red"
                        >
                            <Download className="w-4 h-4 mr-2" /> Download
                        </Button>
                        <Button
                            onClick={handleLike}
                            data-testid="like-btn"
                            variant="outline"
                            className={`rounded-none font-heading uppercase tracking-widest text-xs py-6 border-border ${liked ? "bg-carbon-hover text-racing-red border-racing-red" : ""}`}
                        >
                            <Heart className={`w-4 h-4 mr-2 ${liked ? "fill-racing-red" : ""}`} /> {liked ? "Liked" : "Like"}
                        </Button>
                    </div>
                </div>
            </div>

            <section className="mt-16 max-w-3xl">
                <h2 className="font-heading font-bold uppercase italic tracking-tight text-3xl mb-6 flex items-center gap-3">
                    <MessageCircle className="w-6 h-6 text-racing-red" /> Comments <span className="text-muted-foreground text-lg">({comments.length})</span>
                </h2>

                <div className="mb-8 space-y-3">
                    <Textarea
                        placeholder={user ? "Share your build..." : "Sign in to comment"}
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        disabled={!user}
                        data-testid="comment-input"
                        className="rounded-none border-border bg-carbon-gray min-h-[100px]"
                    />
                    <Button
                        onClick={handleComment}
                        disabled={!user || !text.trim()}
                        data-testid="comment-submit"
                        className="rounded-none bg-racing-red hover:bg-racing-red-hover text-white font-heading uppercase tracking-widest text-xs"
                    >
                        Post Comment
                    </Button>
                    {!user && <p className="text-xs text-muted-foreground">Sign in via the sidebar to interact.</p>}
                </div>

                <div className="space-y-4">
                    {comments.map((c) => (
                        <div key={c.id} className="flex gap-3 border-l-2 border-border pl-4 py-2" data-testid={`comment-${c.id}`}>
                            {c.user_picture ? (
                                <img src={c.user_picture} alt="" className="w-8 h-8 rounded-full" />
                            ) : (
                                <div className="w-8 h-8 rounded-full bg-carbon-hover grid place-items-center text-xs">{c.user_name?.[0]}</div>
                            )}
                            <div>
                                <p className="text-sm font-medium">{c.user_name}</p>
                                <p className="text-sm text-muted-foreground mt-1">{c.text}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
