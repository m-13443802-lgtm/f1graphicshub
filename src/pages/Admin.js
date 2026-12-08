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

function TemplateForm({ onSaved, editingTemplate, onCancelEdit }) {
    const EMPTY_TPL = {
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
    const [f, setF] = useState(EMPTY_TPL);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        if (editingTemplate) {
            const hasFiles =
                Array.isArray(editingTemplate.files) &&
                editingTemplate.files.length > 0;
            const ext = (editingTemplate.file_type || "zip").toLowerCase();
            const existingFiles = hasFiles
                ? editingTemplate.files
                : editingTemplate.file_url
                  ? [
                        {
                            name: `${editingTemplate.title}.${ext}`,
                            url: editingTemplate.file_url,
                        },
                    ]
                  : [];
            setF({
                ...EMPTY_TPL,
                ...editingTemplate,
                thumbnail_position: editingTemplate.thumbnail_position || "50% 50%",
                thumbnail_zoom: editingTemplate.thumbnail_zoom || 100,
                preview_video_url: editingTemplate.preview_video_url || "",
                files: existingFiles,
            });
        } else {
            setF(EMPTY_TPL);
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
                setF(EMPTY_TPL);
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
                    {editingTemplate
                        ? `Editing: ${editingTemplate.title}`
                        : "New Template"}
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
                <Select
                    value={f.category}
                    onValueChange={(v) => setF({ ...f, category: v })}
                >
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

                <Select
                    value={f.file_type}
                    onValueChange={(v) => setF({ ...f, file_type: v })}
                >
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
                        value={f.thumbnail_
