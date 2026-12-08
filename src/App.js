import "@/App.css";
import { useEffect, useRef } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { supabase } from "@/lib/supabase";
import { AuthProvider } from "@/contexts/AuthContext";
import { AccessibilityProvider } from "@/contexts/AccessibilityContext";
import { SiteProvider, useSite } from "@/contexts/SiteContext";
import Layout from "@/components/Layout";
import Home from "@/pages/Home";
import Templates from "@/pages/Templates";
import TemplateDetail from "@/pages/TemplateDetail";
import Description from "@/pages/Description";
import Socials from "@/pages/Socials";
import Tutorials from "@/pages/Tutorials";
import TutorialDetail from "@/pages/TutorialDetail";
import Admin from "@/pages/Admin";

function getVisitorId() {
    let id = localStorage.getItem("ta_visitor_id");
    if (!id) {
        id = crypto.randomUUID();
        localStorage.setItem("ta_visitor_id", id);
    }
    return id;
}

function VisitTracker() {
    const { pathname } = useLocation();
    const lastTrackedPath = useRef("");

    useEffect(() => {
        if (lastTrackedPath.current === pathname) return;
        lastTrackedPath.current = pathname;

        supabase.from("page_visits").insert([
            {
                path: pathname,
                visitor_id: getVisitorId(),
            },
        ]);
    }, [pathname]);

    return null;
}

function BackgroundVideo() {
    const { site } = useSite();
    const videoUrl = site?.background_video_url?.trim();

    if (!videoUrl) return null;

    return (
        <div
            className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
            aria-hidden="true"
        >
            <video
                key={videoUrl}
                src={videoUrl}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover opacity-45"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-carbon-black/70 via-carbon-black/65 to-carbon-black/85" />
        </div>
    );
}

function App() {
    return (
        <div className="App relative min-h-screen bg-carbon-black text-white">
            <BrowserRouter>
                <VisitTracker />
                <AccessibilityProvider>
                    <AuthProvider>
                        <SiteProvider>
                            <BackgroundVideo />
                            <div className="relative z-10">
                                <Layout>
                                    <Routes>
                                        <Route path="/" element={<Home />} />
                                        <Route path="/templates" element={<Templates />} />
                                        <Route path="/templates/:id" element={<TemplateDetail />} />
                                        <Route path="/description" element={<Description />} />
                                        <Route path="/socials" element={<Socials />} />
                                        <Route path="/tutorials" element={<Tutorials />} />
                                        <Route path="/tutorials/:id" element={<TutorialDetail />} />
                                        <Route path="/admin" element={<Admin />} />
                                    </Routes>
                                </Layout>
                            </div>
                            <Toaster
                                position="top-right"
                                theme="dark"
                                toastOptions={{
                                    style: {
                                        background: "#141417",
                                        border: "1px solid #272730",
                                        borderRadius: 0,
                                        color: "#fff",
                                    },
                                }}
                            />
                        </SiteProvider>
                    </AuthProvider>
                </AccessibilityProvider>
            </BrowserRouter>
        </div>
    );
}

export default App;
