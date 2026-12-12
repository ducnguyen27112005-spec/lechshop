"use client";

import { useEffect, useRef, useState } from "react";
import { ZProduct } from "./data";

interface MascotProductOrbitProps {
    products: ZProduct[];
    onSelect: (product: ZProduct) => void;
}

export default function MascotProductOrbit({ products, onSelect }: MascotProductOrbitProps) {
    const items = products.slice(0, 8);
    const [angle, setAngle] = useState(0);
    const [paused, setPaused] = useState(false);
    const [hoveredId, setHoveredId] = useState<string | null>(null);
    const pausedRef = useRef(false);
    pausedRef.current = paused;

    useEffect(() => {
        if (items.length === 0) return;
        let raf = 0;
        let last = performance.now();
        const tick = (now: number) => {
            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;
            if (!pausedRef.current) {
                setAngle((a) => (a + dt * 0.55) % (Math.PI * 2));
            }
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [items.length]);

    if (items.length === 0) return null;

    return (
        <div
            className="pointer-events-none absolute -top-2 sm:-top-3 left-1/2 -translate-x-1/2 w-[310px] sm:w-[430px] h-[110px] sm:h-[126px] z-30"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => {
                setPaused(false);
                setHoveredId(null);
            }}
        >
            {/* Subtle glowing orbital ring track */}
            <svg
                className="absolute inset-0 w-full h-full pointer-events-none opacity-65"
                viewBox="0 0 430 126"
                fill="none"
            >
                <ellipse
                    cx="215"
                    cy="63"
                    rx="178"
                    ry="34"
                    stroke="url(#orbitTrack)"
                    strokeWidth="1.25"
                    strokeDasharray="4 5"
                />
                <defs>
                    <linearGradient id="orbitTrack" x1="37" y1="63" x2="393" y2="63" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#67E8F9" stopOpacity="0.15" />
                        <stop offset="50%" stopColor="#67E8F9" stopOpacity="0.7" />
                        <stop offset="100%" stopColor="#67E8F9" stopOpacity="0.15" />
                    </linearGradient>
                </defs>
            </svg>

            {/* Orbiting product badges */}
            {items.map((p, idx) => {
                const theta = angle + (idx * Math.PI * 2) / items.length;
                const cosT = Math.cos(theta);
                const sinT = Math.sin(theta);

                // 3D depth projection: sinT = -1 (back) to +1 (front)
                const depth = (sinT + 1) / 2; // 0..1
                const xPct = 50 + cosT * 41.5;
                const yPct = 50 + sinT * 27;
                const scale = 0.72 + depth * 0.36;
                const opacity = 0.48 + depth * 0.52;
                const isHovered = hoveredId === p.id;
                const zIndex = isHovered ? 50 : Math.round(10 + depth * 20);

                return (
                    <button
                        key={p.id}
                        type="button"
                        onClick={() => onSelect(p)}
                        onMouseEnter={() => setHoveredId(p.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        title={`${p.name} · ${p.priceText}`}
                        style={{
                            left: `${xPct}%`,
                            top: `${yPct}%`,
                            transform: `translate(-50%, -50%) scale(${isHovered ? 1.18 : scale})`,
                            opacity: isHovered ? 1 : opacity,
                            zIndex,
                        }}
                        className="pointer-events-auto absolute group flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-[#0B111D]/90 border border-cyan-300/40 hover:border-cyan-300 shadow-[0_8px_22px_rgba(0,0,0,0.7),0_0_14px_rgba(103,232,249,0.22)] backdrop-blur-md transition-[border-color,box-shadow] duration-200 cursor-pointer"
                    >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={p.image}
                            alt={p.name}
                            className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl object-cover"
                        />

                        {isHovered && (
                            <div className="absolute -top-11 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-full bg-[#05070A]/95 border border-cyan-300/50 text-[10px] font-semibold text-white shadow-xl pointer-events-none">
                                {p.name} · <span className="font-mono text-cyan-300">{p.priceText}</span>
                            </div>
                        )}
                    </button>
                );
            })}
        </div>
    );
}
