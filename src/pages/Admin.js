import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import api from "../lib/api";
import { supabase } from "../lib/supabase";
import { useAuth } from "../contexts/AuthContext";
import { useSite } from "../contexts/SiteContext";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import {
  Trash2,
  Upload,
  Save,
  BarChart3,
  Pencil,
  X,
  FileArchive,
  Film,
  ExternalLink,
} from "lucide-react";
import ImagePositionPicker from "../components/ImagePositionPicker";

const CATEGORIES = ["race-poster", "driver-graphic", "thumbnail", "intro", "other"];
const FILE_TYPES = ["PSD", "AEP", "BOTH"];

const EMPTY_TEMPLATE = {
  title: "",
  description: "",
  category: "race-poster",
  file_type: "PSD",
  thumbnail_url: "",
  thumbnail_position: "50% 50%",
  thumbnail_zoom: 100,
  preview_video_url: "",
  file_url: "",
  files: [],
};

const EMPTY_TUTORIAL = {
  title: "",
  description: "",
  body: "",
  media_url: "",
  video_url: "",
};

const EMPTY_SITE = {
  logo_text: "",
  logo_image_url: "",
  brand_name: "",
  tagline: "",
  background_video_url: "",
  hero_label: "",
  hero_title_line1: "",
  hero_title_line2: "",
  hero_title_line3: "",
  hero_subtitle: "",
  hero_image_url: "",
  hero_image_position: "50% 80%",
  hero_image_zoom: 100,
  bio: "",
  journey: "",
  age: "13",
  age_note: "Class of 2026. Still allowed to stay up for qualifying.",
  focus_items: [
    "Race posters & driver graphics",
    "YouTube thumbnail packs",
    "After Effects intro stings",
    "Custom Discord commissions",
  ],
  description_heading_line1: "",
  description_heading_line2: "",
  description_image_url: "",
  description_image_position: "50% 50%",
  description_image_zoom: 100,
  custom_request_heading: "",
  custom_request_subtitle: "",
  footer_copyright: "",
  footer_subtitle: "",
  socials: {
    discord: "",
    twitter: "",
    instagram: "",
    youtube: "",
    tiktok: "",
  },
};

