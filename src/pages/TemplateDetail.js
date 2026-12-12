
import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    Heart, Download, ArrowLeft, MessageCircle, AlertCircle,
    FileArchive, Film, Image as ImageIcon, LogIn, X, Lock
} from "lucide-react";
import { toast } from "sonner";
import api from "../lib/api";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import { useAuth } from "../contexts/AuthContext";

export default function TemplateDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, login } = useAuth();
    const videoRef = useRef(null);

    const [t, setT] = useState(null);
    const [liked, setLiked] = useState(false);
    const [comments, setComments] = useState([]);
    const [text, setText] = useState("");
    const [mediaMode, setMediaMode] = useState("video");
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [showPrivacyModal, setShowPrivacyModal] = useState(false);
    const [authActionLabel, setAuthActionLabel] = useState("download this template");

    useEffect(() => {
        api.get(`/templates/${id}`).then(({ data }) => {
            setT(data);
            setMediaMode(data?.preview_video_url ? "video" : "image");
        });
        api.get(`/templates/${id}/comments`).then(({ data }) => setComments(data));
        api.get(`/templates/${id}/liked`).then(({ data }) => setLiked(data.liked));
    }, [id]);

    if (!t) return <div className="px-6 md:px-12 py-16 text-muted-foreground">Loading...</div>;

    const attachedFiles = Array.isArray(t.files) && t.files.length > 0
        ? t.files
        : t.file_url
            ? [{ name: `${t.title}.${(t.file_type || "zip").toLowerCase()}`, url: t.file_url }]
            : [];

    const requireSignIn = (actionText) => {
        if (videoRef.current && !videoRef.current.paused) {
            videoRef.current.pause();
        }
        setAuthActionLabel(actionText);
        setShowAuthModal(true);
    };

    const closeAuthModal = () => {
        setShowAuthModal(false);
        if (videoRef.current && mediaMode === "video") {
            videoRef.current.play().catch(() => {});
        }
    };

    const handlePrivacyAccept = async () => {
        setShowPrivacyModal(false);
        setShowAuthModal(false);

        try {
            await login();
        } catch {
            toast.error("Google sign-in could not be started. Please try again.");
        }
    };

    const handleLike = async () => {
        if (!user) {
            requireSignIn("like this template");
            return;
        }
        try {
            const { data } = await api.post(`/templates/${id}/like`);
            setLiked(data.liked);
            setT({ ...t, likes: t.likes + (data.liked ? 1 : -1) });
        } catch {
            toast.error("Could not toggle like");
        }
    };

    const handleDownloadSingle = async (targetUrl) => {
        if (!user) {
            requireSignIn("download this template");
            return;
        }
        try {
            const { data } = await api.post(`/templates/${id}/download`);
            toast.success(data.credit_notice);
            setT({ ...t, downloads: t.downloads + 1 });
            const urlToOpen = targetUrl || data.file_url;
            if (urlToOpen) window.open(urlToOpen, "_blank");
        } catch {
            toast.error("Download failed");
        }
    };

    const handleDownloadAll = async () => {
        if (!user) {
            requireSignIn("download all template files");
            return;
        }
        try {
            const { data } = await api.post(`/templates/${id}/download`);
            toast.success(data.credit_notice);
            setT({ ...t, downloads: t.downloads + 1 });
            attachedFiles.forEach((f, idx) => {
                if (f.url) {
                    setTimeout(() => window.open(f.url, "_blank"), idx * 300);
                }
            });
        } catch {
            toast.error("Download failed");
        }
    };

    const handleComment = async () => {
        if (!user) {
            requireSignIn("post a comment");
            return;
        }
        if (!text.trim()) return;
        try {
            const { data } = await api.post(`/templates/${id}/comments`, { text });
            setComments([data, ...comments]);
            setText("");
        } catch {
            toast.error("Failed to post");
        }
    };

    return (
        <div className="px-6 md:px-12 py-8" data-testid="template-detail-page">

            {/* Pit Wall Access Popup */}
            {showAuthModal && !user && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
                    onClick={closeAuthModal}
                >
                    <div
                        className="relative w-full max-w-md border border-racing-red bg-carbon-gray p-6 md:p-8 shadow-glow-red space-y-5"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={closeAuthModal}
                            aria-label="Close"
                            className="absolute top-4 right-4 p-1.5 text-muted-foreground hover:text-racing-red transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="flex items-center gap-2 text-racing-red">
                            <Lock className="w-4 h-4" />
                            <span className="font-heading uppercase text-xs tracking-[0.25em] font-bold">
                                Pit Wall Access Required
                            </span>
                        </div>

                        <div>
                            <h3 className="font-heading font-black uppercase text-2xl md:text-3xl leading-tight">
                                Sign in to continue
                            </h3>
                            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                                You need a free account to{" "}
                                <span className="text-foreground font-medium">
                                    {authActionLabel}
                                </span>
                                . Sign in with Google in one click — it takes 2 seconds!
                            </p>
                        </div>

                        <div className="pt-2 space-y-2.5">
                            <Button
                                onClick={() => setShowPrivacyModal(true)}
                                data-testid="modal-google-signin-btn"
                                className="w-full rounded-none bg-racing-red hover:bg-racing-red-hover text-white font-heading uppercase tracking-widest text-xs py-6 shadow-glow-red"
                            >
                                <LogIn className="w-4 h-4 mr-2" />
                                Sign in with Google
                            </Button>

                            <Button
                                type="button"
                                variant="outline"
                                onClick={closeAuthModal}
                                className="w-full rounded-none border-border text-xs font-heading uppercase tracking-widest text-muted-foreground hover:text-foreground"
                            >
                                Maybe Later
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Privacy Policy Popup */}
            {showPrivacyModal && !user && (
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 backdrop-blur-md p-4"
                    onClick={() => setShowPrivacyModal(false)}
                >
                    <div
                        className="relative w-full max-w-md border border-racing-red bg-carbon-gray shadow-glow-red"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setShowPrivacyModal(false)}
                            aria-label="Close privacy policy"
                            className="absolute top-4 right-4 p-1.5 text-muted-foreground hover:text-racing-red transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="p-6 pb-4">
                            <div className="flex items-center gap-2 text-racing-red mb-3">
                                <Lock className="w-4 h-4" />
                                <span className="font-heading uppercase text-xs tracking-widest font-bold">
                                    Privacy Notice
                                </span>
                            </div>

                            <h2 className="font-heading font-black uppercase text-2xl">
                                Before you sign in
                            </h2>

                            <p className="text-xs text-muted-foreground mt-2">
                                F1 Graphics Hub · Privacy Policy
                            </p>
                        </div>

                        <div className="px-6 pb-6 max-h-[45vh] overflow-y-auto space-y-4 text-sm leading-relaxed">
                            <section>
                                <h3 className="font-heading uppercase text-foreground mb-1">
                                    Information we collect
                                </h3>
                                <p className="text-muted-foreground">
                                    When you sign in with Google, we receive basic
                                    account information made available by Google,
                                    such as your name, email address and profile picture.
                                </p>
                            </section>

                            <section>
                                <h3 className="font-heading uppercase text-foreground mb-1">
                                    How we use your information
                                </h3>
                                <p className="text-muted-foreground">
                                    Your information is used to authenticate your account
                                    and provide account-related features such as downloads,
                                    likes and comments.
                                </p>
                            </section>

                            <section>
                                <h3 className="font-heading uppercase text-foreground mb-1">
                                    Storage and third-party services
                                </h3>
                                <p className="text-muted-foreground">
                                    Google handles Google sign-in, while Supabase provides
                                    authentication and account storage services.
                                    These services process information according to
                                    their own privacy policies.
                                </p>
                            </section>

                            <section>
                                <h3 className="font-heading uppercase text-foreground mb-1">
                                    Your choice
                                </h3>
                                <p className="text-muted-foreground">
                                    Signing in is optional. You can reject this notice
                                    and return to the sign-in prompt without signing in.
                                    Accepting allows you to continue to Google sign-in.
                                </p>
                            </section>

                            <p className="text-xs text-muted-foreground border-t border-border pt-3">
                                This privacy notice is a draft. The site owner should
                                complete the contact details, data-retention period
                                and account/data deletion instructions before treating
                                it as a final legal policy.
                            </p>
                        </div>

                        <div className="grid grid-cols-2 border-t border-border">
                            <button
                                type="button"
                                onClick={() => setShowPrivacyModal(false)}
                                className="px-3 py-4 bg-carbon-hover hover:bg-carbon-line font-heading uppercase text-sm transition-colors"
                            >
                                Reject
                            </button>

                            <button
                                type="button"
                                onClick={handlePrivacyAccept}
                                className="px-3 py-4 bg-racing-red hover:bg-racing-red-hover text-white font-heading uppercase text-sm transition-colors"
                            >
                                Accept & Continue
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <button
                onClick={() => navigate(-1)}
                data-testid="back-btn"
                className="flex items-center gap-2 text-xs font-heading uppercase tracking-widest text-muted-foreground hover:text-racing-red mb-6"
            >
                <ArrowLeft className="w-4 h-4" /> Back
            </button>

            <div className="grid lg:grid-cols-5 gap-8">
                <div className="lg:col-span-3 space-y-3">
                    {t.preview_video_url && (
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setMediaMode("video")}
                                className={`px-3 py-1.5 text-[11px] font-heading uppercase tracking-widest border flex items-center gap-1.5 transition-colors ${
                                    mediaMode === "video"
                                        ? "bg-racing-red border-racing-red text-white"
                                        : "border-border bg-carbon-gray text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                <Film className="w-3.5 h-3.5" /> Motion Preview
                            </button>

                            <button
                                type="button"
                                onClick={() => setMediaMode("image")}
                                className={`px-3 py-1.5 text-[11px] font-heading uppercase tracking-widest border flex items-center gap-1.5 transition-colors ${
                                    mediaMode === "image"
                                        ? "bg-racing-red border-racing-red text-white"
                                        : "border-border bg-carbon-gray text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                <ImageIcon className="w-3.5 h-3.5" /> Thumbnail
                            </button>
                        </div>
                    )}

                    <div className="relative border border-border overflow-hidden bg-carbon-black">
                        {t.preview_video_url && mediaMode === "video" ? (
                            <div className="relative flex items-center justify-center overflow-hidden">
                                <img
                                    src={t.thumbnail_url}
                                    alt=""
                                    aria-hidden="true"
                                    className="absolute inset-0 w-full h-full object-cover scale-125 blur-2xl brightness-50 saturate-150 pointer-events-none"
                                />

                                <video
                                    ref={videoRef}
                                    src={t.preview_video_url}
                                    poster={t.thumbnail_url}
                                    autoPlay
                                    muted
                                    loop
                                    playsInline
                                    onClick={(e) => (
                                        e.currentTarget.paused
                                            ? e.currentTarget.play()
                                            : e.currentTarget.pause()
                                    )}
                                    title="Click to pause/play"
                                    className="relative w-full h-auto max-h-[560px] object-contain drop-shadow-[0_10px_28px_rgba(0,0,0,0.85)] cursor-pointer"
                                />
                            </div>
                        ) : (
                            <img
                                src={t.thumbnail_url}
                                alt={t.title}
                                style={{ objectPosition: t.thumbnail_position || "50% 50%" }}
                                className="w-full h-auto"
                            />
                        )}
                    </div>
                </div>

                <div className="lg:col-span-2 space-y-6">
                    <div className="flex flex-wrap gap-2">
                        <span className={`px-2.5 py-1 text-[10px] font-heading font-bold uppercase tracking-[0.2em] ${t.file_type === "PSD" ? "bg-racing-red text-white" : "bg-tv-green text-black"}`}>
                            {t.file_type}
                        </span>

                        <span className="px-2.5 py-1 text-[10px] font-heading uppercase tracking-[0.2em] border border-border">
                            {t.category.replace("-", " ")}
                        </span>

                        {t.preview_video_url && (
                            <span className="px-2.5 py-1 text-[10px] font-heading uppercase tracking-[0.2em] border border-tv-green text-tv-green">
                                Video Preview
                            </span>
                        )}

                        {attachedFiles.length > 1 && (
                            <span className="px-2.5 py-1 text-[10px] font-heading uppercase tracking-[0.2em] border border-racing-red text-racing-red">
                                {attachedFiles.length} Files Included
                            </span>
                        )}
                    </div>

                    <h1 className="font-heading font-black uppercase tracking-tight text-3xl md:text-4xl leading-tight">
                        {t.title}
                    </h1>

                    <p className="text-muted-foreground leading-relaxed">
                        {t.description}
                    </p>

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
                            <strong className="font-heading uppercase tracking-wider">
                                Credit the creator.
                            </strong>{" "}
                            When you use this template, tag{" "}
                            <span className="text-racing-red">@TypicalAirplane</span>
                            {" "}— it helps me keep making free stuff.
                        </p>
                    </div>

                    {attachedFiles.length > 1 && (
                        <div className="space-y-2 border border-border bg-carbon-gray p-4">
                            <p className="text-[11px] font-heading uppercase tracking-widest text-muted-foreground">
                                Included Files ({attachedFiles.length})
                            </p>

                            <div className="space-y-1.5">
                                {attachedFiles.map((fileItem, idx) => (
                                    <div
                                        key={idx}
                                        className="flex items-center justify-between gap-2 bg-background border border-border px-3 py-2 text-xs"
                                    >
                                        <div className="flex items-center gap-2 min-w-0">
                                            <FileArchive className="w-4 h-4 text-racing-red shrink-0" />
                                            <span className="font-mono truncate">
                                                {fileItem.name}
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => handleDownloadSingle(fileItem.url)}
                                            className="font-heading uppercase text-[10px] tracking-widest text-racing-red hover:underline shrink-0 flex items-center gap-1"
                                        >
                                            <Download className="w-3.5 h-3.5" /> Get
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                        <Button
                            onClick={attachedFiles.length > 1 ? handleDownloadAll : () => handleDownloadSingle(attachedFiles[0]?.url)}
                            data-testid="download-btn"
                            className="rounded-none bg-racing-red hover:bg-racing-red-hover text-white font-heading uppercase tracking-widest text-xs py-6 shadow-glow-red"
                        >
                            <Download className="w-4 h-4 mr-2" />
                            {attachedFiles.length > 1
                                ? `Download All (${attachedFiles.length})`
                                : "Download"}
                        </Button>

                        <Button
                            onClick={handleLike}
                            data-testid="like-btn"
                            variant="outline"
                            className={`rounded-none font-heading uppercase tracking-widest text-xs py-6 border-border ${liked ? "bg-carbon-hover text-racing-red border-racing-red" : ""}`}
                        >
                            <Heart className={`w-4 h-4 mr-2 ${liked ? "fill-racing-red" : ""}`} />
                            {liked ? "Liked" : "Like"}
                        </Button>
                    </div>
                </div>
            </div>

            <section className="mt-16 max-w-3xl">
                <h2 className="font-heading font-bold uppercase tracking-tight text-3xl mb-6 flex items-center gap-3">
                    <MessageCircle className="w-6 h-6 text-racing-red" />
                    Comments
                    <span className="text-muted-foreground text-lg">
                        ({comments.length})
                    </span>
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

                    {!user && (
                        <p className="text-xs text-muted-foreground">
                            Sign in via the sidebar to interact.
                        </p>
                    )}
                </div>

                <div className="space-y-4">
                    {comments.map((c) => (
                        <div
                            key={c.id}
                            className="flex gap-3 border-l-2 border-border pl-4 py-2"
                            data-testid={`comment-${c.id}`}
                        >
                            {c.user_picture ? (
                                <img
                                    src={c.user_picture}
                                    alt=""
                                    className="w-8 h-8 rounded-full"
                                />
                            ) : (
                                <div className="w-8 h-8 rounded-full bg-carbon-hover grid place-items-center text-xs">
                                    {c.user_name?.[0]}
                                </div>
                            )}

                            <div>
                                <p className="text-sm font-medium">{c.user_name}</p>
                                <p className="text-sm text-muted-foreground mt-1">
                                    {c.text}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
