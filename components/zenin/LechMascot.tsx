"use client";

import { useEffect, useRef } from "react";

export type MascotTheme = "solar" | "obsidian" | "pearl";
export type MascotExpression =
    | "auto"
    | "happy"
    | "love"
    | "excited"
    | "surprised"
    | "curious"
    | "wink"
    | "cool"
    | "thinking"
    | "sleepy"
    | "shy"
    | "pouty";

export interface MascotConfig {
    expression: MascotExpression;
    theme: MascotTheme;
    showOrbit: boolean;
    tiltDeg: number;
    orbitSpeed: number;
    showHalo?: boolean;
}

export const defaultMascotConfig: MascotConfig = {
    expression: "auto",
    theme: "solar",
    showOrbit: true,
    tiltDeg: -18,
    orbitSpeed: 1.0,
};

export const MASCOT_EXPRESSIONS: { id: MascotExpression; icon: string; label: string }[] = [
    { id: "auto", icon: "✨", label: "Tự động (AI)" },
    { id: "happy", icon: "😊", label: "Vui vẻ" },
    { id: "love", icon: "😍", label: "Mắt trái tim" },
    { id: "excited", icon: "🤩", label: "Lấp lánh" },
    { id: "surprised", icon: "😮", label: "Ngạc nhiên" },
    { id: "curious", icon: "🤨", label: "Tò mò" },
    { id: "wink", icon: "😉", label: "Nháy mắt" },
    { id: "cool", icon: "🕶️", label: "Ngầu visor" },
    { id: "thinking", icon: "🤔", label: "Suy nghĩ" },
    { id: "sleepy", icon: "😴", label: "Buồn ngủ" },
    { id: "shy", icon: "😳", label: "Ngại ngùng" },
    { id: "pouty", icon: "😤", label: "Giận dỗi" },
];

export const MASCOT_THEMES: {
    id: MascotTheme;
    name: string;
    desc: string;
    previewBg: string;
}[] = [
    {
        id: "solar",
        name: "Solar Cyber",
        desc: "Vàng-cam 3D + Viền Cyan",
        previewBg: "radial-gradient(circle at 35% 30%, #FFE066, #FF8800 75%, #C2410C)",
    },
    {
        id: "obsidian",
        name: "Obsidian Cyan",
        desc: "Đen OLED + Mắt LED #67E8F9",
        previewBg: "radial-gradient(circle at 35% 30%, #334155, #090D16 70%, #020408)",
    },
    {
        id: "pearl",
        name: "Pearl Hologram",
        desc: "Trắng ngọc trai ánh xanh-tím",
        previewBg: "radial-gradient(circle at 35% 30%, #FFFFFF, #E0F2FE 65%, #A5B4FC)",
    },
];

export interface OrbitProductDef {
    id: "chatgpt" | "spotify" | "claude" | "youtube" | "capcut" | "netflix";
    name: string;
    shortLabel: string;
    badge?: string;
    compact?: boolean;
    match: RegExp;
    border: string;
    glow: string;
}

export const ORBIT_PRODUCTS: OrbitProductDef[] = [
    { id: "netflix", name: "Netflix 4K", shortLabel: "Netflix", badge: "4.9★", match: /netflix/i, border: "rgba(255,255,255,0.14)", glow: "rgba(229, 9, 20, 0.45)" },
    { id: "youtube", name: "YouTube Premium", shortLabel: "YouTube", badge: "Sẵn hàng", match: /youtube/i, border: "rgba(255,255,255,0.14)", glow: "rgba(239, 68, 68, 0.45)" },
    { id: "chatgpt", name: "ChatGPT Plus", shortLabel: "ChatGPT", match: /chatgpt/i, border: "rgba(103,232,249,0.28)", glow: "rgba(16, 185, 129, 0.45)" },
    { id: "capcut", name: "CapCut Pro", shortLabel: "CapCut", badge: "1 Đổi 1", match: /capcut/i, border: "rgba(255,255,255,0.14)", glow: "rgba(103, 232, 249, 0.35)" },
    { id: "claude", name: "Claude AI Pro", shortLabel: "Claude", compact: true, match: /claude/i, border: "rgba(255,255,255,0.14)", glow: "rgba(249, 115, 22, 0.4)" },
    { id: "spotify", name: "Spotify Premium", shortLabel: "Spotify", compact: true, match: /spotify/i, border: "rgba(255,255,255,0.14)", glow: "rgba(34, 197, 94, 0.45)" },
];

const PASTEL_CYCLE_STOPS: [string, string, string, string][] = [
    ["#FFF5CC", "#FFD166", "#F4A261", "#D97706"], // Vàng bơ
    ["#FFE4EC", "#FF9EBB", "#F472B6", "#DB2777"], // Hồng đào pastel
    ["#E0FCFF", "#7EE8FA", "#38BDF8", "#0284C7"], // Xanh bạc hà
    ["#F3E8FF", "#C4B5FD", "#A78BFA", "#7C3AED"], // Tím lavender
];

function hexToRgb(hex: string): [number, number, number] {
    const h = hex.replace("#", "");
    return [
        parseInt(h.slice(0, 2), 16),
        parseInt(h.slice(2, 4), 16),
        parseInt(h.slice(4, 6), 16),
    ];
}

function lerpHex(a: string, b: string, t: number): string {
    const [r1, g1, b1] = hexToRgb(a);
    const [r2, g2, b2] = hexToRgb(b);
    const r = Math.round(r1 + (r2 - r1) * t);
    const g = Math.round(g1 + (g2 - g1) * t);
    const bl = Math.round(b1 + (b2 - b1) * t);
    return `rgb(${r}, ${g}, ${bl})`;
}

function getCycledBodyStops(timeSec: number): [string, string, string, string] {
    const period = 6.0;
    const transitionDur = 1.2;
    const holdDur = period - transitionDur;
    const n = PASTEL_CYCLE_STOPS.length;
    const total = period * n;
    const mod = ((timeSec % total) + total) % total;
    const idx = Math.floor(mod / period);
    const local = mod - idx * period;
    const cur = PASTEL_CYCLE_STOPS[idx];
    if (local <= holdDur) return cur;
    const next = PASTEL_CYCLE_STOPS[(idx + 1) % n];
    const u = (local - holdDur) / transitionDur;
    const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    return [
        lerpHex(cur[0], next[0], ease),
        lerpHex(cur[1], next[1], ease),
        lerpHex(cur[2], next[2], ease),
        lerpHex(cur[3], next[3], ease),
    ];
}