function TemplateForm({ onSaved, editingTemplate, onCancelEdit }) {
  const [f, setF] = useState(EMPTY_TEMPLATE);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (editingTemplate) {
      const hasFiles =
        Array.isArray(editingTemplate.files) && editingTemplate.files.length > 0;
      const ext = (editingTemplate.file_type || "zip").toLowerCase();
      const existingFiles = hasFiles
        ? editingTemplate.files
        : editingTemplate.file_url
          ? [{ name: `${editingTemplate.title}.${ext}`, url: editingTemplate.file_url }]
          : [];
      setF({
        ...EMPTY_TEMPLATE,
        ...editingTemplate,
        thumbnail_position: editingTemplate.thumbnail_position || "50% 50%",
        thumbnail_zoom: editingTemplate.thumbnail_zoom || 100,
        preview_video_url: editingTemplate.preview_video_url || "",
        files: existingFiles,
      });
    } else {
      setF(EMPTY_TEMPLATE);
    }
  }, [editingTemplate]);

  const submit = async () => {
    if (!f.title || !f.thumbnail_url) {
      toast.error("Title & thumbnail required");
      return;
    }
    const primaryUrl = f.files[0]?.url || f.file_url || "";
    const payload = {
      title: f.title,
      description: f.description,
      category: f.category,
      file_type: f.file_type,
      thumbnail_url: f.thumbnail_url,
      thumbnail_position: f.thumbnail_position,
      thumbnail_zoom: f.thumbnail_zoom,
      preview_video_url: f.preview_video_url || "",
      file_url: primaryUrl,
      files: f.files,
    };
    try {
      if (editingTemplate?.id) {
        const { error } = await supabase
          .from("templates")
          .update(payload)
          .eq("id", editingTemplate.id);
        if (error) throw error;
        toast.success("Template updated!");
        onCancelEdit();
      } else {
        await api.post("/templates", payload);
        toast.success("Template added");
        setF(EMPTY_TEMPLATE);
      }
      onSaved();
    } catch {
      toast.error("Save failed");
    }
  };

  const uploadSingle = async (e, field, label) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const { data } = await api.post("/upload", fd);
      setF((prev) => ({ ...prev, [field]: data.url }));
      toast.success(`${label} uploaded`);
    } catch {
      toast.error("Upload failed");
    }
    setUploading(false);
    e.target.value = "";
  };

  const uploadMultipleFiles = async (e) => {
    const selected = Array.from(e.target.files || []);
    if (!selected.length) return;
    setUploading(true);
    try {
      const uploaded = [];
      for (const file of selected) {
        const fd = new FormData();
        fd.append("file", file);
        const { data } = await api.post("/upload", fd);
        uploaded.push({ name: file.name, url: data.url });
      }
      setF((prev) => {
        const nextFiles = [...prev.files, ...uploaded];
        return {
          ...prev,
          files: nextFiles,
          file_url: nextFiles[0]?.url || prev.file_url,
        };
      });
      toast.success(`Uploaded ${uploaded.length} file(s)`);
    } catch {
      toast.error("File upload failed");
    }
    setUploading(false);
    e.target.value = "";
  };

  const removeFile = (index) => {
    setF((prev) => {
      const nextFiles = prev.files.filter((_, i) => i !== index);
      return {
        ...prev,
        files: nextFiles,
        file_url: nextFiles[0]?.url || "",
      };
    });
  };

  return (
    <div className="space-y-4 border border-border p-6 bg-carbon-gray">
      <div className="flex items-center justify-between">
        <h3 className="font-heading uppercase text-2xl tracking-tight">
          {editingTemplate ? `Editing: ${editingTemplate.title}` : "New Template"}
        </h3>
        {editingTemplate && (
          <Button
            variant="outline"
            size="sm"
            onClick={onCancelEdit}
            className="rounded-none border-border text-xs font-heading uppercase"
          >
            <X className="w-3.5 h-3.5 mr-1" /> Cancel Edit
          </Button>
        )}
      </div>

      <Input
        placeholder="Title"
        value={f.title}
        onChange={(e) => setF({ ...f, title: e.target.value })}
        data-testid="admin-template-title"
        className="rounded-none border-border bg-background"
      />

      <Textarea
        placeholder="Description"
        value={f.description}
        onChange={(e) => setF({ ...f, description: e.target.value })}
        data-testid="admin-template-desc"
        className="rounded-none border-border bg-background"
      />

      <div className="grid grid-cols-2 gap-3">
        <Select value={f.category} onValueChange={(v) => setF({ ...f, category: v })}>
          <SelectTrigger
            className="rounded-none border-border bg-background"
            data-testid="admin-template-category"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={f.file_type} onValueChange={(v) => setF({ ...f, file_type: v })}>
          <SelectTrigger
            className="rounded-none border-border bg-background"
            data-testid="admin-template-filetype"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FILE_TYPES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
          Thumbnail Image (Full-Height With Blurred Sides)
        </label>
        <div className="flex gap-2 mt-1">
          <Input
            placeholder="https://..."
            value={f.thumbnail_url}
            onChange={(e) => setF({ ...f, thumbnail_url: e.target.value })}
            data-testid="admin-thumb-url"
            className="rounded-none border-border bg-background"
          />
          <label className="cursor-pointer border border-border px-3 py-2 hover:bg-carbon-hover flex items-center gap-1.5 text-xs font-heading uppercase">
            <Upload className="w-4 h-4" /> Upload
            <input
              type="file"
              accept="image/*"
              onChange={(e) => uploadSingle(e, "thumbnail_url", "Thumbnail")}
              className="hidden"
              data-testid="admin-thumb-upload"
            />
          </label>
        </div>
        <ImagePositionPicker
          imageUrl={f.thumbnail_url}
          position={f.thumbnail_position}
          zoom={f.thumbnail_zoom}
          aspect="aspect-[16/10]"
          blurSides={true}
          onChange={({ position, zoom }) =>
            setF((prev) => ({
              ...prev,
              thumbnail_position: position,
              thumbnail_zoom: zoom,
            }))
          }
        />
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
            <Film className="w-3.5 h-3.5 text-racing-red" /> Preview Video (Optional MP4 / WebM / MOV)
          </label>
          {f.preview_video_url && (
            <button
              type="button"
              onClick={() => setF((prev) => ({ ...prev, preview_video_url: "" }))}
              className="text-[11px] font-heading uppercase text-muted-foreground hover:text-racing-red"
            >
              Remove Video
            </button>
          )}
        </div>
        <div className="flex gap-2 mt-1">
          <Input
            placeholder="https://... (or click Upload to attach preview video)"
            value={f.preview_video_url}
            onChange={(e) => setF({ ...f, preview_video_url: e.target.value })}
            className="rounded-none border-border bg-background"
          />
          <label className="cursor-pointer border border-border px-3 py-2 hover:bg-carbon-hover flex items-center gap-1.5 text-xs font-heading uppercase shrink-0">
            <Upload className="w-4 h-4" /> Upload
            <input
              type="file"
              accept="video/mp4,video/webm,video/quicktime,video/*"
              onChange={(e) => uploadSingle(e, "preview_video_url", "Preview video")}
              className="hidden"
            />
          </label>
        </div>
        {f.preview_video_url && (
          <div className="mt-2 border border-border bg-black">
            <video
              src={f.preview_video_url}
              muted
              loop
              playsInline
              autoPlay
              className="w-full max-h-64 object-contain"
            />
          </div>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
            Template Files ({f.files.length} attached)
          </label>
          <label className="cursor-pointer border border-racing-red bg-racing-red/10 text-racing-red hover:bg-racing-red hover:text-white transition-colors px-3 py-1.5 flex items-center gap-1.5 text-xs font-heading uppercase tracking-widest">
            <Upload className="w-3.5 h-3.5" /> Add File(s)
            <input
              type="file"
              multiple
              onChange={uploadMultipleFiles}
              className="hidden"
              data-testid="admin-file-upload"
            />
          </label>
        </div>

        {f.files.length > 0 ? (
          <div className="space-y-1.5 border border-border bg-background p-3">
            {f.files.map((fileItem, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 text-xs py-1.5 px-2 bg-carbon-gray border border-border"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <FileArchive className="w-4 h-4 text-racing-red shrink-0" />
                  <span className="font-mono truncate">{fileItem.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(idx)}
                  className="text-muted-foreground hover:text-racing-red p-1"
                  title="Remove file"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-muted-foreground border border-dashed border-border p-3">
            No files attached yet. Click "Add File(s)" to select one or multiple .PSD, .AEP, .ZIP, or .RAR files at once.
          </p>
        )}
      </div>

      <Button
        onClick={submit}
        disabled={uploading}
        data-testid="admin-template-save"
        className="rounded-none bg-racing-red hover:bg-racing-red-hover text-white font-heading uppercase tracking-widest text-xs"
      >
        <Save className="w-4 h-4 mr-2" />
        {uploading ? "Uploading..." : editingTemplate ? "Update Template" : "Save Template"}
      </Button>
    </div>
  );
}

function TutorialForm({ onCreated }) {
  const [f, setF] = useState(EMPTY_TUTORIAL);

  const submit = async () => {
    if (!f.title) {
      toast.error("Title required");
      return;
    }
    try {
      await api.post("/tutorials", f);
      toast.success("Tutorial added");
      setF(EMPTY_TUTORIAL);
      onCreated();
    } catch {
      toast.error("Create failed");
    }
  };

  return (
    <div className="space-y-4 border border-border p-6 bg-carbon-gray">
      <h3 className="font-heading uppercase text-2xl tracking-tight">New Tutorial</h3>
      <Input
        placeholder="Title"
        value={f.title}
        onChange={(e) => setF({ ...f, title: e.target.value })}
        data-testid="admin-tut-title"
        className="rounded-none border-border bg-background"
      />
      <Input
        placeholder="Short description"
        value={f.description}
        onChange={(e) => setF({ ...f, description: e.target.value })}
        data-testid="admin-tut-desc"
        className="rounded-none border-border bg-background"
      />
      <Textarea
        placeholder="Body (markdown-ish)"
        value={f.body}
        onChange={(e) => setF({ ...f, body: e.target.value })}
        data-testid="admin-tut-body"
        className="rounded-none border-border bg-background min-h-[160px]"
      />
      <Input
        placeholder="Media URL (image)"
        value={f.media_url}
        onChange={(e) => setF({ ...f, media_url: e.target.value })}
        className="rounded-none border-border bg-background"
      />
      <Input
        placeholder="Video embed URL (optional)"
        value={f.video_url}
        onChange={(e) => setF({ ...f, video_url: e.target.value })}
        className="rounded-none border-border bg-background"
      />
      <Button
        onClick={submit}
        data-testid="admin-tut-save"
        className="rounded-none bg-racing-red hover:bg-racing-red-hover text-white font-heading uppercase tracking-widest text-xs"
      >
        <Save className="w-4 h-4 mr-2" /> Save Tutorial
      </Button>
    </div>
  );
}

function SiteForm({ onSaved }) {
  const [f, setF] = useState(EMPTY_SITE);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api.get("/site").then(({ data }) =>
      setF({
        ...EMPTY_SITE,
        ...data,
        background_video_url: data?.background_video_url || "",
        focus_items: Array.isArray(data?.focus_items)
          ? data.focus_items
          : EMPTY_SITE.focus_items,
        socials: { ...EMPTY_SITE.socials, ...(data?.socials || {}) },
      })
    );
  }, []);

  const set = (k, v) => setF((prev) => ({ ...prev, [k]: v }));
  const setSocial = (k, v) =>
    setF((prev) => ({ ...prev, socials: { ...prev.socials, [k]: v } }));

  const upload = async (e, field, label = "Media") => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const { data } = await api.post("/upload", fd);
      set(field, data.url);
      toast.success(`${label} uploaded`);
    } catch {
      toast.error("Upload failed");
    }
    setUploading(false);
    e.target.value = "";
  };

  const save = async () => {
    const cleanedFocus = (
      Array.isArray(f.focus_items)
        ? f.focus_items
        : String(f.focus_items || "").split("\n")
    )
      .map((item) => item.trim())
      .filter(Boolean);

    const payload = {
      ...f,
      background_video_url: (f.background_video_url || "").trim(),
      focus_items: cleanedFocus,
    };

    try {
      await api.put("/site", payload);
      localStorage.setItem("f1hub_site_cache", JSON.stringify(payload));
      toast.success("Site content saved");
      onSaved();
    } catch {
      toast.error("Save failed");
    }
  };

  return (
    <div className="space-y-6 border border-border p-6 bg-carbon-gray">
      <h3 className="font-heading uppercase text-2xl tracking-tight">Branding & Hero</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
            Brand Name
          </label>
          <Input
            value={f.brand_name}
            onChange={(e) => set("brand_name", e.target.value)}
            className="mt-1 rounded-none border-border bg-background"
          />
        </div>
        <div>
          <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
            Tagline
          </label>
          <Input
            value={f.tagline}
            onChange={(e) => set("tagline", e.target.value)}
            className="mt-1 rounded-none border-border bg-background"
          />
        </div>
        <div>
          <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
            Logo Text (Fallback)
          </label>
          <Input
            value={f.logo_text}
            onChange={(e) => set("logo_text", e.target.value)}
            className="mt-1 rounded-none border-border bg-background"
          />
        </div>
        <div>
          <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
            Logo Image URL
          </label>
          <div className="flex gap-2 mt-1">
            <Input
              value={f.logo_image_url}
              onChange={(e) => set("logo_image_url", e.target.value)}
              className="rounded-none border-border bg-background"
            />
            <label className="cursor-pointer border border-border px-3 py-2 hover:bg-carbon-hover">
              <Upload className="w-4 h-4" />
              <input
                type="file"
                accept="image/*"
                onChange={(e) => upload(e, "logo_image_url", "Logo")}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
            <Film className="w-3.5 h-3.5 text-racing-red" /> Site Background Video (MP4 / WebM / MOV)
          </label>
          {f.background_video_url && (
            <button
              type="button"
              onClick={() => set("background_video_url", "")}
              className="text-[11px] font-heading uppercase text-muted-foreground hover:text-racing-red"
            >
              Remove Video
            </button>
          )}
        </div>
        <div className="flex gap-2 mt-1">
          <Input
            placeholder="https://... (or upload a looping MP4/WebM background video)"
            value={f.background_video_url || ""}
            onChange={(e) => set("background_video_url", e.target.value)}
            data-testid="admin-bg-video-url"
            className="rounded-none border-border bg-background"
          />
          <label className="cursor-pointer border border-border px-3 py-2 hover:bg-carbon-hover flex items-center gap-1.5 text-xs font-heading uppercase shrink-0">
            <Upload className="w-4 h-4" /> Upload
            <input
              type="file"
              accept="video/mp4,video/webm,video/quicktime,video/*"
              onChange={(e) => upload(e, "background_video_url", "Background video")}
              className="hidden"
              data-testid="admin-bg-video-upload"
            />
          </label>
        </div>
        {f.background_video_url && (
          <div className="mt-2 border border-border bg-black">
            <video
              src={f.background_video_url}
              muted
              loop
              playsInline
              autoPlay
              className="w-full max-h-56 object-cover"
            />
          </div>
        )}
      </div>

      <div>
        <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
          Hero Background Image (Drag & Zoom to Frame Car)
        </label>
        <div className="flex gap-2 mt-1">
          <Input
            value={f.hero_image_url}
            onChange={(e) => set("hero_image_url", e.target.value)}
            className="rounded-none border-border bg-background"
          />
          <label className="cursor-pointer border border-border px-3 py-2 hover:bg-carbon-hover">
            <Upload className="w-4 h-4" />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => upload(e, "hero_image_url", "Hero image")}
              className="hidden"
            />
          </label>
        </div>
        <ImagePositionPicker
          imageUrl={f.hero_image_url}
          position={f.hero_image_position}
          zoom={f.hero_image_zoom}
          aspect="aspect-[16/7]"
          onChange={({ position, zoom }) =>
            setF((prev) => ({
              ...prev,
              hero_image_position: position,
              hero_image_zoom: zoom,
            }))
          }
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
            Hero Label
          </label>
          <Input
            value={f.hero_label}
            onChange={(e) => set("hero_label", e.target.value)}
            className="mt-1 rounded-none border-border bg-background"
          />
        </div>
        <div>
          <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
            Hero Title Line 1
          </label>
          <Input
            value={f.hero_title_line1}
            onChange={(e) => set("hero_title_line1", e.target.value)}
            className="mt-1 rounded-none border-border bg-background"
          />
        </div>
        <div>
          <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
            Hero Title Line 2 (Red)
          </label>
          <Input
            value={f.hero_title_line2}
            onChange={(e) => set("hero_title_line2", e.target.value)}
            className="mt-1 rounded-none border-border bg-background"
          />
        </div>
        <div>
          <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
            Hero Title Line 3
          </label>
          <Input
            value={f.hero_title_line3}
            onChange={(e) => set("hero_title_line3", e.target.value)}
            className="mt-1 rounded-none border-border bg-background"
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
          Hero Subtitle
        </label>
        <Textarea
          value={f.hero_subtitle}
          onChange={(e) => set("hero_subtitle", e.target.value)}
          className="mt-1 rounded-none border-border bg-background"
        />
      </div>

      <h3 className="font-heading uppercase text-2xl tracking-tight pt-4 border-t border-border">
        About / Description Page
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
            Description Heading Line 1
          </label>
          <Input
            value={f.description_heading_line1}
            onChange={(e) => set("description_heading_line1", e.target.value)}
            className="mt-1 rounded-none border-border bg-background"
          />
        </div>
        <div>
          <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
            Description Heading Line 2
          </label>
          <Input
            value={f.description_heading_line2}
            onChange={(e) => set("description_heading_line2", e.target.value)}
            className="mt-1 rounded-none border-border bg-background"
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
          Description Banner Image (Drag & Zoom to Frame)
        </label>
        <div className="flex gap-2 mt-1">
          <Input
            value={f.description_image_url}
            onChange={(e) => set("description_image_url", e.target.value)}
            className="rounded-none border-border bg-background"
          />
          <label className="cursor-pointer border border-border px-3 py-2 hover:bg-carbon-hover">
            <Upload className="w-4 h-4" />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => upload(e, "description_image_url", "Description banner")}
              className="hidden"
            />
          </label>
        </div>
        <ImagePositionPicker
          imageUrl={f.description_image_url}
          position={f.description_image_position}
          zoom={f.description_image_zoom}
          aspect="aspect-[16/7]"
          onChange={({ position, zoom }) =>
            setF((prev) => ({
              ...prev,
              description_image_position: position,
              description_image_zoom: zoom,
            }))
          }
        />
      </div>

      <div>
        <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
          Short Bio
        </label>
        <Textarea
          value={f.bio}
          onChange={(e) => set("bio", e.target.value)}
          className="mt-1 rounded-none border-border bg-background"
        />
      </div>

      <div>
        <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
          Full Journey
        </label>
        <Textarea
          value={f.journey}
          onChange={(e) => set("journey", e.target.value)}
          className="mt-1 rounded-none border-border bg-background min-h-[140px]"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
            Age
          </label>
          <Input
            value={f.age || ""}
            onChange={(e) => set("age", e.target.value)}
            className="mt-1 rounded-none border-border bg-background"
          />
        </div>
        <div>
          <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
            Age Note
          </label>
          <Input
            value={f.age_note || ""}
            onChange={(e) => set("age_note", e.target.value)}
            className="mt-1 rounded-none border-border bg-background"
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
          Focus Items (One Per Line)
        </label>
        <Textarea
          value={
            Array.isArray(f.focus_items)
              ? f.focus_items.join("\n")
              : f.focus_items || ""
          }
          onChange={(e) =>
            set(
              "focus_items",
              e.target.value.split("\n").map((line) => line.trimStart())
            )
          }
          className="mt-1 rounded-none border-border bg-background min-h-[110px]"
        />
      </div>

      <h3 className="font-heading uppercase text-2xl tracking-tight pt-4 border-t border-border">
        Socials & Footer
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {["discord", "twitter", "instagram", "youtube", "tiktok"].map((s) => (
          <div key={s}>
            <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
              {s}
            </label>
            <Input
              value={f.socials?.[s] || ""}
              onChange={(e) => setSocial(s, e.target.value)}
              className="mt-1 rounded-none border-border bg-background"
            />
          </div>
        ))}
        <div>
          <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
            Custom Request Heading
          </label>
          <Input
            value={f.custom_request_heading}
            onChange={(e) => set("custom_request_heading", e.target.value)}
            className="mt-1 rounded-none border-border bg-background"
          />
        </div>
        <div>
          <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
            Custom Request Subtitle
          </label>
          <Input
            value={f.custom_request_subtitle}
            onChange={(e) => set("custom_request_subtitle", e.target.value)}
            className="mt-1 rounded-none border-border bg-background"
          />
        </div>
        <div>
          <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
            Footer Copyright
          </label>
          <Input
            value={f.footer_copyright}
            onChange={(e) => set("footer_copyright", e.target.value)}
            className="mt-1 rounded-none border-border bg-background"
          />
        </div>
        <div>
          <label className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
            Footer Subtitle
          </label>
          <Input
            value={f.footer_subtitle}
            onChange={(e) => set("footer_subtitle", e.target.value)}
            className="mt-1 rounded-none border-border bg-background"
          />
        </div>
      </div>

      <Button
        onClick={save}
        disabled={uploading}
        className="rounded-none bg-racing-red hover:bg-racing-red-hover text-white font-heading uppercase tracking-widest text-xs"
      >
        <Save className="w-4 h-4 mr-2" /> Save All Content
      </Button>
    </div>
  );
}

