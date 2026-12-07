import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { useA11y } from "../contexts/AccessibilityContext";
import { Sun, Moon, Type, Contrast, GaugeCircle } from "lucide-react";

export default function AccessibilityPanel({ open, onClose }) {
    const { fontSize, setFontSize, highContrast, setHighContrast, reduceMotion, setReduceMotion, theme, setTheme } = useA11y();

    return (
        <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
            <DialogContent className="max-w-md rounded-none border-border bg-carbon-gray" data-testid="a11y-panel">
                <DialogHeader>
                    <DialogTitle className="font-heading uppercase tracking-tight italic text-2xl">Accessibility</DialogTitle>
                </DialogHeader>
                <div className="space-y-6 pt-2">
                    <section>
                        <label className="flex items-center gap-2 text-xs uppercase font-heading tracking-[0.2em] text-muted-foreground mb-3">
                            <Type className="w-4 h-4" /> Font Size
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                            {["small", "medium", "large"].map((s) => (
                                <Button
                                    key={s}
                                    variant={fontSize === s ? "default" : "outline"}
                                    onClick={() => setFontSize(s)}
                                    data-testid={`a11y-font-${s}`}
                                    className={`rounded-none border-border font-heading uppercase text-xs tracking-widest ${fontSize === s ? "bg-racing-red hover:bg-racing-red-hover text-white border-racing-red" : ""}`}
                                >
                                    {s}
                                </Button>
                            ))}
                        </div>
                    </section>

                    <section className="flex items-center justify-between border border-border p-3">
                        <div className="flex items-center gap-2">
                            <Contrast className="w-4 h-4 text-muted-foreground" />
                            <span className="font-heading text-sm uppercase tracking-wider">High Contrast</span>
                        </div>
                        <Button
                            variant={highContrast ? "default" : "outline"}
                            onClick={() => setHighContrast(!highContrast)}
                            data-testid="a11y-contrast-toggle"
                            className={`rounded-none font-heading uppercase text-xs tracking-widest ${highContrast ? "bg-tv-green text-black hover:bg-tv-green/90" : "border-border"}`}
                        >
                            {highContrast ? "On" : "Off"}
                        </Button>
                    </section>

                    <section className="flex items-center justify-between border border-border p-3">
                        <div className="flex items-center gap-2">
                            <GaugeCircle className="w-4 h-4 text-muted-foreground" />
                            <span className="font-heading text-sm uppercase tracking-wider">Reduce Motion</span>
                        </div>
                        <Button
                            variant={reduceMotion ? "default" : "outline"}
                            onClick={() => setReduceMotion(!reduceMotion)}
                            data-testid="a11y-motion-toggle"
                            className={`rounded-none font-heading uppercase text-xs tracking-widest ${reduceMotion ? "bg-tv-green text-black hover:bg-tv-green/90" : "border-border"}`}
                        >
                            {reduceMotion ? "On" : "Off"}
                        </Button>
                    </section>

                    <section className="flex items-center justify-between border border-border p-3">
                        <div className="flex items-center gap-2">
                            {theme === "dark" ? <Moon className="w-4 h-4 text-muted-foreground" /> : <Sun className="w-4 h-4 text-muted-foreground" />}
                            <span className="font-heading text-sm uppercase tracking-wider">Theme</span>
                        </div>
                        <Button
                            variant="outline"
                            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                            data-testid="a11y-theme-toggle"
                            className="rounded-none border-border font-heading uppercase text-xs tracking-widest"
                        >
                            {theme === "dark" ? "Dark" : "Light"}
                        </Button>
                    </section>
                </div>
            </DialogContent>
        </Dialog>
    );
}