const THEMES = {
    solar: {
        bodyStops: ["#FFF099", "#FFB703", "#FB8500", "#C2410C"],
        rimColor: "#67E8F9",
        haloColor: "#67E8F9",
        visorScreen: false,
        eyeBg: "#FFFFFF",
        pupilColor: "#1A110A",
        ledEye: false,
        blushColor: "rgba(255, 82, 82, 0.55)",
        mouthColor: "#23140A",
        browColor: "#23140A",
        earColor: "#1E293B",
        earGlow: "#67E8F9",
    },
    obsidian: {
        bodyStops: ["#334155", "#111827", "#070B14", "#020408"],
        rimColor: "#67E8F9",
        haloColor: "#22D3EE",
        visorScreen: true,
        eyeBg: "#67E8F9",
        pupilColor: "#05070A",
        ledEye: true,
        blushColor: "rgba(34, 211, 238, 0.45)",
        mouthColor: "#67E8F9",
        browColor: "#A5F3FC",
        earColor: "#0F172A",
        earGlow: "#22D3EE",
    },
    pearl: {
        bodyStops: ["#FFFFFF", "#E0F2FE", "#C7D2FE", "#94A3B8"],
        rimColor: "#38BDF8",
        haloColor: "#818CF8",
        visorScreen: true,
        eyeBg: "#06B6D4",
        pupilColor: "#082F49",
        ledEye: true,
        blushColor: "rgba(244, 114, 182, 0.48)",
        mouthColor: "#0891B2",
        browColor: "#0E7490",
        earColor: "#E2E8F0",
        earGlow: "#38BDF8",
    },
} as const;

type ConcreteExpr = Exclude<MascotExpression, "auto">;

const EXPR_TARGETS: Record<
    ConcreteExpr,
    {
        lOpen: number;
        rOpen: number;
        lHappy: number;
        rHappy: number;
        lBrowY: number;
        rBrowY: number;
        lBrowRot: number;
        rBrowRot: number;
        mouthCurve: number;
        mouthOpen: number;
        blush: number;
        tilt: number;
        visor: number;
        pupilScale: number;
    }
> = {
    happy: { lOpen: 1, rOpen: 1, lHappy: 1, rHappy: 1, lBrowY: -5, rBrowY: -5, lBrowRot: -0.1, rBrowRot: 0.1, mouthCurve: 1.0, mouthOpen: 0.15, blush: 0.85, tilt: 0, visor: 0, pupilScale: 1.05 },
    love: { lOpen: 1, rOpen: 1, lHappy: 0, rHappy: 0, lBrowY: -7, rBrowY: -7, lBrowRot: -0.12, rBrowRot: 0.12, mouthCurve: 0.9, mouthOpen: 0.1, blush: 1.0, tilt: 0.06, visor: 0, pupilScale: 1.15 },
    excited: { lOpen: 1.12, rOpen: 1.12, lHappy: 0, rHappy: 0, lBrowY: -10, rBrowY: -10, lBrowRot: -0.15, rBrowRot: 0.15, mouthCurve: 1.1, mouthOpen: 0.45, blush: 0.8, tilt: 0, visor: 0, pupilScale: 1.1 },
    surprised: { lOpen: 1.18, rOpen: 1.18, lHappy: 0, rHappy: 0, lBrowY: -13, rBrowY: -13, lBrowRot: -0.1, rBrowRot: 0.1, mouthCurve: 0, mouthOpen: 0.95, blush: 0.45, tilt: 0, visor: 0, pupilScale: 0.72 },
    curious: { lOpen: 0.78, rOpen: 1.12, lHappy: 0, rHappy: 0, lBrowY: 4, rBrowY: -12, lBrowRot: 0.15, rBrowRot: 0.22, mouthCurve: 0.2, mouthOpen: 0.1, blush: 0.25, tilt: 0.15, visor: 0, pupilScale: 1.0 },
    wink: { lOpen: 1.05, rOpen: 1, lHappy: 0, rHappy: 1, lBrowY: -5, rBrowY: 2, lBrowRot: -0.08, rBrowRot: 0.1, mouthCurve: 0.85, mouthOpen: 0.08, blush: 0.7, tilt: -0.09, visor: 0, pupilScale: 1.08 },
    cool: { lOpen: 0.75, rOpen: 0.75, lHappy: 0, rHappy: 0, lBrowY: 2, rBrowY: 2, lBrowRot: 0.08, rBrowRot: -0.08, mouthCurve: 0.45, mouthOpen: 0, blush: 0.15, tilt: -0.05, visor: 1, pupilScale: 0.95 },
    thinking: { lOpen: 0.72, rOpen: 0.9, lHappy: 0, rHappy: 0, lBrowY: 3, rBrowY: -8, lBrowRot: 0.1, rBrowRot: 0.15, mouthCurve: -0.1, mouthOpen: 0.12, blush: 0.2, tilt: 0.1, visor: 0, pupilScale: 0.95 },
    sleepy: { lOpen: 0.22, rOpen: 0.22, lHappy: 0, rHappy: 0, lBrowY: 6, rBrowY: 6, lBrowRot: -0.14, rBrowRot: 0.14, mouthCurve: 0.15, mouthOpen: 0.25, blush: 0.4, tilt: -0.08, visor: 0, pupilScale: 0.9 },
    shy: { lOpen: 0.78, rOpen: 0.78, lHappy: 0, rHappy: 0, lBrowY: -2, rBrowY: -2, lBrowRot: -0.22, rBrowRot: 0.22, mouthCurve: 0.35, mouthOpen: 0.05, blush: 1.0, tilt: 0.08, visor: 0, pupilScale: 1.12 },
    pouty: { lOpen: 0.72, rOpen: 0.72, lHappy: 0, rHappy: 0, lBrowY: 7, rBrowY: 7, lBrowRot: 0.32, rBrowRot: -0.32, mouthCurve: -0.75, mouthOpen: 0.05, blush: 0.75, tilt: -0.04, visor: 0, pupilScale: 0.92 },
};

const AUTO_POOL: ConcreteExpr[] = ["happy", "curious", "wink", "excited", "thinking", "happy", "love", "cool", "shy"];

