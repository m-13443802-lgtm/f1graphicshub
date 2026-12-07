import { useEffect, useState } from "react";
import { toast } from "sonner";
import api from "../lib/api";
import { useAuth } from "../contexts/AuthContext";
import { useSite } from "../contexts/SiteContext";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Trash2, Upload, Save, BarChart3 } from "lucide-react";

const CATEGORIES = ["race-poster", "driver-graphic", "thumbnail", "intro", "other"];
const FILE_TYPES = ["PSD", "AEP"];

function TemplateForm({ onCreated }) {
    const [f, setF] = useState({ title: "", description: "", category: "race-poster", file_type: "PSD", thumbnail_url: "", file_url: "" });
    const [uploading, setUploading] = useState(false);

    const submit = async () => {
        if (!f.title || !f.thumbnail_url) { toast.error("Title & thumbnail required"); return; }
        try {
            await api.post("/templates", f);
            toast.success("Template added");
            setF({ title: "", description: "", category: "race-poster", file_type: "PSD", thumbnail_url: "", file_url: "" });
            onCreated();
        } catch { toast.error("Create failed"); }
    };

    const upload = async (e, field) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        const fd = new FormData();
        fd.append("file", file);
        try {
            const { data } = await api.post("/upload", fd);
            setF({ ...f, [field]: data.url });
            toast.success("Uploaded");
        } catch { toast.error("Upload failed"); }
        setUploading(false);
    };

    return (
        <div className="space-y-4 border border-border p-6 bg-carbon-gray">
            <h3 className="font-heading uppercase italic text-2xl tracking-tight">New Template</h3>
            <Input placeholder="Title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} data-testid="admin-template-title" className="rounded-none border-border bg-background" />
            <Textarea placeholder="Description" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} data-testid="admin-template-desc" className="rounded-none border-border bg-background" />
            <div className="grid grid-cols-2 gap-3">
                <Select value={f.category} onValueChange={(v) => setF({ ...f, category: v })}>
                    <SelectTrigger className="rounded-none border-border bg-background" data-testid="admin-template-category"><SelectValue /></SelectTrigger>
                    <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
                <Select value={f.file_type} onValueChange={(v) => setF({ ...f, file_type: v })}>
                    <SelectTrigger className="rounded-none border-border bg-background" data-testid="admin-template-filetype"><SelectValue /></SelectTrigger>
                    <SelectContent>{FILE_TYPES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
            </div>
            <div>
                <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">Thumbnail URL</label>
                <div className="flex gap-2 mt-1">
                    <Input placeholder="https://..." value={f.thumbnail_url} onChange={(e) => setF({ ...f, thumbnail_url: e.target.value })} data-testid="admin-thumb-url" className="rounded-none border-border bg-background" />
                    <label className="cursor-pointer border border-border px-3 py-2 hover:bg-carbon-hover">
                        <Upload className="w-4 h-4" />
                        <input type="file" accept="image/*" onChange={(e) => upload(e, "thumbnail_url")} className="hidden" data-testid="admin-thumb-upload" />
                    </label>
                </div>
            </div>
            <div>
                <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">File URL (PSD/AEP)</label>
                <div className="flex gap-2 mt-1">
                    <Input placeholder="https://..." value={f.file_url} onChange={(e) => setF({ ...f, file_url: e.target.value })} data-testid="admin-file-url" className="rounded-none border-border bg-background" />
                    <label className="cursor-pointer border border-border px-3 py-2 hover:bg-carbon-hover">
                        <Upload className="w-4 h-4" />
                        <input type="file" onChange={(e) => upload(e, "file_url")} className="hidden" data-testid="admin-file-upload" />
                    </label>
                </div>
            </div>
            <Button onClick={submit} disabled={uploading} data-testid="admin-template-save" className="rounded-none bg-racing-red hover:bg-racing-red-hover text-white font-heading uppercase tracking-widest text-xs">
                <Save className="w-4 h-4 mr-2" /> Save Template
            </Button>
        </div>
    );
}

