import { createContext, useContext, useEffect, useState } from "react";
import api from "../lib/api";

const defaultSite = {
    brand_name: "TypicalAirplane",
    tagline: "F1 Graphics Hub",
    logo_text: "Ty",
    logo_image_url: "",
    hero_label: "Round 01 · The Hub",
    hero_title_line1: "Pure-Accuracy",
    hero_title_line2: "F1 Style Graphics.",
    hero_title_line3: "Similarity down to the Line",
    hero_subtitle: "PSD & After Effects templates, tutorials and race-day designs — built by a 13 y/o F1 obsessive. Grab them, remix them, credit the pit crew.",
    hero_image_url: "",
    description_heading_line1: "Meet the pit crew",
    description_heading_line2: "of one.",
    description_image_url: "",
    bio: "I'm TypicalAirplane — a 13-year-old F1 designer sharing race-day graphics and templates with the community.",
    journey: "",
    socials: {},
    custom_request_heading: "DM me on Discord for custom F1 designs.",
    custom_request_subtitle: "Race posters, driver renders, YT covers — bring the brief.",
    footer_copyright: "Copyright © TypicalAirplane 2026",
    footer_subtitle: "Designed & maintained by a 13 y/o F1 fan",
};

const SiteContext = createContext({ site: defaultSite, reload: () => {} });

export function SiteProvider({ children }) {
    const [site, setSite] = useState(() => {
        try {
            const cached = localStorage.getItem("f1hub_site_cache");
            return cached ? { ...defaultSite, ...JSON.parse(cached) } : defaultSite;
        } catch {
            return defaultSite;
        }
    });

    const reload = async () => {
        try {
            const { data } = await api.get("/site");
            const merged = { ...defaultSite, ...data };
            setSite(merged);
            localStorage.setItem("f1hub_site_cache", JSON.stringify(merged));
        } catch {}
    };

    useEffect(() => {
        reload();
    }, []);

    return (
        <SiteContext.Provider value={{ site, reload }}>
            {children}
        </SiteContext.Provider>
    );
}

export const useSite = () => useContext(SiteContext);
