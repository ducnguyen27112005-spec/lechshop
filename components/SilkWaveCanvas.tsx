"use client";

import { useEffect, useRef, useState } from "react";

const VERTEX_SHADER_SRC = `
attribute vec2 a_position;
varying vec2 v_uv;

void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SRC = `
precision highp float;

varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_resolution;

// Smooth multi-octave 3D silk/satin wave height field
float silkWaveHeight(vec2 p, float t, out float crestGlow) {
    float h = 0.0;
    crestGlow = 0.0;

    // Layer 1: Primary sweeping satin fold
    float w1 = sin(p.x * 2.35 + t * 0.42 + cos(p.y * 2.1 - t * 0.25) * 0.65)
             + 0.45 * cos(p.x * 1.45 - p.y * 1.8 + t * 0.31);
    float ridge1 = exp(-pow(abs(w1 - 0.85) * 4.8, 2.0));
    h += w1 * 0.36;
    crestGlow += ridge1 * 0.72;

    // Layer 2: Secondary flowing silk drape with sharp cyan edge
    float w2 = sin(p.x * 3.4 - p.y * 2.5 - t * 0.36 + 1.4)
             + 0.5 * sin(p.x * 2.1 + p.y * 3.1 + t * 0.28);
    float ridge2 = exp(-pow(abs(w2 - 0.92) * 5.6, 2.0));
    h += w2 * 0.28;
    crestGlow += ridge2 * 0.95;

    // Layer 3: Subtle counter-current micro fold
    float w3 = cos(p.x * 4.9 + p.y * 3.8 + t * 0.48)
             + 0.4 * sin(p.x * 6.2 - t * 0.33);
    float ridge3 = exp(-pow(abs(w3 - 0.95) * 6.8, 2.0));
    h += w3 * 0.14;
    crestGlow += ridge3 * 0.45;

    // Layer 4: Foreground broad swell near bottom
    float w4 = sin(p.x * 1.7 + p.y * 4.2 - t * 0.22 + 2.6);
    float ridge4 = exp(-pow(abs(w4 - 0.88) * 5.2, 2.0));
    h += w4 * 0.22;
    crestGlow += ridge4 * 0.55;

    return h;
}

void main() {
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    // Scaled world coordinates preserving aspect ratio cleanly
    vec2 p = vec2((v_uv.x - 0.5) * min(aspect, 2.4) * 1.85, v_uv.y * 1.6);

    float crestGlow = 0.0;
    float hC = silkWaveHeight(p, u_time, crestGlow);

    // Finite-difference gradient for 3D silk surface normal
    float eps = 0.012;
    float g1 = 0.0;
    float g2 = 0.0;
    float hX = silkWaveHeight(p + vec2(eps, 0.0), u_time, g1);
    float hY = silkWaveHeight(p + vec2(0.0, eps), u_time, g2);
    vec3 normal = normalize(vec3((hC - hX) / eps * 0.42, (hC - hY) / eps * 0.42, 1.0));

    // View and overhead-angled rim light
    vec3 viewDir = normalize(vec3(0.0, -0.25, 1.0));
    vec3 lightDir = normalize(vec3(0.18, 0.65, 0.74));
    vec3 halfVec = normalize(lightDir + viewDir);

    // Dark obsidian/navy satin shading
    float diff = max(dot(normal, lightDir), 0.0);
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);
    float spec = pow(max(dot(normal, halfVec), 0.0), 28.0);

    vec3 obsidian = vec3(0.0196, 0.0274, 0.0392); // #05070A
    vec3 deepSilk = vec3(0.045, 0.082, 0.128);     // deep slate-teal satin midtone
    vec3 cyanLight = vec3(0.404, 0.910, 0.976);    // #67E8F9 Ice Cyan
    vec3 tealLight = vec3(0.133, 0.827, 0.933);    // #22D3EE Cyan-Teal

    // Base dark 3D silk color
    vec3 col = mix(obsidian, deepSilk, smoothstep(-0.6, 0.85, hC) * 0.85 + diff * 0.35);

    // Subtle grazing silver-teal satin sheen
    col += deepSilk * fresnel * 0.65;

    // Horizontal light ribbon envelope (brighter through sweeping center, sleek dark edges)
    float ribbonEnv = smoothstep(0.02, 0.38, v_uv.x) * smoothstep(0.98, 0.62, v_uv.x);
    float thinRidge = clamp(crestGlow, 0.0, 1.35);

    // Thin glowing cyan-teal crest lines + subtle specular sheen on ridges
    col += mix(tealLight, cyanLight, spec) * thinRidge * (0.28 + 0.48 * ribbonEnv) * (0.45 + 0.55 * fresnel);
    col += cyanLight * spec * thinRidge * 0.36 * ribbonEnv;

    // Vertical fade-in from top (v_uv.y = 1.0 at top -> 0.0 at bottom in WebGL)
    // Seamless blend into #05070A Hero background with zero hard border
    float topMask = smoothstep(1.0, 0.66, v_uv.y);
    float bottomSolid = smoothstep(0.0, 0.14, v_uv.y);
    float alpha = clamp(topMask * (0.35 + 0.65 * bottomSolid + thinRidge * 0.25), 0.0, 1.0);
    alpha *= smoothstep(1.0, 0.72, v_uv.y);

    gl_FragColor = vec4(col * alpha, alpha);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
    }
    return shader;
}

