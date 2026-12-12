"use client";

import { useEffect, useRef } from "react";

export interface LechLogoMascotProps {
    size?: number;
    className?: string;
}

/**
 * Miniature 3D Sphere Mascot logo clipped cleanly to its top 2/3,
 * peeking up from a soft cyan horizon line with live blinking & hover reaction.
 */
export default function LechLogoMascot({ size = 36, className = "" }: LechLogoMascotProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const hoveredRef = useRef(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = size;
        const h = Math.round(size * 0.78);
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        let t = 0;
        let blink = 0;
        let nextBlink = 2.2;
        let lookX = 0;
        let lookY = 0;
        let rafId = 0;
        let last = performance.now();

        const draw = (now: number) => {
            if (document.hidden) {
                last = now;
                rafId = requestAnimationFrame(draw);
                return;
            }

            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;

            if (!reducedMotion) {
                t += dt;
                nextBlink -= dt;
                if (nextBlink <= 0) {
                    blink = 1;
                    nextBlink = 2.6 + Math.random() * 2.5;
                }
                if (blink > 0) blink = Math.max(0, blink - dt * 9);
                lookX += (Math.sin(t * 0.9) * 0.35 - lookX) * (1 - Math.exp(-5 * dt));
                lookY += (Math.cos(t * 0.65) * 0.18 - lookY) * (1 - Math.exp(-5 * dt));
            }

            ctx.clearRect(0, 0, w, h);

            const R = w * 0.42;
            const breath = reducedMotion ? 0 : Math.sin(t * 2.4) * (h * 0.035);
            const hoverLift = hoveredRef.current ? -h * 0.05 : 0;
            const cx = w / 2;
            // Position center near 72% height so bottom ~1/3 is cleanly clipped
            const cy = h * 0.74 + breath + hoverLift;

            // 1. Tech Ear Pods
            const earOff = R * 0.96;
            [-1, 1].forEach((dir) => {
                ctx.save();
                ctx.translate(cx + dir * earOff, cy - R * 0.08);
                ctx.fillStyle = "#CBD5E1";
                ctx.beginPath();
                ctx.roundRect(-w * 0.055, -R * 0.36, w * 0.11, R * 0.72, w * 0.05);
                ctx.fill();
                ctx.fillStyle = "#67E8F9";
                ctx.shadowColor = "#67E8F9";
                ctx.shadowBlur = 6;
                ctx.beginPath();
                ctx.roundRect(dir > 0 ? 0 : -w * 0.03, -R * 0.22, w * 0.03, R * 0.44, 2);
                ctx.fill();
                ctx.restore();
            });

            // 2. Main 3D Solar Sphere
            const grad = ctx.createRadialGradient(
                cx - R * 0.32,
                cy - R * 0.38,
                R * 0.08,
                cx,
                cy,
                R * 1.04
            );
            grad.addColorStop(0, "#FFF099");
            grad.addColorStop(0.45, "#FFB703");
            grad.addColorStop(0.82, "#FB8500");
            grad.addColorStop(1, "#C2410C");

            ctx.save();
            ctx.shadowColor = "rgba(103, 232, 249, 0.45)";
            ctx.shadowBlur = 10;
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(cx, cy, R, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            // 3. Rim Light + Specular Highlight
            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, R, 0, Math.PI * 2);
            ctx.clip();

            const spec = ctx.createRadialGradient(cx - R * 0.28, cy - R * 0.52, 1, cx - R * 0.24, cy - R * 0.46, R * 0.62);
            spec.addColorStop(0, "rgba(255,255,255,0.68)");
            spec.addColorStop(1, "rgba(255,255,255,0)");
            ctx.fillStyle = spec;
            ctx.beginPath();
            ctx.ellipse(cx - R * 0.22, cy - R * 0.5, R * 0.48, R * 0.26, -0.35, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = "#67E8F9";
            ctx.lineWidth = Math.max(1.4, w * 0.045);
            ctx.globalAlpha = 0.72;
            ctx.beginPath();
            ctx.arc(cx, cy, R - 0.8, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;

            // 4. Eyes & Smile
            const fx = cx + lookX * R * 0.22;
            const fy = cy + lookY * R * 0.16;
            const eyeSp = R * 0.29;
            const eyeY = fy - R * 0.1;
            const eyeRx = R * 0.16;
            const eyeRy = R * 0.2;

            [-1, 1].forEach((dir) => {
                const ex = fx + dir * eyeSp;
                ctx.save();
                ctx.translate(ex, eyeY);
                if (hoveredRef.current) {
                    ctx.strokeStyle = "#1A110A";
                    ctx.lineWidth = Math.max(1.5, R * 0.085);
                    ctx.lineCap = "round";
                    ctx.beginPath();
                    ctx.arc(0, eyeRy * 0.35, eyeRx * 0.88, Math.PI * 1.15, Math.PI * 1.85);
                    ctx.stroke();
                } else {
                    ctx.beginPath();
                    ctx.ellipse(0, 0, eyeRx, eyeRy * Math.max(0.08, 1 - blink), 0, 0, Math.PI * 2);
                    ctx.clip();
                    ctx.fillStyle = "#FFFFFF";
                    ctx.fillRect(-eyeRx - 1, -eyeRy - 1, eyeRx * 2 + 2, eyeRy * 2 + 2);
                    ctx.fillStyle = "#1A110A";
                    const px = lookX * eyeRx * 0.3;
                    const py = lookY * eyeRy * 0.25;
                    ctx.beginPath();
                    ctx.arc(px, py, eyeRx * 0.58, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = "#FFFFFF";
                    ctx.beginPath();
                    ctx.arc(px - eyeRx * 0.2, py - eyeRx * 0.22, eyeRx * 0.22, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.restore();
            });

            // Blush cheeks
            [-1, 1].forEach((dir) => {
                ctx.fillStyle = "rgba(255, 82, 82, 0.45)";
                ctx.beginPath();
                ctx.ellipse(fx + dir * R * 0.44, fy + R * 0.14, R * 0.16, R * 0.09, 0, 0, Math.PI * 2);
                ctx.fill();
            });

            // Smile
            ctx.strokeStyle = "#23140A";
            ctx.lineWidth = Math.max(1.4, R * 0.075);
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(fx - R * 0.14, fy + R * 0.18);
            ctx.quadraticCurveTo(fx, fy + R * 0.28, fx + R * 0.14, fy + R * 0.18);
            ctx.stroke();

            ctx.restore();

            // 5. Crisp bottom horizon line glow
            const lineGrad = ctx.createLinearGradient(0, h - 1, w, h - 1);
            lineGrad.addColorStop(0, "rgba(103, 232, 249, 0)");
            lineGrad.addColorStop(0.5, "rgba(103, 232, 249, 0.75)");
            lineGrad.addColorStop(1, "rgba(103, 232, 249, 0)");
            ctx.fillStyle = lineGrad;
            ctx.fillRect(0, h - 1.5, w, 1.5);

            rafId = requestAnimationFrame(draw);
        };

        rafId = requestAnimationFrame(draw);
        return () => cancelAnimationFrame(rafId);
    }, [size]);

    return (
        <div
            style={{ width: size, height: Math.round(size * 0.78) }}
            className={`relative overflow-hidden shrink-0 ${className}`}
            onMouseEnter={() => {
                hoveredRef.current = true;
            }}
            onMouseLeave={() => {
                hoveredRef.current = false;
            }}
        >
            <canvas ref={canvasRef} className="block w-full h-full" />
        </div>
    );
}