export default function Admin() {
  const { user } = useAuth();
  const { reload } = useSite();
  const [templates, setTemplates] = useState([]);
  const [tutorials, setTutorials] = useState([]);
  const [requests, setRequests] = useState([]);
  const [visits, setVisits] = useState([]);
  const [editingTemplate, setEditingTemplate] = useState(null);

  const loadAll = () => {
    api.get("/templates").then(({ data }) => setTemplates(data)).catch(() => {});
    api.get("/tutorials").then(({ data }) => setTutorials(data)).catch(() => {});
    supabase
      .from("commission_requests")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => setRequests(data || []));
    supabase
      .from("page_visits")
      .select("path, visitor_id, created_at")
      .order("created_at", { ascending: false })
      .limit(1000)
      .then(({ data }) => setVisits(data || []));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const analytics = useMemo(() => {
    const totalViews = visits.length;
    const uniqueVisitors = new Set(visits.map((v) => v.visitor_id).filter(Boolean)).size;
    const counts = {};
    visits.forEach((v) => {
      counts[v.path] = (counts[v.path] || 0) + 1;
    });
    const topPages = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return { totalViews, uniqueVisitors, topPages };
  }, [visits]);

  if (!user?.is_admin) {
    return (
      <div className="p-12 font-heading uppercase text-xl text-muted-foreground">
        Admin access required.
      </div>
    );
  }

  const delTemplate = async (id) => {
    try {
      await api.delete(`/templates/${id}`);
      toast.success("Deleted");
      loadAll();
    } catch {
      toast.error("Delete failed");
    }
  };

  const delTutorial = async (id) => {
    try {
      await api.delete(`/tutorials/${id}`);
      toast.success("Deleted");
      loadAll();
    } catch {
      toast.error("Delete failed");
    }
  };

  const updateRequestStatus = async (id, status) => {
    const { error } = await supabase
      .from("commission_requests")
      .update({ status })
      .eq("id", id);
    if (!error) {
      toast.success(`Marked as ${status}`);
      loadAll();
    }
  };

  const delRequest = async (id) => {
    const { error } = await supabase
      .from("commission_requests")
      .delete()
      .eq("id", id);
    if (!error) {
      toast.success("Request deleted");
      loadAll();
    }
  };

  return (
    <div className="px-6 md:px-12 py-12 max-w-5xl" data-testid="admin-page">
      <div className="flex items-center gap-3 mb-8">
        <BarChart3 className="w-6 h-6 text-racing-red" />
        <h1 className="font-heading font-black uppercase text-3xl md:text-4xl">
          Admin Pit Wall
        </h1>
      </div>

      <Tabs defaultValue="content" className="space-y-6">
        <TabsList className="rounded-none bg-carbon-gray border border-border flex-wrap h-auto">
          <TabsTrigger
            value="content"
            className="rounded-none font-heading uppercase text-xs tracking-widest"
          >
            Site Content & Crop
          </TabsTrigger>
          <TabsTrigger
            value="templates"
            className="rounded-none font-heading uppercase text-xs tracking-widest"
          >
            Templates ({templates.length})
          </TabsTrigger>
          <TabsTrigger
            value="tutorials"
            className="rounded-none font-heading uppercase text-xs tracking-widest"
          >
            Tutorials ({tutorials.length})
          </TabsTrigger>
          <TabsTrigger
            value="requests"
            className="rounded-none font-heading uppercase text-xs tracking-widest"
          >
            Requests ({requests.length})
          </TabsTrigger>
          <TabsTrigger
            value="analytics"
            className="rounded-none font-heading uppercase text-xs tracking-widest"
          >
            Analytics ({analytics.totalViews})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="content">
          <SiteForm onSaved={reload} />
        </TabsContent>

        <TabsContent value="templates" className="space-y-8">
          <TemplateForm
            onSaved={loadAll}
            editingTemplate={editingTemplate}
            onCancelEdit={() => setEditingTemplate(null)}
          />
          <div className="space-y-3">
            <h3 className="font-heading uppercase text-xl">
              Existing Templates (Click Pencil to Edit, Crop & Add Files)
            </h3>
            {templates.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between gap-4 border border-border p-4 bg-carbon-gray"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src={t.thumbnail_url}
                    alt=""
                    style={{ objectPosition: t.thumbnail_position || "50% 50%" }}
                    className="w-16 h-10 object-cover border border-border shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-heading font-bold uppercase text-sm truncate">
                      {t.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t.category} · {t.file_type} ·{" "}
                      {Array.isArray(t.files) && t.files.length > 0
                        ? `${t.files.length} file(s)`
                        : "1 file"}
                      {t.preview_video_url ? " · Video" : ""}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingTemplate(t);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="rounded-none border-border hover:border-racing-red hover:text-racing-red"
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => delTemplate(t.id)}
                    className="rounded-none border-border hover:bg-racing-red hover:text-white"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="tutorials" className="space-y-8">
          <TutorialForm onCreated={loadAll} />
          <div className="space-y-3">
            <h3 className="font-heading uppercase text-xl">Existing Tutorials</h3>
            {tutorials.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between gap-4 border border-border p-4 bg-carbon-gray"
              >
                <p className="font-heading font-bold uppercase text-sm truncate">
                  {t.title}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => delTutorial(t.id)}
                  className="rounded-none border-border hover:bg-racing-red hover:text-white"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="requests" className="space-y-4">
          <h3 className="font-heading uppercase text-2xl tracking-tight">
            Incoming Commission Briefs
          </h3>
          {requests.length === 0 ? (
            <p className="text-sm text-muted-foreground border border-border bg-carbon-gray p-6">
              No custom commission requests yet.
            </p>
          ) : (
            requests.map((r) => (
              <div
                key={r.id}
                className="border border-border bg-carbon-gray p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-heading font-bold uppercase text-lg">
                        {r.name}
                      </span>
                      <span className="px-2 py-0.5 text-[10px] font-mono bg-background border border-border">
                        Discord: {r.discord}
                      </span>
                      {r.email && (
                        <span className="px-2 py-0.5 text-[10px] font-mono bg-background border border-border">
                          {r.email}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-heading uppercase tracking-widest text-racing-red mt-1">
                      {r.project_type}
                      {r.budget ? ` · Budget: ${r.budget}` : ""}
                      {r.deadline ? ` · Due: ${r.deadline}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={r.status || "pending"}
                      onChange={(e) => updateRequestStatus(r.id, e.target.value)}
                      className="bg-background border border-border px-2.5 py-1.5 text-xs font-heading uppercase tracking-widest"
                    >
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => delRequest(r.id)}
                      className="rounded-none border-border hover:bg-racing-red hover:text-white"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-foreground/90 whitespace-pre-line bg-background border border-border p-3">
                  {r.details}
                </p>
                {r.reference_url && (
                  <a
                    href={r.reference_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-racing-red hover:underline font-mono"
                  >
                    View Reference Link <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            ))
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border border-border bg-carbon-gray p-5">
              <p className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
                Total Page Views
              </p>
              <p className="text-3xl font-bold mt-1">{analytics.totalViews}</p>
            </div>
            <div className="border border-border bg-carbon-gray p-5">
              <p className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
                Unique Visitors
              </p>
              <p className="text-3xl font-bold mt-1">{analytics.uniqueVisitors}</p>
            </div>
          </div>

          <div className="border border-border bg-carbon-gray p-5 space-y-2">
            <h3 className="font-heading uppercase text-lg mb-2">Most Visited Pages</h3>
            {analytics.topPages.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No page visits recorded yet.
              </p>
            ) : (
              analytics.topPages.map(([page, count]) => (
                <div
                  key={page}
                  className="flex justify-between text-sm border-b border-border/40 pb-1.5"
                >
                  <span className="font-mono">{page}</span>
                  <span>{count} views</span>
                </div>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}