function TutorialForm({ onCreated }) {
    const [f, setF] = useState({ title: "", description: "", body: "", media_url: "", video_url: "" });
    const submit = async () => {
        if (!f.title) { toast.error("Title required"); return; }
        try { await api.post("/tutorials", f); toast.success("Tutorial added"); setF({ title: "", description: "", body: "", media_url: "", video_url: "" }); onCreated(); }
        catch { toast.error("Create failed"); }
    };
    return (
        <div className="space-y-4 border border-border p-6 bg-carbon-gray">
            <h3 className="font-heading uppercase italic text-2xl tracking-tight">New Tutorial</h3>
            <Input placeholder="Title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} data-testid="admin-tut-title" className="rounded-none border-border bg-background" />
            <Input placeholder="Short description" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} data-testid="admin-tut-desc" className="rounded-none border-border bg-background" />
            <Textarea placeholder="Body (markdown-ish)" value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} data-testid="admin-tut-body" className="rounded-none border-border bg-background min-h-[160px]" />
            <Input placeholder="Media URL (image)" value={f.media_url} onChange={(e) => setF({ ...f, media_url: e.target.value })} className="rounded-none border-border bg-background" />
            <Input placeholder="Video embed URL (optional)" value={f.video_url} onChange={(e) => setF({ ...f, video_url: e.target.value })} className="rounded-none border-border bg-background" />
            <Button onClick={submit} data-testid="admin-tut-save" className="rounded-none bg-racing-red hover:bg-racing-red-hover text-white font-heading uppercase tracking-widest text-xs">
                <Save className="w-4 h-4 mr-2" /> Save Tutorial
            </Button>
        </div>
    );
}

