import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { supabase } from "../lib/supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const syncProfile = useCallback(async (authUser) => {
        if (!authUser) {
            setUser(null);
            setLoading(false);
            return;
        }
        const { data: existing } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", authUser.id)
            .maybeSingle();

        if (existing) {
            setUser(existing);
        } else {
            const newProfile = {
                id: authUser.id,
                email: authUser.email,
                name: authUser.user_metadata?.full_name || authUser.email?.split("@")[0] || "F1 Fan",
                picture: authUser.user_metadata?.avatar_url || null,
                is_admin: false,
            };
            await supabase.from("profiles").insert([newProfile]);
            setUser(newProfile);
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            syncProfile(session?.user || null);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            syncProfile(session?.user || null);
        });

        return () => subscription.unsubscribe();
    }, [syncProfile]);

    const login = async () => {
        await supabase.auth.signInWithOAuth({
            provider: "google",
            options: { redirectTo: window.location.origin },
        });
    };

    const logout = async () => {
        await supabase.auth.signOut();
        setUser(null);
        window.location.href = "/";
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, signInWithGoogle: login, logout, setUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
