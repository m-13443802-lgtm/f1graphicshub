import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import { useSite } from "../contexts/SiteContext";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { MessageCircle, Twitter, Instagram, Youtube, Music2, ArrowUpRight, Send, CheckCircle2 } from "lucide-react";

const socialConfig = [
    { key: "discord", label: "Discord", icon: MessageCircle, color: "from-[#5865F2] to-[#3d47c9]" },
    { key: "twitter", label: "Twitter / X", icon: Twitter, color: "from-[#1DA1F2] to-[#0d7dc7]" },
    { key: "instagram", label: "Instagram", icon: Instagram, color: "from-[#F58529] via-[#DD2A7B] to-[#8134AF]" },
    { key: "youtube", label: "YouTube", icon: Youtube, color: "from-[#FF0000] to-[#c00000]" },
    { key: "tiktok", label: "TikTok", icon: Music2, color: "from-[#25F4EE] via-white to-[#FE2C55]" },
];

const PROJECT_TYPES = [
    "Race Poster / Driver Graphic (PSD)",
    "Broadcast Lower Third / HUD (AEP)",
    "YouTube Thumbnail / Banner",
    "After Effects Intro / Motion Sting",
    "Full Custom Broadcast Pack",
    "Other Custom Request",
];

export default function Socials() {
    const { site } = useSite();
    const { user } = useAuth();
    const socials = site.socials || {};

    const [form, setForm] = useState({
        name: user?.name || "",
        discord: "",
        email: user?.email || "",
        project_type: PROJECT_TYPES[0],
        budget: "",
        deadline: "",
        reference_url: "",
        details: "",
    });
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name.trim() || !form.discord.trim() || !form.details.trim()) {
            toast.error("Please fill in your name, Discord username, and project details.");
            return;
        }
        setSubmitting(true);
        try {
            const { error } = await supabase.from("commission_requests").insert([{
                name: form.name.trim(),
                discord: form.discord.trim(),
                email: form.email.trim(),
                project_type: form.project_type,
                budget: form.budget.trim(),
                deadline: form.deadline.trim(),
                reference_url: form.reference_url.trim(),
                details: form.details.trim(),
            }]);
            if (error) throw error;
            toast.success("Commission request sent to the pit wall!");
            setSubmitted(true);
            setForm({
                name: user?.name || "",
                discord: "",
                email: user?.email || "",
                project_type: PROJECT_TYPES[0],
                budget: "",
                deadline: "",
                reference_url: "",
                details: "",
            });
        } catch {
            toast.error("Could not submit request. Try again!");
        }
        setSubmitting(false);
    };

    return (
        <div className="px-6 md:px-12 py-12" data-testid="socials-page">
            <p className="font-heading uppercase text-xs tracking-[0.3em] text-racing-red mb-2">Radio Channels</p>
            <h1 className="font-heading font-black uppercase text-4xl md:text-6xl tracking-tight mb-4">Follow the pit wall</h1>
            <p className="max-w-2xl text-muted-foreground mb-12">Every drop, tutorial and commission update goes out here first.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-16">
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
                            <p className="font-heading font-bold uppercase text-xl tracking-tight">{label}</p>
                            <p className="text-xs text-muted-foreground truncate mt-1">{url || "Coming soon"}</p>
                            {url && <ArrowUpRight className="absolute top-6 right-6 w-5 h-5 text-muted-foreground group-hover:text-racing-red transition-colors" />}
                        </a>
                    );
                })}
            </div>

            {/* Custom Commission Request Form */}
            <section className="max-w-4xl border border-racing-red/40 bg-carbon-gray p-6 md:p-10 space-y-6">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-border">
                    <div>
                        <p className="font-heading uppercase text-xs tracking-[0.3em] text-racing-red mb-1">Custom Commission Brief</p>
                        <h2 className="font-heading font-bold uppercase text-2xl md:text-3xl">{site.custom_request_heading || "Request a Custom F1 Design"}</h2>
                        <p className="text-sm text-muted-foreground mt-1">{site.custom_request_subtitle || "Submit your brief below or DM me directly on Discord."}</p>
                    </div>
                    {socials.discord && (
                        <a
                            href={socials.discord}
                            target="_blank"
                            rel="noreferrer"
                            data-testid="discord-cta"
                            className="inline-flex items-center gap-2 border border-border hover:border-racing-red hover:text-racing-red px-4 py-2.5 font-heading uppercase tracking-widest text-xs transition-colors shrink-0"
                        >
                            DM on Discord <ArrowUpRight className="w-4 h-4" />
                        </a>
                    )}
                </div>

                {submitted ? (
                    <div className="p-8 border border-tv-green/40 bg-tv-green/10 space-y-4">
                        <div className="flex items-center gap-3 text-tv-green">
                            <CheckCircle2 className="w-6 h-6" />
                            <h3 className="font-heading font-bold uppercase text-xl">Brief Received on the Pit Wall!</h3>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Thanks for submitting your commission request. I'll review your brief and reach out to you on Discord soon!
                        </p>
                        <Button
                            type="button"
                            onClick={() => setSubmitted(false)}
                            variant="outline"
                            className="rounded-none border-border font-heading uppercase tracking-widest text-xs"
                        >
                            Submit Another Request
                        </Button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">Your Name / Handle *</label>
                                <Input
                                    required
                                    placeholder="e.g. MaxV33"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    className="mt-1 rounded-none border-border bg-background"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">Discord Username * (So I can DM you)</label>
                                <Input
                                    required
                                    placeholder="e.g. typicalairplane"
                                    value={form.discord}
                                    onChange={(e) => setForm({ ...form, discord: e.target.value })}
                                    className="mt-1 rounded-none border-border bg-background"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">Graphic / Project Type *</label>
                                <div className="mt-1">
                                    <Select value={form.project_type} onValueChange={(v) => setForm({ ...form, project_type: v })}>
                                        <SelectTrigger className="rounded-none border-border bg-background">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {PROJECT_TYPES.map((type) => (
                                                <SelectItem key={type} value={type}>{type}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">Email (Optional)</label>
                                <Input
                                    type="email"
                                    placeholder="you@example.com"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    className="mt-1 rounded-none border-border bg-background"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">Budget / Offer (Optional)</label>
                                <Input
                                    placeholder="e.g. $10 / Free / Nitro / Negotiable"
                                    value={form.budget}
                                    onChange={(e) => setForm({ ...form, budget: e.target.value })}
                                    className="mt-1 rounded-none border-border bg-background"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">Target Deadline (Optional)</label>
                                <Input
                                    placeholder="e.g. Before Sunday's Grand Prix"
                                    value={form.deadline}
                                    onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                                    className="mt-1 rounded-none border-border bg-background"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">Reference Link (Optional)</label>
                            <Input
                                placeholder="Link to example image, driver photo, or inspiration"
                                value={form.reference_url}
                                onChange={(e) => setForm({ ...form, reference_url: e.target.value })}
                                className="mt-1 rounded-none border-border bg-background"
                            />
                        </div>

                        <div>
                            <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">Design Brief & Details *</label>
                            <Textarea
                                required
                                placeholder="Describe the driver, team colors, text, dimensions (1:1 or 16:9), or animation style you want..."
                                value={form.details}
                                onChange={(e) => setForm({ ...form, details: e.target.value })}
                                className="mt-1 rounded-none border-border bg-background min-h-[130px]"
                            />
                        </div>

                        <Button
                            type="submit"
                            disabled={submitting}
                            className="rounded-none bg-racing-red hover:bg-racing-red-hover text-white font-heading uppercase tracking-widest text-xs px-8 py-6 shadow-glow-red"
                        >
                            <Send className="w-4 h-4 mr-2" /> {submitting ? "Sending Brief..." : "Submit Commission Request"}
                        </Button>
                    </form>
                )}
            </section>
        </div>
    );
}
