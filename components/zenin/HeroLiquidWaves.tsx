"use client";

import { useEffect, useRef } from "react";

/**
 * Multi-layer 60fps Canvas 2D Dark Liquid Terrain Waves at the base of the Hero.
 * Pauses automatically when tab is hidden and respects prefers-reduced-motion.
 */
export default function HeroLiquidWaves({ className = "" }: { className?: string }) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
        let w = 1440;
        let h = 200;

        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = rect.width || window.innerWidth;
            h = rect.height || 180;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();
        window.addEventListener("resize", resize);

        let t = 0;
        let rafId = 0;
        let last = performance.now();

        const layers = [
            { amp: 18, freq: 0.0032, speed: 0.42, base: 0.48, fill0: "#0D1522", fill1: "#05070A", stroke: "rgba(103, 232, 249, 0.34)" },
            { amp: 14, freq: 0.0044, speed: -0.32, base: 0.62, fill0: "#0B111C", fill1: "#05070A", stroke: "rgba(226, 232, 240, 0.16)" },
            { amp: 10, freq: 0.0055, speed: 0.25, base: 0.76, fill0: "#070B12", fill1: "#05070A", stroke: "rgba(103, 232, 249, 0.14)" },
        ];

        const draw = (now: number) => {
            if (document.hidden) {
                last = now;
                rafId = requestAnimationFrame(draw);
                return;
            }
            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;
            if (!reducedMotion) t += dt;

            ctx.clearRect(0, 0, w, h);

            layers.forEach((layer, idx) => {
                const phase = t * layer.speed + idx * 1.9;
                const yBase = h * layer.base;
                const step = Math.max(12, Math.round(w / 48));

                ctx.beginPath();
                for (let x = 0; x <= w + step; x += step) {
                    const y =
                        yBase +
                        Math.sin(x * layer.freq + phase) * layer.amp +
                        Math.cos(x * layer.freq * 0.6 - phase * 0.7) * (layer.amp * 0.45);
                    if (x === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }

                // Glowing silver-cyan top ridge
                ctx.strokeStyle = layer.stroke;
                ctx.lineWidth = idx === 0 ? 1.6 : 1.1;
                ctx.stroke();

                // Fill body down to bottom
                ctx.lineTo(w + step, h);
                ctx.lineTo(0, h);
                ctx.closePath();

                const grad = ctx.createLinearGradient(0, yBase - layer.amp, 0, h);
                grad.addColorStop(0, layer.fill0);
                grad.addColorStop(1, layer.fill1);
                ctx.fillStyle = grad;
                ctx.fill();
            });

            if (!reducedMotion) {
                rafId = requestAnimationFrame(draw);
            }
        };

        rafId = requestAnimationFrame(draw);
        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener("resize", resize);
        };
    }, []);

    return <canvas ref={canvasRef} className={`block w-full h-full pointer-events-none ${className}`} />;
}
