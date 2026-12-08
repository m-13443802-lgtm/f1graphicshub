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
