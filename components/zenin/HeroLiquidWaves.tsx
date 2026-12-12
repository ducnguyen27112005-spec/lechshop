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
            { amp: 28, freq: 0.0029, speed: 0.34, base: 0.34, fill0: "#0D1724", fill1: "#040609", glow: true, glowAlpha: 0.55 },
            { amp: 22, freq: 0.0038, speed: -0.26, base: 0.50, fill0: "#0A131E", fill1: "#040609", glow: true, glowAlpha: 0.85 },
            { amp: 18, freq: 0.0046, speed: 0.22, base: 0.67, fill0: "#080F18", fill1: "#040609", glow: true, glowAlpha: 0.42 },
            { amp: 12, freq: 0.0056, speed: -0.18, base: 0.82, fill0: "#060A11", fill1: "#040609", glow: false, glowAlpha: 0.18 },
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
                const phase = t * layer.speed + idx * 1.8;
                const yBase = h * layer.base;
                const step = Math.max(10, Math.round(w / 56));

                const points: Array<[number, number]> = [];
                for (let x = 0; x <= w + step; x += step) {
                    const y =
                        yBase +
                        Math.sin(x * layer.freq + phase) * layer.amp +
                        Math.cos(x * layer.freq * 0.55 - phase * 0.7) * (layer.amp * 0.48);
                    points.push([x, y]);
                }

                // 1. Fill dark satin dune body down to bottom
                ctx.beginPath();
                points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
                ctx.lineTo(w + step, h);
                ctx.lineTo(0, h);
                ctx.closePath();

                const grad = ctx.createLinearGradient(0, yBase - layer.amp, 0, h);
                grad.addColorStop(0, layer.fill0);
                grad.addColorStop(0.55, "#070C14");
                grad.addColorStop(1, layer.fill1);
                ctx.fillStyle = grad;
                ctx.fill();

                // 2. Luminous cyan-teal light streak along the wave crest
                ctx.save();
                ctx.beginPath();
                points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));

                const strokeGrad = ctx.createLinearGradient(0, 0, w, 0);
                strokeGrad.addColorStop(0, "rgba(103, 232, 249, 0.04)");
                strokeGrad.addColorStop(0.28, `rgba(103, 232, 249, ${layer.glowAlpha})`);
                strokeGrad.addColorStop(0.5, `rgba(94, 234, 212, ${Math.min(1, layer.glowAlpha + 0.15)})`);
                strokeGrad.addColorStop(0.75, `rgba(56, 189, 248, ${layer.glowAlpha * 0.85})`);
                strokeGrad.addColorStop(1, "rgba(103, 232, 249, 0.04)");

                ctx.strokeStyle = strokeGrad;
                ctx.lineWidth = layer.glow ? 2.0 : 1.1;
                if (layer.glow) {
                    ctx.shadowColor = "rgba(34, 211, 238, 0.75)";
                    ctx.shadowBlur = 16;
                }
                ctx.stroke();
                ctx.restore();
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
