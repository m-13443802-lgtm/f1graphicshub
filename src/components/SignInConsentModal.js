import { Link } from "react-router-dom";
import { ShieldAlert, Check, X } from "lucide-react";
import { useSite } from "../contexts/SiteContext";

export default function SignInConsentModal({ open, onAccept, onReject }) {
    const { site } = useSite();
    const brand = site?.brand_name || "TypicalAirplane";

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="signin-privacy-title"
        >
            <div className="w-full max-w-lg border border-border bg-carbon-black shadow-2xl overflow-hidden">
                {/* Header */}
                <div className="px-6 py-5 border-b border-border bg-carbon-gray flex items-center gap-2.5">
                    <ShieldAlert className="w-5 h-5 text-racing-red shrink-0" />
                    <h2
                        id="signin-privacy-title"
                        className="font-heading font-black uppercase text-xl tracking-tight text-white"
                    >
                        Privacy Policy & Terms
                    </h2>
                </div>

                {/* Body */}
                <div className="p-6 space-y-4 text-sm text-foreground/90 leading-relaxed max-h-[60vh] overflow-y-auto">
                    <p>
                        Before signing in to <strong className="text-white">{brand}</strong> with Google, please read and accept our privacy conditions:
                    </p>
                    <ul className="list-disc pl-5 space-y-2 text-muted-foreground text-xs">
                        <li>
                            <strong className="text-foreground">Google Account Info:</strong> Signing in shares your Google name, email address, and profile picture with {brand} to create and manage your session.
                        </li>
                        <li>
                            <strong className="text-foreground">Data Storage:</strong> Your account info is stored securely via Supabase and is never sold or shared with third parties.
                        </li>
                        <li>
                            <strong className="text-foreground">Account Removal:</strong> You can sign out anytime or contact us via Discord/Socials to request deletion of your account data.
                        </li>
                    </ul>
                    <p className="text-xs text-muted-foreground pt-1">
                        View the full details on our{" "}
                        <Link
                            to="/privacy"
                            onClick={onReject}
                            className="text-racing-red underline underline-offset-4 hover:text-white"
                        >
                            Privacy Policy page
                        </Link>
                        .
                    </p>
                </div>

                {/* Bottom Split Action Bar */}
                <div className="grid grid-cols-2 border-t border-border">
                    <button
                        type="button"
                        onClick={onReject}
                        className="py-4 px-4 bg-carbon-gray hover:bg-carbon-hover text-muted-foreground hover:text-white font-heading font-bold uppercase text-xs tracking-widest flex items-center justify-center gap-2 border-r border-border transition-colors"
                    >
                        <X className="w-4 h-4" />
                        <span>Reject</span>
                    </button>
                    <button
                        type="button"
                        onClick={onAccept}
                        className="py-4 px-4 bg-racing-red hover:bg-racing-red-hover text-white font-heading font-bold uppercase text-xs tracking-widest flex items-center justify-center gap-2 transition-colors"
                    >
                        <Check className="w-4 h-4" />
                        <span>Accept the Condition</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
