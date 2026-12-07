import { useState, useRef } from "react";
import { Move, ZoomIn, RotateCcw } from "lucide-react";

export default function ImagePositionPicker({ imageUrl, position = "50% 50%", zoom = 100, onChange, aspect = "aspect-[16/7]" }) {
    const [dragging, setDragging] = useState(false);
    const boxRef = useRef(null);

    const [xStr, yStr] = (position || "50% 50%").split(" ");
    const x = parseFloat(xStr) || 50;
    const y = parseFloat(yStr) || 50;
    const scale = (Number(zoom) || 100) / 100;

    const updateFromPointer = (clientX, clientY) => {
        if (!boxRef.current) return;
        const rect = boxRef.current.getBoundingClientRect();
        const nextX = Math.max(0, Math.min(100, Math.round(((clientX - rect.left) / rect.width) * 100)));
        const nextY = Math.max(0, Math.min(100, Math.round(((clientY - rect.top) / rect.height) * 100)));
        onChange({ position: `${nextX}% ${nextY}%`, zoom });
    };

    if (!imageUrl) return null;

    return (
        <div className="mt-2 p-3 border border-border bg-carbon-black space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-heading uppercase tracking-widest text-muted-foreground">
                <span className="flex items-center gap-1.5"><Move className="w-3.5 h-3.5 text-racing-red" /> Drag image to frame focal point</span>
                <button
                    type="button"
                    onClick={() => onChange({ position: "50% 50%", zoom: 100 })}
                    className="flex items-center gap-1 hover:text-racing-red transition-colors"
                >
                    <RotateCcw className="w-3 h-3" /> Reset
                </button>
            </div>

            <div
                ref={boxRef}
                onMouseDown={(e) => { setDragging(true); updateFromPointer(e.clientX, e.clientY); }}
                onMouseMove={(e) => { if (dragging) updateFromPointer(e.clientX, e.clientY); }}
                onMouseUp={() => setDragging(false)}
                onMouseLeave={() => setDragging(false)}
                className={`relative w-full ${aspect} overflow-hidden border border-border cursor-grab active:cursor-grabbing select-none bg-carbon-gray`}
            >
                <img
                    src={imageUrl}
                    alt="Preview"
                    draggable={false}
                    style={{
                        objectPosition: `${x}% ${y}%`,
                        transform: `scale(${scale})`,
                        transformOrigin: `${x}% ${y}%`,
                    }}
                    className="w-full h-full object-cover pointer-events-none"
                />
                <div
                    style={{ left: `${x}%`, top: `${y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 border-racing-red bg-black/50 pointer-events-none"
                />
            </div>

            <div className="flex items-center gap-3">
                <ZoomIn className="w-4 h-4 text-muted-foreground shrink-0" />
                <input
                    type="range"
                    min="100"
                    max="200"
                    value={zoom || 100}
                    onChange={(e) => onChange({ position: `${x}% ${y}%`, zoom: Number(e.target.value) })}
                    className="w-full accent-racing-red cursor-pointer"
                />
                <span className="text-xs font-mono w-12 text-right">{zoom || 100}%</span>
            </div>
        </div>
    );
}
