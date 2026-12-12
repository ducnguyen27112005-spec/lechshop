"use client";

import { useEffect, useRef } from "react";

export type LogoMascotMood = "normal" | "wake" | "smile";

export interface LechLogoMascotProps {
    size?: number;
    introMood?: LogoMascotMood;
    className?: string;
}

/**
 * Miniature 3D Sphere Mascot logo clipped cleanly to its top 2/3,
 * with warm wake-up blink, Duchenne smile, spring squash-and-stretch, and hover reaction.
 */
export default function LechLogoMascot({
    size = 36,
    introMood = "normal",
    className = "",
}: LechLogoMascotProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const hoveredRef = useRef(false);
    const moodRef = useRef<LogoMascotMood>(introMood);
    moodRef.current = introMood;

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
        let nextBlink = introMood === "wake" ? 0.35 : 2.2;
        let lookX = 0;
        let lookY = 0;
        let happyAmt = introMood === "smile" ? 1 : 0;
        let blushAmt = introMood === "smile" ? 0.95 : 0.3;
        let tiltAmt = introMood === "smile" ? 0.07 : 0;
        let lastMood: LogoMascotMood = introMood;

        // Spring squash & stretch for joyful greeting bounce
        const squash = { x: 1, y: 1, vx: 0, vy: 0 };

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

            const mood = moodRef.current;
            if (mood !== lastMood) {
                if (mood === "smile" && !reducedMotion) {
                    // Gentle 4-5% spring bounce when greeting smile starts
                    squash.vx += 1.65;
                    squash.vy -= 1.65;
                } else if (mood === "wake" && !reducedMotion) {
                    nextBlink = 0.32;
                }
                lastMood = mood;
            }

            const wantSmile = mood === "smile" || hoveredRef.current;

            if (!reducedMotion) {
                t += dt;
                nextBlink -= dt;
                if (nextBlink <= 0) {
                    blink = 1;
                    nextBlink = mood === "wake" ? 3.2 : 2.8 + Math.random() * 2.4;
                }
                if (blink > 0) blink = Math.max(0, blink - dt * 7.2);

                const targetLookX = mood === "wake" ? 0 : mood === "smile" ? 0.08 : Math.sin(t * 0.72) * 0.32;
                const targetLookY = mood === "wake" ? -0.05 : mood === "smile" ? 0 : Math.cos(t * 0.52) * 0.16;
                // Smooth weighted ~0.06 per-frame lerp normalized across 60/120/144Hz
                const smoothLerp = 1 - Math.pow(1 - 0.06, dt * 60);
                lookX += (targetLookX - lookX) * smoothLerp;
                lookY += (targetLookY - lookY) * smoothLerp;

                const k = 1 - Math.pow(1 - 0.065, dt * 60);
                happyAmt += ((wantSmile ? 1 : 0) - happyAmt) * k;
                blushAmt += ((wantSmile ? 0.95 : mood === "wake" ? 0.25 : 0.4) - blushAmt) * (1 - Math.pow(1 - 0.05, dt * 60));
                tiltAmt += ((mood === "smile" ? 0.07 : hoveredRef.current ? 0.05 : 0) - tiltAmt) * k;

                // Weighted spring squash & stretch
                const damp = Math.pow(0.84, dt * 60);
                squash.vx = (squash.vx + (1 - squash.x) * 120 * dt) * damp;
                squash.vy = (squash.vy + (1 - squash.y) * 120 * dt) * damp;
                squash.x += squash.vx * dt;
                squash.y += squash.vy * dt;
            } else {
                happyAmt = wantSmile ? 1 : 0;
                blushAmt = wantSmile ? 0.95 : 0.4;
                tiltAmt = 0;
            }

            ctx.clearRect(0, 0, w, h);

            const R = w * 0.42;
            const breath = reducedMotion ? 0 : Math.sin(t * 1.65) * (h * 0.028);
            const hoverLift = hoveredRef.current ? -h * 0.045 : 0;
            const cx = w / 2;
            const cy = h * 0.74 + breath + hoverLift;

            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(tiltAmt);
            ctx.scale(squash.x, squash.y);

            // 1. Tech Ear Pods
            const earOff = R * 0.96;
            [-1, 1].forEach((dir) => {
                ctx.save();
                ctx.translate(dir * earOff, -R * 0.08);
                ctx.fillStyle = "#CBD5E1";
                ctx.beginPath();
                ctx.roundRect(-w * 0.055, -R * 0.36, w * 0.11, R * 0.72, w * 0.05);
                ctx.fill();
                ctx.fillStyle = "#67E8F9";
                ctx.shadowColor = "#67E8F9";
                ctx.shadowBlur = wantSmile ? 9 : 6;
                ctx.beginPath();
                ctx.roundRect(dir > 0 ? 0 : -w * 0.03, -R * 0.22, w * 0.03, R * 0.44, 2);
                ctx.fill();
                ctx.restore();
            });

            // 2. Main 3D Solar Sphere
            const grad = ctx.createRadialGradient(-R * 0.32, -R * 0.38, R * 0.08, 0, 0, R * 1.04);
            grad.addColorStop(0, "#FFF099");
            grad.addColorStop(0.45, "#FFB703");
            grad.addColorStop(0.82, "#FB8500");
            grad.addColorStop(1, "#C2410C");

            const cyanPulse = wantSmile ? 12 + Math.sin(t * 4) * 3 : 10;
            ctx.save();
            ctx.shadowColor = "rgba(103, 232, 249, 0.55)";
            ctx.shadowBlur = cyanPulse;
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(0, 0, R, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            // 3. Rim Light + Specular Highlight
            ctx.save();
            ctx.beginPath();
            ctx.arc(0, 0, R, 0, Math.PI * 2);
            ctx.clip();

            const spec = ctx.createRadialGradient(-R * 0.28, -R * 0.52, 1, -R * 0.24, -R * 0.46, R * 0.62);
            spec.addColorStop(0, "rgba(255,255,255,0.72)");
            spec.addColorStop(1, "rgba(255,255,255,0)");
            ctx.fillStyle = spec;
            ctx.beginPath();
            ctx.ellipse(-R * 0.22, -R * 0.5, R * 0.48, R * 0.26, -0.35, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = "#67E8F9";
            ctx.lineWidth = Math.max(1.5, w * 0.048);
            ctx.globalAlpha = wantSmile ? 0.88 : 0.72;
            ctx.beginPath();
            ctx.arc(0, 0, R - 0.8, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;

            // 4. Face (Eyes, Friendly Brows, Blush, Smile)
            const fx = lookX * R * 0.22;
            const fy = lookY * R * 0.16;
            const eyeSp = R * 0.29;
            const eyeY = fy - R * 0.1;
            const eyeRx = R * 0.16;
            const eyeRy = R * 0.2;

            // Soft warm rosy cheeks fade-in
            [-1, 1].forEach((dir) => {
                ctx.save();
                ctx.globalAlpha = blushAmt;
                ctx.fillStyle = "rgba(255, 86, 86, 0.55)";
                ctx.beginPath();
                ctx.ellipse(fx + dir * R * 0.44, fy + R * 0.14, R * 0.17, R * 0.095, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            });

            // Friendly slightly raised brows
            [-1, 1].forEach((dir) => {
                ctx.save();
                ctx.translate(fx + dir * eyeSp, eyeY - eyeRy - R * 0.08 - happyAmt * R * 0.05);
                ctx.rotate(dir * (happyAmt * 0.11));
                ctx.strokeStyle = "#23140A";
                ctx.lineWidth = Math.max(1.2, R * 0.06);
                ctx.lineCap = "round";
                ctx.beginPath();
                ctx.moveTo(-eyeRx * 0.65, 0);
                ctx.quadraticCurveTo(0, -R * 0.04, eyeRx * 0.65, 0);
                ctx.stroke();
                ctx.restore();
            });

            // Eyes: sparkle open eyes (with 2 catchlights) -> smooth Duchenne happy curve
            [-1, 1].forEach((dir) => {
                const ex = fx + dir * eyeSp;
                ctx.save();
                ctx.translate(ex, eyeY);
                if (happyAmt > 0.52) {
                    ctx.strokeStyle = "#1A110A";
                    ctx.lineWidth = Math.max(1.6, R * 0.088);
                    ctx.lineCap = "round";
                    ctx.beginPath();
                    ctx.arc(0, eyeRy * 0.36, eyeRx * 0.9, Math.PI * 1.15, Math.PI * 1.85);
                    ctx.stroke();
                } else {
                    const effOpen = Math.max(0.08, (1 - blink) * (1 - happyAmt * 0.4));
                    ctx.beginPath();
                    ctx.ellipse(0, 0, eyeRx, eyeRy * effOpen, 0, 0, Math.PI * 2);
                    ctx.clip();
                    ctx.fillStyle = "#FFFFFF";
                    ctx.fillRect(-eyeRx - 1, -eyeRy - 1, eyeRx * 2 + 2, eyeRy * 2 + 2);
                    ctx.fillStyle = "#1A110A";
                    const px = lookX * eyeRx * 0.3;
                    const py = lookY * eyeRy * 0.25;
                    const pr = eyeRx * 0.58;
                    ctx.beginPath();
                    ctx.arc(px, py, pr, 0, Math.PI * 2);
                    ctx.fill();
                    // Dual sparkling catchlights
                    ctx.fillStyle = "#FFFFFF";
                    ctx.beginPath();
                    ctx.arc(px - pr * 0.34, py - pr * 0.36, pr * 0.34, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.globalAlpha = 0.78;
                    ctx.beginPath();
                    ctx.arc(px + pr * 0.32, py + pr * 0.32, pr * 0.16, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.globalAlpha = 1;
                }
                ctx.restore();
            });

            // Gentle Duchenne smile curve
            const smileDepth = R * (0.09 + happyAmt * 0.06);
            ctx.strokeStyle = "#23140A";
            ctx.lineWidth = Math.max(1.5, R * 0.078);
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(fx - R * 0.15, fy + R * 0.17);
            ctx.quadraticCurveTo(fx, fy + R * 0.17 + smileDepth, fx + R * 0.15, fy + R * 0.17);
            ctx.stroke();

            ctx.restore(); // End sphere clip
            ctx.restore(); // End tilt & squash

            // 5. Crisp bottom horizon line glow
            const lineGrad = ctx.createLinearGradient(0, h - 1, w, h - 1);
            lineGrad.addColorStop(0, "rgba(103, 232, 249, 0)");
            lineGrad.addColorStop(0.5, "rgba(103, 232, 249, 0.8)");
            lineGrad.addColorStop(1, "rgba(103, 232, 249, 0)");
            ctx.fillStyle = lineGrad;
            ctx.fillRect(0, h - 1.5, w, 1.5);

            rafId = requestAnimationFrame(draw);
        };

        rafId = requestAnimationFrame(draw);
        return () => cancelAnimationFrame(rafId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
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