function drawProductIconCard(
    ctx: CanvasRenderingContext2D,
    prod: OrbitProductDef,
    x: number,
    y: number,
    size: number,
    zNorm: number,
    isHovered: boolean
) {
    const cardSize = prod.compact ? size * 0.74 : size;
    const half = cardSize / 2;
    const radius = cardSize * 0.26;

    ctx.save();
    ctx.translate(x, y);
    const hoverScale = isHovered ? 1.14 : 1.0;
    ctx.scale(hoverScale, hoverScale);

    const alpha = zNorm < 0 ? 0.58 + (zNorm + 1) * 0.34 : 1.0;
    ctx.globalAlpha = alpha;

    ctx.shadowColor = isHovered ? "#67E8F9" : prod.glow;
    ctx.shadowBlur = isHovered ? 20 : zNorm >= 0 ? 12 : 5;
    ctx.shadowOffsetY = zNorm >= 0 ? 4 : 1;

    // Dark luxury glassmorphism card attached to ring
    ctx.beginPath();
    ctx.roundRect(-half, -half, cardSize, cardSize, radius);
    const bgGrad = ctx.createLinearGradient(-half, -half, half, half);
    bgGrad.addColorStop(0, "rgba(22, 30, 46, 0.94)");
    bgGrad.addColorStop(1, "rgba(7, 11, 18, 0.96)");
    ctx.fillStyle = bgGrad;
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.lineWidth = isHovered ? 1.8 : 1.1;
    ctx.strokeStyle = isHovered ? "#67E8F9" : prod.border;
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-half, -half, cardSize, cardSize, radius);
    ctx.clip();

    const sheen = ctx.createLinearGradient(0, -half, 0, half * 0.2);
    sheen.addColorStop(0, "rgba(255, 255, 255, 0.14)");
    sheen.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(-half, -half, cardSize, cardSize * 0.45);

    const iconY = prod.compact ? 0 : -cardSize * 0.11;
    const s = cardSize * 0.24;
    ctx.save();
    ctx.translate(0, iconY);

    if (prod.id === "chatgpt") {
        ctx.fillStyle = "rgba(16, 185, 129, 0.16)";
        ctx.beginPath();
        ctx.roundRect(-s * 1.15, -s * 1.15, s * 2.3, s * 2.3, s * 0.55);
        ctx.fill();
        ctx.strokeStyle = "#6EE7B7";
        ctx.lineWidth = Math.max(1.4, cardSize * 0.045);
        for (let i = 0; i < 6; i++) {
            ctx.save();
            ctx.rotate((i * Math.PI) / 3);
            ctx.beginPath();
            ctx.arc(s * 0.38, 0, s * 0.4, -Math.PI * 0.3, Math.PI * 0.75);
            ctx.stroke();
            ctx.restore();
        }
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.18, 0, Math.PI * 2);
        ctx.fill();
    } else if (prod.id === "spotify") {
        ctx.fillStyle = "#22C55E";
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.98, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#05070A";
        ctx.lineWidth = Math.max(1.5, cardSize * 0.055);
        ctx.lineCap = "round";
        [-0.28, 0.05, 0.38].forEach((offset, i) => {
            ctx.beginPath();
            ctx.arc(0, s * (0.65 + offset), s * (0.95 - i * 0.18), -Math.PI * 0.74, -Math.PI * 0.26);
            ctx.stroke();
        });
    } else if (prod.id === "claude") {
        ctx.strokeStyle = "#FB923C";
        ctx.lineWidth = Math.max(1.5, cardSize * 0.06);
        ctx.lineCap = "round";
        for (let i = 0; i < 8; i++) {
            const ang = (i * Math.PI) / 4;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang) * s * 0.2, Math.sin(ang) * s * 0.2);
            ctx.lineTo(Math.cos(ang) * s * 0.92, Math.sin(ang) * s * 0.92);
            ctx.stroke();
        }
    } else if (prod.id === "youtube") {
        ctx.fillStyle = "#EF4444";
        ctx.beginPath();
        ctx.roundRect(-s * 1.12, -s * 0.76, s * 2.24, s * 1.52, s * 0.4);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.moveTo(-s * 0.26, -s * 0.38);
        ctx.lineTo(s * 0.5, 0);
        ctx.lineTo(-s * 0.26, s * 0.38);
        ctx.closePath();
        ctx.fill();
    } else if (prod.id === "capcut") {
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.roundRect(-s * 1.1, -s * 1.1, s * 2.2, s * 2.2, s * 0.52);
        ctx.fill();
        ctx.strokeStyle = "#05070A";
        ctx.lineWidth = Math.max(1.7, cardSize * 0.065);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(-s * 0.62, -s * 0.44);
        ctx.lineTo(s * 0.62, s * 0.44);
        ctx.moveTo(-s * 0.62, s * 0.44);
        ctx.lineTo(s * 0.62, -s * 0.44);
        ctx.stroke();
    } else if (prod.id === "netflix") {
        ctx.fillStyle = "#05070A";
        ctx.beginPath();
        ctx.roundRect(-s * 1.1, -s * 1.1, s * 2.2, s * 2.2, s * 0.5);
        ctx.fill();
        ctx.fillStyle = "#B91C1C";
        const nw = s * 0.34;
        const nh = s * 0.88;
        ctx.fillRect(-s * 0.62, -nh, nw, nh * 2);
        ctx.fillRect(s * 0.28, -nh, nw, nh * 2);
        ctx.fillStyle = "#EF4444";
        ctx.beginPath();
        ctx.moveTo(-s * 0.62, -nh);
        ctx.lineTo(-s * 0.28, -nh);
        ctx.lineTo(s * 0.62, nh);
        ctx.lineTo(s * 0.28, nh);
        ctx.closePath();
        ctx.fill();
    }
    ctx.restore();

    if (!prod.compact && cardSize > 30) {
        ctx.fillStyle = "#E2E8F0";
        ctx.font = `600 ${Math.max(8, Math.round(cardSize * 0.165))}px "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(prod.shortLabel, 0, half * 0.66);
    }

    ctx.restore();

    // Small pill badge on top edge (e.g. 4.9★, Sẵn hàng, 1 Đổi 1)
    if (prod.badge && cardSize > 32) {
        const bw = Math.max(28, prod.badge.length * 5.2 + 9);
        const bh = 13;
        ctx.save();
        ctx.translate(half * 0.45, -half);
        ctx.fillStyle = "rgba(9, 17, 29, 0.96)";
        ctx.strokeStyle = prod.badge.includes("★") ? "rgba(251, 191, 36, 0.55)" : "rgba(103, 232, 249, 0.45)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 6.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = prod.badge.includes("★") ? "#FCD34D" : "#E2E8F0";
        ctx.font = '700 7.5px "JetBrains Mono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(prod.badge, 0, 0.5);
        ctx.restore();
    }

    ctx.restore();
}

export interface LechMascotProps {
    theme?: MascotTheme;
    expression?: MascotExpression;
    showOrbit?: boolean;
    renderOrbitCards?: boolean;
    tiltDeg?: number;
    orbitSpeed?: number;
    lookUpWoa?: boolean;
    className?: string;
    onOrbitProductClick?: (product: OrbitProductDef) => void;
    onClick?: () => void;
}

export default function LechMascot({
    theme = "solar",
    expression = "auto",
    showOrbit = true,
    renderOrbitCards = true,
    tiltDeg = -18,
    orbitSpeed = 1.0,
    lookUpWoa = false,
    className = "",
    onOrbitProductClick,
    onClick,
}: LechMascotProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const propsRef = useRef({
        theme,
        expression,
        showOrbit,
        renderOrbitCards,
        tiltDeg,
        orbitSpeed,
        lookUpWoa,
        onOrbitProductClick,
        onClick,
    });
    propsRef.current = {
        theme,
        expression,
        showOrbit,
        renderOrbitCards,
        tiltDeg,
        orbitSpeed,
        lookUpWoa,
        onOrbitProductClick,
        onClick,
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let W = 360;
        let H = 360;

        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            W = rect.width || 360;
            H = rect.height || 360;
            canvas.width = Math.round(W * dpr);
            canvas.height = Math.round(H * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();

        const look = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
        const squash = { x: 1, y: 1, vx: 0, vy: 0, tx: 1, ty: 1 };
        const initExpr: ConcreteExpr = expression === "auto" ? "happy" : expression;
        const cur: Record<string, number> = { ...EXPR_TARGETS[initExpr] };
        let target: Record<string, number> = { ...EXPR_TARGETS[initExpr] };
        let activeExpr: ConcreteExpr = initExpr;
        let lastMode = expression;

        let t = 0;
        let orbitAngle = 0;
        let blinkAmount = 0;
        let nextBlink = 2.6;
        let doubleBlink = false;
        let lastMouseTime = 0;
        let autoTimer = 2.4;
        let autoIdx = 0;
        let clickOverride = 0;
        let woaTimer = 5.0;
        let woaActive = 0;
        let hoveredProdId: string | null = null;
        let iconHitboxes: Array<{ prod: OrbitProductDef; x: number; y: number; r: number }> = [];
        let rafId = 0;
        let lastFrame = performance.now();

        const particles: Array<{
            x: number;
            y: number;
            vx: number;
            vy: number;
            life: number;
            size: number;
            color: string;
            isHeart: boolean;
        }> = [];

        // Pre-bake Las Vegas Sphere micro LED dot-matrix pattern
        const ledCanvas = document.createElement("canvas");
        ledCanvas.width = 6;
        ledCanvas.height = 6;
        const lctx = ledCanvas.getContext("2d");
        if (lctx) {
            lctx.fillStyle = "rgba(0, 0, 0, 0.08)";
            lctx.fillRect(0, 0, 6, 6);
            lctx.fillStyle = "rgba(255, 255, 255, 0.16)";
            lctx.beginPath();
            lctx.arc(3, 3, 1.15, 0, Math.PI * 2);
            lctx.fill();
        }
        const ledPattern = ctx.createPattern(ledCanvas, "repeat");

        const getHitProduct = (lx: number, ly: number): OrbitProductDef | null => {
            if (!propsRef.current.showOrbit) return null;
            for (let i = iconHitboxes.length - 1; i >= 0; i--) {
                const hb = iconHitboxes[i];
                if (Math.hypot(lx - hb.x, ly - hb.y) <= hb.r * 1.15) return hb.prod;
            }
            return null;
        };

        const spawnParticles = (ox: number, oy: number, color: string) => {
            for (let i = 0; i < 14; i++) {
                const ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.3;
                const spd = 65 + Math.random() * 105;
                particles.push({
                    x: ox,
                    y: oy,
                    vx: Math.cos(ang) * spd,
                    vy: Math.sin(ang) * spd - 25,
                    life: 1,
                    size: 2.5 + Math.random() * 3.2,
                    color: i % 2 === 0 ? color : "#FFFFFF",
                    isHeart: Math.random() > 0.65,
                });
            }
        };

        const updatePointer = (cx: number, cy: number) => {
            const rect = canvas.getBoundingClientRect();
            const mx = rect.left + rect.width / 2;
            const my = rect.top + rect.height / 2;
            let dx = (cx - mx) / (window.innerWidth * 0.36);
            let dy = (cy - my) / (window.innerHeight * 0.36);
            const dist = Math.hypot(dx, dy);
            if (dist > 1) {
                dx /= dist;
                dy /= dist;
            }
            look.tx = dx;
            look.ty = dy;
            lastMouseTime = performance.now();

            const hit = getHitProduct(cx - rect.left, cy - rect.top);
            hoveredProdId = hit ? hit.id : null;
        };

        const handleMouse = (e: MouseEvent) => updatePointer(e.clientX, e.clientY);
        const handleTouch = (e: TouchEvent) => {
            if (e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
        };
        const handleClick = (e: MouseEvent) => {
            const rect = canvas.getBoundingClientRect();
            const lx = e.clientX - rect.left;
            const ly = e.clientY - rect.top;
            const hit = getHitProduct(lx, ly);

            if (hit) {
                squash.vx += 4.6;
                squash.vy -= 4.6;
                spawnParticles(lx, ly, hit.border);
                activeExpr = Math.random() > 0.45 ? "excited" : "love";
                target = { ...EXPR_TARGETS[activeExpr] };
                clickOverride = 2.0;
                propsRef.current.onOrbitProductClick?.(hit);
                return;
            }

            const pal = THEMES[propsRef.current.theme] || THEMES.solar;
            squash.vx += 4.2;
            squash.vy -= 4.2;
            spawnParticles(W / 2, H / 2, pal.haloColor);
            const picks: ConcreteExpr[] = ["happy", "love", "excited", "surprised", "wink"];
            activeExpr = picks[Math.floor(Math.random() * picks.length)];
            target = { ...EXPR_TARGETS[activeExpr] };
            clickOverride = 1.6;
            propsRef.current.onClick?.();
        };

        window.addEventListener("resize", resize);
        window.addEventListener("mousemove", handleMouse);
        window.addEventListener("touchmove", handleTouch, { passive: true });
        canvas.addEventListener("click", handleClick);

        const drawHeart = (x: number, y: number, s: number, color: string, alpha = 1) => {
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.translate(x, y);
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.moveTo(0, s * 0.35);
            ctx.bezierCurveTo(-s, -s * 0.35, -s * 0.55, -s * 1.15, 0, -s * 0.42);
            ctx.bezierCurveTo(s * 0.55, -s * 1.15, s, -s * 0.35, 0, s * 0.35);
            ctx.fill();
            ctx.restore();
        };

        const drawStar4 = (x: number, y: number, r: number, color: string) => {
            ctx.save();
            ctx.translate(x, y);
            ctx.fillStyle = color;
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
                const rad = i % 2 === 0 ? r : r * 0.32;
                const a = (i * Math.PI) / 4;
                if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
                else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        };

        const drawOrbitRingHalf = (
            cx: number,
            orbitCy: number,
            rings: Array<{ rx: number; ry: number; rot: number; widthFront: number; widthBack: number; color: string; dotted?: boolean }>,
            isFront: boolean
        ) => {
            rings.forEach((ring) => {
                ctx.save();
                ctx.translate(cx, orbitCy);
                ctx.rotate(ring.rot);
                ctx.beginPath();
                ctx.ellipse(0, 0, ring.rx, ring.ry, 0, isFront ? 0 : Math.PI, isFront ? Math.PI : Math.PI * 2);
                ctx.strokeStyle = activeExpr === "pouty" ? "#FB7185" : ring.color;
                ctx.lineWidth = isFront ? ring.widthFront : ring.widthBack;
                ctx.globalAlpha = isFront ? 0.65 : 0.24;
                ctx.shadowColor = ring.color;
                ctx.shadowBlur = isFront ? 14 : 6;
                ctx.stroke();

                if (ring.dotted) {
                    ctx.setLineDash([2, 7]);
                    ctx.beginPath();
                    ctx.ellipse(0, 0, ring.rx * 1.05, ring.ry * 1.08, 0, isFront ? 0 : Math.PI, isFront ? Math.PI : Math.PI * 2);
                    ctx.lineWidth = 1;
                    ctx.globalAlpha = isFront ? 0.36 : 0.16;
                    ctx.stroke();
                    ctx.setLineDash([]);
                }
                ctx.restore();
            });
        };

        const drawEars = (R: number, pal: (typeof THEMES)[MascotTheme]) => {
            const earOffset = R * 0.97;
            const earBounce = Math.sin(t * 2.8) * 1.6;
            const sideShift = -look.x * 5;

            // Top cyan headphone arch
            ctx.save();
            const bandGrad = ctx.createLinearGradient(-R, -R * 1.15, R, -R * 0.2);
            bandGrad.addColorStop(0, "#38BDF8");
            bandGrad.addColorStop(0.5, "#67E8F9");
            bandGrad.addColorStop(1, "#0EA5E9");
            ctx.strokeStyle = bandGrad;
            ctx.lineWidth = Math.max(6, R * 0.095);
            ctx.lineCap = "round";
            ctx.shadowColor = "rgba(103, 232, 249, 0.4)";
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.arc(sideShift * 0.4, -R * 0.08 + earBounce * 0.4, R * 1.04, Math.PI * 1.08, Math.PI * 1.92);
            ctx.stroke();
            ctx.restore();

            [-1, 1].forEach((dir) => {
                ctx.save();
                ctx.translate(dir * earOffset + sideShift, -R * 0.02 + earBounce);
                ctx.rotate(dir * 0.06 + cur.tilt * 0.3);

                const earGrad = ctx.createLinearGradient(-10, -24, 10, 24);
                earGrad.addColorStop(0, "#67E8F9");
                earGrad.addColorStop(0.5, "#0284C7");
                earGrad.addColorStop(1, "#0F172A");
                ctx.fillStyle = earGrad;
                ctx.shadowColor = "rgba(0,0,0,0.45)";
                ctx.shadowBlur = 10;
                ctx.beginPath();
                ctx.roundRect(-9, -24, 18, 48, 9);
                ctx.fill();

                ctx.fillStyle = activeExpr === "pouty" ? "#FB7185" : pal.earGlow;
                ctx.shadowColor = pal.earGlow;
                ctx.shadowBlur = 12;
                ctx.beginPath();
                ctx.roundRect(dir > 0 ? 1.5 : -5, -14, 3.5, 28, 2);
                ctx.fill();

                // Cute mic boom on right earcup
                if (dir === 1) {
                    ctx.strokeStyle = "#38BDF8";
                    ctx.lineWidth = 2.6;
                    ctx.lineCap = "round";
                    ctx.beginPath();
                    ctx.moveTo(0, 18);
                    ctx.quadraticCurveTo(-4, 34, -22, 36);
                    ctx.stroke();
                    ctx.fillStyle = "#67E8F9";
                    ctx.beginPath();
                    ctx.arc(-23, 36, 3.5, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.restore();
            });
        };

        const step = (now: number) => {
            if (document.hidden) {
                lastFrame = now;
                rafId = requestAnimationFrame(step);
                return;
            }
            const dt = Math.min(0.05, (now - lastFrame) / 1000);
            lastFrame = now;
            t += dt;

            const {
                expression: mode,
                theme: tKey,
                showOrbit: orbitOn,
                renderOrbitCards: cardsOn,
                tiltDeg: tDeg,
                orbitSpeed: oSpd,
                lookUpWoa: woaEnabled,
            } = propsRef.current;
            const pal = THEMES[tKey] || THEMES.solar;

            if (mode !== lastMode) {
                lastMode = mode;
                clickOverride = 0;
                if (mode === "auto") autoTimer = 0;
                else {
                    activeExpr = mode;
                    target = { ...EXPR_TARGETS[mode] };
                }
            }

            if (clickOverride > 0) {
                clickOverride -= dt;
                if (clickOverride <= 0 && mode !== "auto") {
                    activeExpr = mode;
                    target = { ...EXPR_TARGETS[mode] };
                }
            }

            // Periodic look-up + Woa expression
            if (woaEnabled && clickOverride <= 0) {
                if (woaActive > 0) {
                    woaActive -= dt;
                    activeExpr = "surprised";
                    target = { ...EXPR_TARGETS.surprised, tilt: Math.sin(t * 2.5) * 0.06 };
                    look.tx = Math.sin(t * 1.4) * 0.35;
                    look.ty = -0.95;
                    if (woaActive <= 0 && mode !== "auto") {
                        activeExpr = mode;
                        target = { ...EXPR_TARGETS[mode] };
                    }
                } else {
                    woaTimer -= dt;
                    if (woaTimer <= 0) {
                        woaActive = 2.3;
                        woaTimer = 7.5 + Math.random() * 3.5;
                    }
                }
            }

            if (mode === "auto" && clickOverride <= 0 && woaActive <= 0) {
                autoTimer -= dt;
                if (autoTimer <= 0) {
                    activeExpr = AUTO_POOL[autoIdx++ % AUTO_POOL.length];
                    target = { ...EXPR_TARGETS[activeExpr] };
                    autoTimer = 2.6 + Math.random() * 1.8;
                }
            }

            if (woaActive <= 0 && performance.now() - lastMouseTime > 2200) {
                if (activeExpr === "thinking") {
                    look.tx = 0.55;
                    look.ty = -0.65;
                } else if (activeExpr === "shy") {
                    look.tx = -0.25;
                    look.ty = 0.55;
                } else if (activeExpr === "sleepy") {
                    look.tx = 0;
                    look.ty = 0.2;
                } else {
                    look.tx = Math.sin(t * 0.75) * 0.42;
                    look.ty = Math.cos(t * 0.55) * 0.22;
                }
            }

            const spring = (o: typeof look, st: number, dm: number) => {
                const frameScale = dt * 60;
                o.vx = (o.vx + (o.tx - o.x) * st * dt) * Math.pow(dm, frameScale);
                o.vy = (o.vy + (o.ty - o.y) * st * dt) * Math.pow(dm, frameScale);
                o.x += o.vx * dt;
                o.y += o.vy * dt;
            };
            // Weighted, smooth tracking (lower stiffness & ~0.06 normalized lerp)
            spring(look, 38, 0.85);
            spring(squash, 130, 0.82);

            const k = 1 - Math.pow(1 - 0.06, dt * 60);
            Object.keys(cur).forEach((key) => {
                cur[key] += (target[key] - cur[key]) * k;
            });

            nextBlink -= dt;
            if (nextBlink <= 0) {
                blinkAmount = 1;
                if (!doubleBlink && Math.random() < 0.28) {
                    doubleBlink = true;
                    nextBlink = 0.24;
                } else {
                    doubleBlink = false;
                    nextBlink = 2.8 + Math.random() * 2.4;
                }
            }
            if (blinkAmount > 0) blinkAmount = Math.max(0, blinkAmount - dt * 8.5);

            const hoverSlow = hoveredProdId ? 0.3 : 1.0;
            orbitAngle += dt * 0.48 * oSpd * hoverSlow;

            for (let i = particles.length - 1; i >= 0; i--) {
                const p = particles[i];
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.vy += 120 * dt;
                p.life -= dt * 1.45;
                if (p.life <= 0) particles.splice(i, 1);
            }

            // Render
            ctx.clearRect(0, 0, W, H);

            const R = Math.min(W * 0.16, H * 0.34);
            const levitateY = Math.sin(t * 1.6) * (activeExpr === "sleepy" ? 2.2 : 4.8);
            const happyHop = activeExpr === "happy" || activeExpr === "excited" ? Math.abs(Math.sin(t * 3.8)) * -5 : 0;
            const cx = W / 2;
            const cy = H * 0.54 + levitateY + happyHop;

            const orbitCy = cy + R * 0.22;
            const orbitRx = Math.min(W * 0.43, R * 2.75);
            const orbitRy = R * 0.62;
            const tiltRad = (tDeg * Math.PI) / 180 + look.x * 0.05;
            const baseCardSize = R * 0.50;

            const rings = [
                { rx: orbitRx * 0.98, ry: orbitRy * 0.96, rot: tiltRad - 0.22, widthFront: 2.1, widthBack: 1.2, color: "#67E8F9", phaseOffset: 0.25 },
                { rx: orbitRx * 0.94, ry: orbitRy * 1.04, rot: tiltRad + 0.24, widthFront: 1.8, widthBack: 1.1, color: "#22D3EE", phaseOffset: 1.35 },
                { rx: orbitRx * 1.10, ry: orbitRy * 0.86, rot: tiltRad + 0.03, widthFront: 1.5, widthBack: 0.9, color: pal.haloColor, phaseOffset: 2.35, dotted: true },
            ];

            iconHitboxes = [];
            const allItems = orbitOn && cardsOn
                ? ORBIT_PRODUCTS.map((prod, idx) => {
                      const ringIdx = idx % 3;
                      const pairIdx = Math.floor(idx / 3);
                      const ring = rings[ringIdx];
                      const a = orbitAngle + ring.phaseOffset + pairIdx * Math.PI;
                      const ox = Math.cos(a) * ring.rx;
                      const oz = Math.sin(a);
                      const oy = oz * ring.ry;
                      const cosR = Math.cos(ring.rot);
                      const sinR = Math.sin(ring.rot);
                      return {
                          prod,
                          x: cx + ox * cosR - oy * sinR,
                          y: orbitCy + ox * sinR + oy * cosR,
                          z: oz,
                          size: baseCardSize * (0.76 + ((oz + 1) / 2) * 0.30),
                      };
                  })
                : [];

            const backItems = allItems.filter((i) => i.z < 0).sort((a, b) => a.z - b.z);
            const frontItems = allItems.filter((i) => i.z >= 0).sort((a, b) => a.z - b.z);

            // 1. Ground Shadow
            ctx.save();
            const shadowScale = 1 - (levitateY + happyHop) * 0.012;
            const shGrad = ctx.createRadialGradient(cx, H * 0.9, 4, cx, H * 0.9, R * 0.95 * shadowScale);
            shGrad.addColorStop(0, "rgba(0, 0, 0, 0.42)");
            shGrad.addColorStop(0.55, "rgba(34, 211, 238, 0.10)");
            shGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
            ctx.fillStyle = shGrad;
            ctx.beginPath();
            ctx.ellipse(cx, H * 0.9, R * 0.95 * shadowScale, R * 0.2 * shadowScale, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            // 2. Back Orbit Rings & Icons (z < 0)
            if (orbitOn) {
                drawOrbitRingHalf(cx, orbitCy, rings, false);
                if (cardsOn) {
                    for (const it of backItems) {
                        drawProductIconCard(ctx, it.prod, it.x, it.y, it.size, it.z, hoveredProdId === it.prod.id);
                        iconHitboxes.push({ prod: it.prod, x: it.x, y: it.y, r: it.size * 0.55 });
                    }
                }
            }

            // 3. Mascot Sphere & Face
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(cur.tilt + look.x * 0.05);
            ctx.scale(squash.x, squash.y);

            drawEars(R, pal);

            const bodyStops = tKey === "solar" ? getCycledBodyStops(t) : pal.bodyStops;
            const bodyGrad = ctx.createRadialGradient(-R * 0.32 + look.x * 8, -R * 0.36 + look.y * 8, R * 0.08, 0, 0, R * 1.05);
            bodyGrad.addColorStop(0, bodyStops[0]);
            bodyGrad.addColorStop(0.42, bodyStops[1]);
            bodyGrad.addColorStop(0.8, bodyStops[2]);
            bodyGrad.addColorStop(1, bodyStops[3]);

            ctx.save();
            ctx.shadowColor = activeExpr === "pouty" ? "rgba(251, 113, 133, 0.4)" : "rgba(103, 232, 249, 0.32)";
            ctx.shadowBlur = 28;
            ctx.fillStyle = bodyGrad;
            ctx.beginPath();
            ctx.arc(0, 0, R, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            ctx.save();
            ctx.beginPath();
            ctx.arc(0, 0, R, 0, Math.PI * 2);
            ctx.clip();

            const specGrad = ctx.createRadialGradient(-R * 0.3, -R * 0.55, 2, -R * 0.25, -R * 0.48, R * 0.65);
            specGrad.addColorStop(0, "rgba(255, 255, 255, 0.72)");
            specGrad.addColorStop(0.45, "rgba(255, 255, 255, 0.16)");
            specGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
            ctx.fillStyle = specGrad;
            ctx.beginPath();
            ctx.ellipse(-R * 0.22, -R * 0.52, R * 0.52, R * 0.3, -0.35, 0, Math.PI * 2);
            ctx.fill();

            // Las Vegas Sphere micro LED dot-matrix texture
            if (ledPattern) {
                ctx.save();
                ctx.globalAlpha = tKey === "obsidian" ? 0.32 : 0.45;
                ctx.fillStyle = ledPattern;
                ctx.fillRect(-R, -R, R * 2, R * 2);
                ctx.restore();
            }

            const fx = look.x * R * 0.26;
            const fy = look.y * R * 0.2;

            if (pal.visorScreen) {
                ctx.save();
                ctx.translate(fx * 0.72, fy * 0.72 + R * 0.02);
                ctx.fillStyle = tKey === "obsidian" ? "rgba(2, 6, 14, 0.85)" : "rgba(15, 23, 42, 0.88)";
                ctx.strokeStyle = "rgba(103, 232, 249, 0.38)";
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.roundRect(-R * 0.64, -R * 0.44, R * 1.28, R * 0.86, R * 0.38);
                ctx.fill();
                ctx.stroke();
                ctx.restore();
            }

            ctx.strokeStyle = activeExpr === "pouty" ? "rgba(251, 113, 133, 0.75)" : pal.rimColor;
            ctx.lineWidth = 4.2;
            ctx.globalAlpha = 0.62;
            ctx.shadowColor = pal.rimColor;
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.arc(0, 0, R - 1.5, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
            ctx.shadowBlur = 0;

            ctx.save();
            ctx.translate(fx, fy);

            if (cur.blush > 0.05) {
                [-1, 1].forEach((dir) => {
                    const bx = dir * R * 0.44;
                    const by = R * 0.2;
                    const bGrad = ctx.createRadialGradient(bx, by, 1, bx, by, R * 0.18);
                    bGrad.addColorStop(0, pal.blushColor);
                    bGrad.addColorStop(1, "rgba(0,0,0,0)");
                    ctx.save();
                    ctx.globalAlpha = cur.blush;
                    ctx.fillStyle = bGrad;
                    ctx.beginPath();
                    ctx.ellipse(bx, by, R * 0.18, R * 0.11, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                });
            }

            const eyeSpacing = R * 0.28;
            const eyeY = -R * 0.04;
            const eyeRx = R * 0.155;
            const eyeRy = R * 0.19;

            const drawEye = (dir: number, openVal: number, happyVal: number) => {
                const effOpen = Math.max(0.05, openVal * (1 - blinkAmount));
                ctx.save();
                ctx.translate(dir * eyeSpacing, eyeY);

                if (happyVal > 0.55) {
                    ctx.strokeStyle = pal.ledEye ? pal.eyeBg : pal.pupilColor;
                    ctx.lineWidth = R * 0.062;
                    ctx.lineCap = "round";
                    if (pal.ledEye) {
                        ctx.shadowColor = pal.eyeBg;
                        ctx.shadowBlur = 12;
                    }
                    ctx.beginPath();
                    ctx.arc(0, eyeRy * 0.35, eyeRx * 0.92, Math.PI * 1.15, Math.PI * 1.85);
                    ctx.stroke();
                } else {
                    ctx.save();
                    ctx.beginPath();
                    ctx.ellipse(0, 0, eyeRx, eyeRy * effOpen, 0, 0, Math.PI * 2);
                    ctx.clip();

                    ctx.fillStyle = pal.eyeBg;
                    if (pal.ledEye) {
                        ctx.shadowColor = pal.eyeBg;
                        ctx.shadowBlur = 14;
                    }
                    ctx.fillRect(-eyeRx - 2, -eyeRy - 2, eyeRx * 2 + 4, eyeRy * 2 + 4);
                    ctx.shadowBlur = 0;

                    const px = look.x * eyeRx * 0.35;
                    const py = look.y * eyeRy * 0.3;

                    if (activeExpr === "love") {
                        const pulse = 1 + Math.sin(t * 7) * 0.12;
                        drawHeart(px, py + 3, eyeRx * 0.82 * pulse, "#FF4D6D", 1);
                    } else if (activeExpr === "excited") {
                        ctx.save();
                        ctx.translate(px, py);
                        ctx.rotate(Math.sin(t * 6) * 0.25);
                        drawStar4(0, 0, eyeRx * 0.85, pal.ledEye ? "#FFFFFF" : "#1A110A");
                        drawStar4(0, 0, eyeRx * 0.45, "#67E8F9");
                        ctx.restore();
                    } else {
                        const pr = eyeRx * 0.56 * cur.pupilScale;
                        ctx.fillStyle = pal.pupilColor;
                        ctx.beginPath();
                        ctx.ellipse(px, py, pr, pr * 1.12, 0, 0, Math.PI * 2);
                        ctx.fill();

                        ctx.fillStyle = "#FFFFFF";
                        ctx.beginPath();
                        ctx.arc(px - pr * 0.34, py - pr * 0.36, pr * 0.32, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.globalAlpha = 0.7;
                        ctx.beginPath();
                        ctx.arc(px + pr * 0.32, py + pr * 0.32, pr * 0.15, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.globalAlpha = 1;
                    }
                    ctx.restore();
                }
                ctx.restore();
            };

            drawEye(-1, cur.lOpen, cur.lHappy);
            drawEye(1, cur.rOpen, cur.rHappy);

            const drawBrow = (dir: number, byOff: number, brot: number) => {
                ctx.save();
                ctx.translate(dir * eyeSpacing, eyeY - eyeRy - R * 0.1 + byOff);
                ctx.rotate(brot);
                ctx.strokeStyle = pal.browColor;
                ctx.lineWidth = R * 0.052;
                ctx.lineCap = "round";
                if (pal.ledEye) {
                    ctx.shadowColor = pal.browColor;
                    ctx.shadowBlur = 8;
                }
                ctx.beginPath();
                ctx.moveTo(-eyeRx * 0.72, 0);
                ctx.quadraticCurveTo(0, -3.5, eyeRx * 0.72, 0);
                ctx.stroke();
                ctx.restore();
            };
            drawBrow(-1, cur.lBrowY, cur.lBrowRot);
            drawBrow(1, cur.rBrowY, cur.rBrowRot);

            ctx.save();
            ctx.translate(0, R * 0.24);
            ctx.strokeStyle = pal.mouthColor;
            ctx.fillStyle = pal.mouthColor;
            ctx.lineWidth = R * 0.052;
            ctx.lineCap = "round";
            if (pal.ledEye) {
                ctx.shadowColor = pal.mouthColor;
                ctx.shadowBlur = 10;
            }
            if (cur.mouthOpen > 0.65) {
                ctx.beginPath();
                ctx.ellipse(0, 2, R * 0.075, R * 0.095, 0, 0, Math.PI * 2);
                ctx.fill();
            } else if (cur.mouthCurve > 0.55 && cur.mouthOpen >= 0.1 && !pal.ledEye) {
                // Cute 3D open smile with soft pink tongue
                const mw = R * 0.145;
                const mh = R * 0.125;
                ctx.save();
                ctx.beginPath();
                ctx.moveTo(-mw, -2);
                ctx.quadraticCurveTo(0, -2 + mh * 0.15, mw, -2);
                ctx.quadraticCurveTo(mw * 0.9, mh * 1.45, 0, mh * 1.45);
                ctx.quadraticCurveTo(-mw * 0.9, mh * 1.45, -mw, -2);
                ctx.closePath();
                ctx.fillStyle = "#4A1812";
                ctx.fill();
                ctx.clip();
                ctx.fillStyle = "#F472B6";
                ctx.beginPath();
                ctx.ellipse(0, mh * 1.28, mw * 0.68, mh * 0.62, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            } else {
                const mw = R * 0.15;
                ctx.beginPath();
                ctx.moveTo(-mw, 0);
                ctx.quadraticCurveTo(0, cur.mouthCurve * R * 0.11, mw, 0);
                ctx.stroke();
            }
            ctx.restore();

            if (cur.visor > 0.05) {
                ctx.save();
                ctx.globalAlpha = cur.visor;
                ctx.translate(0, eyeY);
                ctx.fillStyle = "rgba(6, 182, 212, 0.28)";
                ctx.strokeStyle = "#67E8F9";
                ctx.lineWidth = 2.5;
                ctx.shadowColor = "#22D3EE";
                ctx.shadowBlur = 16;
                ctx.beginPath();
                ctx.roundRect(-R * 0.56, -eyeRy * 0.92, R * 1.12, eyeRy * 1.85, 16);
                ctx.fill();
                ctx.stroke();

                const scanX = Math.sin(t * 4.5) * (R * 0.45);
                ctx.strokeStyle = "#FFFFFF";
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(scanX, -eyeRy * 0.78);
                ctx.lineTo(scanX, eyeRy * 0.78);
                ctx.stroke();
                ctx.restore();
            }

            ctx.restore();
            ctx.restore();

            if (activeExpr === "sleepy") {
                ctx.save();
                const drift = (t * 16) % 26;
                ctx.font = 'bold 13px "Plus Jakarta Sans", sans-serif';
                ctx.fillStyle = "#67E8F9";
                ctx.globalAlpha = 1 - drift / 26;
                ctx.fillText("zZz", R * 0.68 + drift * 0.3, -R * 0.45 - drift);
                ctx.restore();
            } else if (activeExpr === "love") {
                const drift = (t * 22) % 30;
                drawHeart(R * 0.72, -R * 0.45 - drift, 7, "#FF4D6D", 1 - drift / 30);
            }

            ctx.restore();

            // 4. Front Orbit Rings, Twinkling Sparkles & Icons (z >= 0)
            if (orbitOn) {
                drawOrbitRingHalf(cx, orbitCy, rings, true);
                // 16 tiny twinkling cyan sparkle dots distributed across the 3 interlocking rings
                for (let i = 0; i < 16; i++) {
                    const ring = rings[i % 3];
                    const a = orbitAngle * 0.45 + (i * Math.PI * 2) / 16;
                    const ox = Math.cos(a) * ring.rx;
                    const oy = Math.sin(a) * ring.ry;
                    const cosR = Math.cos(ring.rot);
                    const sinR = Math.sin(ring.rot);
                    const sx = cx + ox * cosR - oy * sinR;
                    const sy = orbitCy + ox * sinR + oy * cosR;
                    const twinkle = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.8 + i * 1.4));
                    ctx.save();
                    ctx.globalAlpha = twinkle;
                    ctx.fillStyle = ring.color;
                    ctx.shadowColor = ring.color;
                    ctx.shadowBlur = 6;
                    ctx.beginPath();
                    ctx.arc(sx, sy, i % 3 === 0 ? 2.1 : 1.3, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                }
                if (cardsOn) {
                    for (const it of frontItems) {
                        drawProductIconCard(ctx, it.prod, it.x, it.y, it.size, it.z, hoveredProdId === it.prod.id);
                        iconHitboxes.push({ prod: it.prod, x: it.x, y: it.y, r: it.size * 0.55 });
                    }
                }
            }

            // 5. Particles
            for (const p of particles) {
                if (p.isHeart) {
                    drawHeart(p.x, p.y, p.size * 1.4, p.color, p.life);
                } else {
                    ctx.save();
                    ctx.globalAlpha = p.life;
                    ctx.fillStyle = p.color;
                    ctx.shadowColor = p.color;
                    ctx.shadowBlur = 8;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                }
            }

            rafId = requestAnimationFrame(step);
        };

        rafId = requestAnimationFrame(step);
        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener("resize", resize);
            window.removeEventListener("mousemove", handleMouse);
            window.removeEventListener("touchmove", handleTouch);
            canvas.removeEventListener("click", handleClick);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <canvas
            ref={canvasRef}
            style={{ background: "transparent", touchAction: "manipulation" }}
            className={`w-full h-full cursor-pointer select-none ${className}`}
        />
    );
}
