import { supabase } from "./supabase";

const api = {
  async get(url, config = {}) {
    if (url === "/templates") {
      let query = supabase.from("templates").select("*").order("created_at", { ascending: false });
      const { category, file_type } = config.params || {};
      if (category && category !== "all") query = query.eq("category", category);
      if (file_type && file_type !== "all") query = query.eq("file_type", file_type);
      const { data, error } = await query;
      if (error) throw error;
      return { data: data || [] };
    }

    if (url.match(/^\/templates\/[^/]+$/)) {
      const id = url.split("/")[2];
      const { data, error } = await supabase.from("templates").select("*").eq("id", id).single();
      if (error) throw error;
      return { data };
    }

    if (url.match(/^\/templates\/[^/]+\/comments$/)) {
      const id = url.split("/")[2];
      const { data, error } = await supabase
        .from("comments")
        .select("*")
        .eq("template_id", id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return { data: data || [] };
    }

    if (url.match(/^\/templates\/[^/]+\/liked$/)) {
      const id = url.split("/")[2];
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { data: { liked: false } };
      const { data } = await supabase
        .from("template_likes")
        .select("*")
        .eq("template_id", id)
        .eq("user_id", user.id)
        .maybeSingle();
      return { data: { liked: !!data } };
    }

    if (url === "/tutorials") {
      const { data, error } = await supabase.from("tutorials").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return { data: data || [] };
    }

    if (url.match(/^\/tutorials\/[^/]+$/)) {
      const id = url.split("/")[2];
      const { data, error } = await supabase.from("tutorials").select("*").eq("id", id).single();
      if (error) throw error;
      return { data };
    }

    if (url === "/site") {
      const { data, error } = await supabase.from("site_config").select("data").eq("id", 1).single();
      if (error) throw error;
      return { data: data?.data || {} };
    }

    if (url === "/admin/stats") {
      const [t, tut, u, c] = await Promise.all([
        supabase.from("templates").select("downloads, likes"),
        supabase.from("tutorials").select("id", { count: "exact", head: true }),
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("comments").select("id", { count: "exact", head: true }),
      ]);
      const templatesData = t.data || [];
      return {
        data: {
          templates: templatesData.length,
          tutorials: tut.count || 0,
          users: u.count || 0,
          comments: c.count || 0,
          downloads: templatesData.reduce((a, b) => a + (b.downloads || 0), 0),
          likes: templatesData.reduce((a, b) => a + (b.likes || 0), 0),
        },
      };
    }

    return { data: null };
  },

  async post(url, payload) {
    if (url === "/templates") {
      const { data, error } = await supabase.from("templates").insert([payload]).select().single();
      if (error) throw error;
      return { data };
    }

    if (url.match(/^\/templates\/[^/]+\/like$/)) {
      const id = url.split("/")[2];
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { data: existing } = await supabase
        .from("template_likes")
        .select("*")
        .eq("template_id", id)
        .eq("user_id", user.id)
        .maybeSingle();

      const { data: tpl } = await supabase.from("templates").select("likes").eq("id", id).single();
      const currentLikes = tpl?.likes || 0;

      if (existing) {
        await supabase.from("template_likes").delete().eq("template_id", id).eq("user_id", user.id);
        await supabase.from("templates").update({ likes: Math.max(0, currentLikes - 1) }).eq("id", id);
        return { data: { liked: false } };
      } else {
        await supabase.from("template_likes").insert([{ template_id: id, user_id: user.id }]);
        await supabase.from("templates").update({ likes: currentLikes + 1 }).eq("id", id);
        return { data: { liked: true } };
      }
    }

    if (url.match(/^\/templates\/[^/]+\/download$/)) {
      const id = url.split("/")[2];
      const { data: tpl } = await supabase.from("templates").select("*").eq("id", id).single();
      if (tpl) {
        await supabase.from("templates").update({ downloads: (tpl.downloads || 0) + 1 }).eq("id", id);
      }
      return {
        data: {
          file_url: tpl?.file_url || "",
          credit_notice: "Downloaded! Remember to tag @TypicalAirplane when you post.",
        },
      };
    }

    if (url.match(/^\/templates\/[^/]+\/comments$/)) {
      const id = url.split("/")[2];
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();

      const { data, error } = await supabase
        .from("comments")
        .insert([{
          template_id: id,
          user_id: user.id,
          user_name: profile?.name || user.email?.split("@")[0] || "F1 Fan",
          user_picture: profile?.picture || null,
          text: payload.text,
        }])
        .select()
        .single();
      if (error) throw error;
      return { data };
    }

    if (url === "/tutorials") {
      const { data, error } = await supabase.from("tutorials").insert([payload]).select().single();
      if (error) throw error;
      return { data };
    }

    if (url === "/upload") {
      const file = payload.get("file");
      const ext = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error } = await supabase.storage.from("uploads").upload(fileName, file);
      if (error) throw error;
      const { data } = supabase.storage.from("uploads").getPublicUrl(fileName);
      return { data: { url: data.publicUrl, isPublicUrl: true } };
    }

    return { data: null };
  },

  async put(url, payload) {
    if (url === "/site") {
      const { error } = await supabase.from("site_config").upsert({ id: 1, data: payload });
      if (error) throw error;
      return { data: payload };
    }
    return { data: null };
  },

  async patch(url, payload) {
    return this.put(url, payload);
  },

  async delete(url) {
    if (url.match(/^\/templates\/[^/]+$/)) {
      const id = url.split("/")[2];
      const { error } = await supabase.from("templates").delete().eq("id", id);
      if (error) throw error;
      return { data: { ok: true } };
    }
    if (url.match(/^\/tutorials\/[^/]+$/)) {
      const id = url.split("/")[2];
      const { error } = await supabase.from("tutorials").delete().eq("id", id);
      if (error) throw error;
      return { data: { ok: true } };
    }
    return { data: null };
  },
};

export default api;