function SiteForm({ onSaved }) {
    const EMPTY = {
        logo_text: "", logo_image_url: "", brand_name: "", tagline: "",
        hero_label: "", hero_title_line1: "", hero_title_line2: "", hero_title_line3: "",
        hero_subtitle: "", hero_image_url: "",
        bio: "", journey: "",
        description_heading_line1: "", description_heading_line2: "", description_image_url: "",
        custom_request_heading: "", custom_request_subtitle: "",
        footer_copyright: "", footer_subtitle: "",
        socials: { discord: "", twitter: "", instagram: "", youtube: "", tiktok: "" },
    };
    const [f, setF] = useState(EMPTY);
    useEffect(() => { api.get("/site").then(({ data }) => setF({ ...EMPTY, ...data, socials: { ...EMPTY.socials, ...(data.socials || {}) } })); }, []);

    const set = (k, v) => setF({ ...f, [k]: v });
    const setSocial = (k, v) => setF({ ...f, socials: { ...f.socials, [k]: v } });

    const uploadImage = async (field, file) => {
        if (!file) return;
        const fd = new FormData();
        fd.append("file", file);
        try {
            const { data } = await api.post("/upload", fd);
            set(field, data.url);
            toast.success("Uploaded");
        } catch { toast.error("Upload failed"); }
    };

    const save = async () => {
        try { await api.patch("/site", f); toast.success("Site content saved"); onSaved && onSaved(); }
        catch { toast.error("Save failed"); }
    };

    const field = (key, label, { textarea = false, rows = 3 } = {}) => (
        <div key={key}>
            <label className="text-[10px] font-heading uppercase tracking-[0.25em] text-muted-foreground block mb-1">{label}</label>
            {textarea ? (
                <Textarea value={f[key] || ""} onChange={(e) => set(key, e.target.value)} rows={rows} data-testid={`site-${key}`} className="rounded-none border-border bg-background" />
            ) : (
                <Input value={f[key] || ""} onChange={(e) => set(key, e.target.value)} data-testid={`site-${key}`} className="rounded-none border-border bg-background" />
            )}
        </div>
    );

    const imageField = (key, label) => (
        <div key={key}>
            <label className="text-[10px] font-heading uppercase tracking-[0.25em] text-muted-foreground block mb-1">{label}</label>
            <div className="flex gap-2">
                <Input value={f[key] || ""} onChange={(e) => set(key, e.target.value)} placeholder="https://... or upload" data-testid={`site-${key}`} className="rounded-none border-border bg-background" />
                <label className="cursor-pointer border border-border px-3 py-2 hover:bg-carbon-hover flex items-center">
                    <Upload className="w-4 h-4" />
                    <input type="file" accept="image/*" onChange={(e) => uploadImage(key, e.target.files?.[0])} className="hidden" data-testid={`site-${key}-upload`} />
                </label>
            </div>
            {f[key] && <img src={f[key]} alt="" className="mt-2 h-24 border border-border object-cover" />}
        </div>
    );

    return (
        <div className="space-y-6">
            <section className="border border-border bg-carbon-gray p-6 space-y-3">
                <h3 className="font-heading uppercase italic text-xl tracking-tight text-racing-red">Branding</h3>
                <div className="grid md:grid-cols-3 gap-3">
                    {field("logo_text", "Logo text (gradient fallback)")}
                    {field("brand_name", "Brand name")}
                    {field("tagline", "Tagline / subtitle")}
                </div>
                {imageField("logo_image_url", "Logo image (overrides text — PNG with transparent bg recommended)")}
                <p className="text-[11px] text-muted-foreground">Paste a URL or upload a PNG/SVG. Your logo replaces the TV gradient everywhere. Leave empty to use the text logo.</p>
            </section>

            <section className="border border-border bg-carbon-gray p-6 space-y-3">
                <h3 className="font-heading uppercase italic text-xl tracking-tight text-racing-red">Home Hero</h3>
                {field("hero_label", "Small red label above heading")}
                <div className="grid md:grid-cols-3 gap-3">
                    {field("hero_title_line1", "Title line 1")}
                    {field("hero_title_line2", "Title line 2 (red)")}
                    {field("hero_title_line3", "Title line 3")}
                </div>
                {field("hero_subtitle", "Hero subtitle paragraph", { textarea: true, rows: 3 })}
                {imageField("hero_image_url", "Hero background image")}
            </section>

            <section className="border border-border bg-carbon-gray p-6 space-y-3">
                <h3 className="font-heading uppercase italic text-xl tracking-tight text-racing-red">Description Page</h3>
                <div className="grid md:grid-cols-2 gap-3">
                    {field("description_heading_line1", "Heading line 1")}
                    {field("description_heading_line2", "Heading line 2 (gradient)")}
                </div>
                {imageField("description_image_url", "Description background image")}
                {field("bio", "Bio", { textarea: true, rows: 4 })}
                {field("journey", "Journey story", { textarea: true, rows: 7 })}
            </section>

            <section className="border border-border bg-carbon-gray p-6 space-y-3">
                <h3 className="font-heading uppercase italic text-xl tracking-tight text-racing-red">Socials & Custom Requests</h3>
                {field("custom_request_heading", "Custom request heading")}
                {field("custom_request_subtitle", "Custom request subtitle")}
                <div className="grid md:grid-cols-2 gap-3 pt-2">
                    {["discord", "twitter", "instagram", "youtube", "tiktok"].map((k) => (
                        <div key={k}>
                            <label className="text-[10px] font-heading uppercase tracking-[0.25em] text-muted-foreground block mb-1">{k} URL</label>
                            <Input value={f.socials[k] || ""} onChange={(e) => setSocial(k, e.target.value)} data-testid={`admin-social-${k}`} className="rounded-none border-border bg-background" />
                        </div>
                    ))}
                </div>
            </section>

            <section className="border border-border bg-carbon-gray p-6 space-y-3">
                <h3 className="font-heading uppercase italic text-xl tracking-tight text-racing-red">Footer</h3>
                <div className="grid md:grid-cols-2 gap-3">
                    {field("footer_copyright", "Copyright line")}
                    {field("footer_subtitle", "Footer subtitle")}
                </div>
            </section>

            <Button onClick={save} data-testid="admin-site-save" className="rounded-none bg-racing-red hover:bg-racing-red-hover text-white font-heading uppercase tracking-widest text-xs w-full md:w-auto px-10 py-6 shadow-glow-red">
                <Save className="w-4 h-4 mr-2" /> Save All Content
            </Button>
        </div>
    );
}

