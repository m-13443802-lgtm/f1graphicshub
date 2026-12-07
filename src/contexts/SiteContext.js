import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "../lib/api";

const defaults = {
    logo_text: "TV",
    brand_name: "TypicalAirplane",
    tagline: "F1 Graphics Hub",
    hero_label: "Round 01 · The Hub",
    hero_title_line1: "Race-Grade",
    hero_title_line2: "F1 Graphics.",
    hero_title_line3: "Free To Remix.",
    hero_subtitle: "PSD & After Effects templates, tutorials and race-day designs — built by a 13 y/o F1 obsessive.",
    hero_image_url: "https://unsplash.com",
    bio: "",
    journey: "",
    description_heading_line1: "Meet the pit crew",
    description_heading_line2: "of one.",
    description_image_url: "https://pexels.com",
    custom_request_heading: "DM me on Discord for custom F1 designs.",
    custom_request_subtitle: "Race posters, driver renders, YT covers — bring the brief.",
    footer_copyright: "Copyright © TypicalAirplane 2026",
    footer_subtitle: "Designed & maintained by a 13 y/o F1 fan",
    socials: {},
};

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
    const [site, setSite] = useState(defaults);

    const reload = useCallback(async () => {
        try {
            const { data } = await api.get("/site");
            setSite({ ...defaults, ...data, socials: data.socials || {} });
        } catch { /* keep defaults */ }
    }, []);

    useEffect(() => { reload(); }, [reload]);

    return <SiteContext.Provider value={{ site, reload }}>{children}</SiteContext.Provider>;
}

export const useSite = () => useContext(SiteContext) || { site: defaults, reload: () => {} };
