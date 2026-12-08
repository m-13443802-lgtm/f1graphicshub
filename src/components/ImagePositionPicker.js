import { useState, useRef, useEffect } from "react";
import { Move, ZoomIn, RotateCcw } from "lucide-react";

export default function ImagePositionPicker({
    imageUrl,
    position = "50% 50%",
    zoom = 100,
    onChange,
    aspect = "aspect-[16/7]",
    blurSides = false,
}) {
    const [dragging, setDragging] = useState(false);
    const boxRef = useRef(null);
    const dragStartRef = useRef({ clientX: 0, clientY: 0, startX: 50, startY: 50 });

    const [xStr, yStr] = (position || "50% 50%").split(" ");
    const x = parseFloat(xStr) || 50;
    const y = parseFloat(yStr) || 50;
    const scale = (Number(zoom) || 100) / 100;

    useEffect(() => {
        if (!dragging) return;

        const handleMouseMove = (e) => {
            if (!boxRef.current) return;
            const rect = boxRef.current.getBoundingClientRect();
            const deltaX = ((e.clientX - dragStartRef.current.clientX) / rect.width) * 100;
            const deltaY = ((e.clientY - dragStartRef.current.clientY) / rect.height) * 100;
            const nextX = Math.max(0, Math.min(100, Math.round(dragStartRef.current.startX + deltaX)));
            const nextY = Math.max(0, Math.min(100, Math.round(dragStartRef.current.startY + deltaY)));
            onChange({ position: `${nextX}% ${nextY}%`, zoom });
        };

        const handleMouseUp = () => setDragging(false);

        window.addEventListener("mousemove", handleMouseMove);
        window.addEventListener("mouseup", handleMouseUp);
        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleMouseUp);
        };
    }, [dragging, zoom, onChange]);

    const startDrag = (e) => {
        e.preventDefault();
        dragStartRef.current = { clientX: e.clientX, clientY: e.clientY, startX: x, startY: y };
        setDragging(true);
    };

    if (!imageUrl) return null;

    return (
        <div className="mt-2 p-3 border border-border bg-carbon-black space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-heading uppercase tracking-widest text-muted-foreground">
                <span className="flex items-center gap-1.5">
                    <Move className="w-3.5 h-3.5 text-racing-red" />
                    {blurSides ? "Full-Height Blurred Sides Preview (Drag/Zoom Optional)" : "Drag anywhere to move focal point"}
                </span>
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
                onMouseDown={startDrag}
                className={`relative w-full ${aspect} overflow-hidden border border-border cursor-grab active:cursor-grabbing select-none bg-carbon-black`}
            >
                {blurSides && (
                    <img
                        src={imageUrl}
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="absolute inset-0 w-full h-full object-cover scale-125 blur-xl brightness-50 saturate-150 pointer-events-none"
                    />
                )}
                <div
                    style={{
                        transform: `scale(${scale})`,
                        transformOrigin: `${x}% ${y}%`,
                    }}
                    className="relative w-full h-full flex items-center justify-center pointer-events-none"
                >
                    <img
                        src={imageUrl}
                        alt="Preview"
                        draggable={false}
                        style={{ objectPosition: `${x}% ${y}%` }}
                        className={`w-full h-full ${blurSides ? "object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.85)]" : "object-cover"} pointer-events-none`}
                    />
                </div>
                {!blurSides && (
                    <div
                        style={{ left: `${x}%`, top: `${y}%` }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 border-racing-red bg-black/50 pointer-events-none"
                    />
                )}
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