/**
 * WebGL GLSL 3D black silk wave canvas with thin glowing cyan crest highlights.
 */
export default function SilkWaveCanvas({ className = "" }: { className?: string }) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const [fallback, setFallback] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const gl = canvas.getContext("webgl", {
            alpha: true,
            antialias: true,
            premultipliedAlpha: true,
            powerPreference: "high-performance",
        });
        if (!gl) {
            setFallback(true);
            return;
        }

        const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
        const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
        if (!vs || !fs) {
            if (vs) gl.deleteShader(vs);
            if (fs) gl.deleteShader(fs);
            setFallback(true);
            return;
        }

        const program = gl.createProgram();
        if (!program) {
            gl.deleteShader(vs);
            gl.deleteShader(fs);
            setFallback(true);
            return;
        }
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);

        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            gl.deleteProgram(program);
            gl.deleteShader(vs);
            gl.deleteShader(fs);
            setFallback(true);
            return;
        }

        gl.useProgram(program);

        // Fullscreen quad
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW
        );

        const posLoc = gl.getAttribLocation(program, "a_position");
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

        const uTime = gl.getUniformLocation(program, "u_time");
        const uRes = gl.getUniformLocation(program, "u_resolution");

        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const w = Math.max(1, Math.round((rect.width || window.innerWidth) * dpr));
            const h = Math.max(1, Math.round((rect.height || 320) * dpr));
            if (canvas.width !== w || canvas.height !== h) {
                canvas.width = w;
                canvas.height = h;
            }
            gl.viewport(0, 0, w, h);
            if (uRes) gl.uniform2f(uRes, w, h);
        };

        resize();
        window.addEventListener("resize", resize);

        const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
        let rafId = 0;
        let elapsed = 0;
        let last = performance.now();

        const render = (now: number) => {
            if (document.hidden) {
                last = now;
                rafId = requestAnimationFrame(render);
                return;
            }
            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;
            if (!reducedMotion) elapsed += dt;

            if (uTime) gl.uniform1f(uTime, elapsed);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.drawArrays(gl.TRIANGLES, 0, 6);

            if (!reducedMotion) {
                rafId = requestAnimationFrame(render);
            }
        };

        rafId = requestAnimationFrame(render);

        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener("resize", resize);
            if (buffer) gl.deleteBuffer(buffer);
            gl.deleteProgram(program);
            gl.deleteShader(vs);
            gl.deleteShader(fs);
        };
    }, []);

    if (fallback) {
        return (
            <div
                aria-hidden="true"
                className={`w-full h-full pointer-events-none ${className}`}
                style={{
                    background:
                        "radial-gradient(ellipse 85% 65% at 50% 60%, rgba(34, 211, 238, 0.16) 0%, rgba(10, 19, 30, 0.85) 55%, rgba(5, 7, 10, 0) 100%)",
                }}
            />
        );
    }

    return <canvas ref={canvasRef} aria-hidden="true" className={`block w-full h-full pointer-events-none ${className}`} />;
}