export default function Admin() {
    const { user, loading } = useAuth();
    const { reload: reloadSite } = useSite();
    const [templates, setTemplates] = useState([]);
    const [tutorials, setTutorials] = useState([]);
    const [stats, setStats] = useState({});

    const load = () => {
        api.get("/templates").then(({ data }) => setTemplates(data));
        api.get("/tutorials").then(({ data }) => setTutorials(data));
        api.get("/admin/stats").then(({ data }) => setStats(data)).catch(() => {});
    };
    useEffect(() => { if (user?.is_admin) load(); }, [user]);

    const delTemplate = async (id) => {
        if (!window.confirm("Delete this template?")) return;
        await api.delete(`/templates/${id}`); load(); toast.success("Deleted");
    };
    const delTutorial = async (id) => {
        if (!window.confirm("Delete this tutorial?")) return;
        await api.delete(`/tutorials/${id}`); load(); toast.success("Deleted");
    };

    if (loading) return <div className="px-6 py-16 text-muted-foreground">Loading...</div>;
    if (!user) return <div className="px-6 py-16">Please sign in.</div>;
    if (!user.is_admin) return <div className="px-6 py-16 text-muted-foreground">Access denied. Admin only.</div>;

    return (
        <div className="px-6 md:px-12 py-12" data-testid="admin-page">
            <p className="font-heading uppercase text-xs tracking-[0.3em] text-tv-green mb-2">Paddock Access</p>
            <h1 className="font-heading font-black uppercase italic text-5xl md:text-6xl tracking-tighter mb-8">Admin</h1>

            <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-10">
                {[["templates","Templates"],["tutorials","Tutorials"],["users","Users"],["downloads","Downloads"],["likes","Likes"],["comments","Comments"]].map(([k,l]) => (
                    <div key={k} className="border border-border bg-carbon-gray p-4">
                        <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground font-heading flex items-center gap-1"><BarChart3 className="w-3 h-3"/>{l}</p>
                        <p className="font-heading font-black italic text-3xl mt-1">{stats[k] ?? 0}</p>
                    </div>
                ))}
            </div>

            <Tabs defaultValue="templates">
                <TabsList className="rounded-none border border-border bg-carbon-gray p-1">
                    <TabsTrigger value="templates" data-testid="admin-tab-templates" className="rounded-none font-heading uppercase text-xs tracking-widest data-[state=active]:bg-racing-red data-[state=active]:text-white">Templates</TabsTrigger>
                    <TabsTrigger value="tutorials" data-testid="admin-tab-tutorials" className="rounded-none font-heading uppercase text-xs tracking-widest data-[state=active]:bg-racing-red data-[state=active]:text-white">Tutorials</TabsTrigger>
                    <TabsTrigger value="site" data-testid="admin-tab-site" className="rounded-none font-heading uppercase text-xs tracking-widest data-[state=active]:bg-racing-red data-[state=active]:text-white">Content</TabsTrigger>
                </TabsList>

                <TabsContent value="templates" className="mt-6 space-y-6">
                    <TemplateForm onCreated={load} />
                    <div className="space-y-2">
                        {templates.map((t) => (
                            <div key={t.id} className="flex items-center gap-3 border border-border bg-carbon-gray p-3" data-testid={`admin-template-row-${t.id}`}>
                                <img src={t.thumbnail_url} alt="" className="w-16 h-10 object-cover" />
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium truncate">{t.title}</p>
                                    <p className="text-xs text-muted-foreground">{t.category} · {t.file_type} · {t.downloads}dl · {t.likes}❤</p>
                                </div>
                                <Button variant="outline" size="sm" onClick={() => delTemplate(t.id)} className="rounded-none border-border hover:bg-racing-red hover:text-white" data-testid={`admin-del-template-${t.id}`}><Trash2 className="w-4 h-4" /></Button>
                            </div>
                        ))}
                    </div>
                </TabsContent>

                <TabsContent value="tutorials" className="mt-6 space-y-6">
                    <TutorialForm onCreated={load} />
                    <div className="space-y-2">
                        {tutorials.map((t) => (
                            <div key={t.id} className="flex items-center gap-3 border border-border bg-carbon-gray p-3">
                                <div className="flex-1"><p className="font-medium">{t.title}</p><p className="text-xs text-muted-foreground line-clamp-1">{t.description}</p></div>
                                <Button variant="outline" size="sm" onClick={() => delTutorial(t.id)} className="rounded-none border-border hover:bg-racing-red hover:text-white"><Trash2 className="w-4 h-4" /></Button>
                            </div>
                        ))}
                    </div>
                </TabsContent>

                <TabsContent value="site" className="mt-6"><SiteForm onSaved={reloadSite} /></TabsContent>
            </Tabs>
        </div>
    );
}
