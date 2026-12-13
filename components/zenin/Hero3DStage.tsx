"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

type TileSpec = {
    name: string;
    x: number;
    y: number;
    z: number;
    size: number;
    rx: number;
    ry: number;
    rz: number;
    color: number;
    metalness: number;
    roughness: number;
    phase: number;
    drawIcon: (ctx: CanvasRenderingContext2D, s: number) => void;
};

function createRoundedBoxGeometry(width: number, height: number, depth: number, radius: number) {
    const shape = new THREE.Shape();
    const x = -width / 2;
    const y = -height / 2;
    shape.moveTo(x + radius, y);
    shape.lineTo(x + width - radius, y);
    shape.quadraticCurveTo(x + width, y, x + width, y + radius);
    shape.lineTo(x + width, y + height - radius);
    shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    shape.lineTo(x + radius, y + height);
    shape.quadraticCurveTo(x, y + height, x, y + height - radius);
    shape.lineTo(x, y + radius);
    shape.quadraticCurveTo(x, y, x + radius, y);

    const extrudeSettings = {
        steps: 1,
        depth,
        bevelEnabled: true,
        bevelThickness: radius * 0.32,
        bevelSize: radius * 0.32,
        bevelSegments: 4,
    };
    const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geom.center();
    return geom;
}

function createIconTexture(draw: (ctx: CanvasRenderingContext2D, s: number) => void): THREE.CanvasTexture {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (ctx) {
        ctx.clearRect(0, 0, size, size);
        ctx.strokeStyle = "#FFFFFF";
        ctx.fillStyle = "#FFFFFF";
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        draw(ctx, size);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
}

const TILES: TileSpec[] = [
    {
        name: "chatgpt",
        x: -1.55,
        y: -0.95,
        z: 1.15,
        size: 1.08,
        rx: -0.18,
        ry: 0.32,
        rz: 0.14,
        color: 0x16181f,
        metalness: 0.45,
        roughness: 0.2,
        phase: 0,
        drawIcon: (ctx, s) => {
            const c = s / 2;
            ctx.lineWidth = 12;
            for (let i = 0; i < 6; i++) {
                ctx.save();
                ctx.translate(c, c);
                ctx.rotate((i * Math.PI) / 3);
                ctx.beginPath();
                ctx.roundRect(-24, -54, 48, 64, 22);
                ctx.stroke();
                ctx.restore();
            }
            ctx.beginPath();
            ctx.arc(c, c, 14, 0, Math.PI * 2);
            ctx.fill();
        },
    },
    {
        name: "star",
        x: 1.55,
        y: -1.0,
        z: 1.05,
        size: 0.92,
        rx: -0.15,
        ry: -0.35,
        rz: -0.16,
        color: 0xd4b483, // champagne gold metallic
        metalness: 0.85,
        roughness: 0.22,
        phase: 1.4,
        drawIcon: (ctx, s) => {
            const c = s / 2;
            ctx.beginPath();
            ctx.moveTo(c, c - 60);
            ctx.quadraticCurveTo(c, c, c + 60, c);
            ctx.quadraticCurveTo(c, c, c, c + 60);
            ctx.quadraticCurveTo(c, c, c - 60, c);
            ctx.quadraticCurveTo(c, c, c, c - 60);
            ctx.fill();
        },
    },
    {
        name: "capcut",
        x: -1.35,
        y: 1.05,
        z: 0.45,
        size: 0.78,
        rx: 0.16,
        ry: 0.28,
        rz: -0.18,
        color: 0x123c42, // teal smoked glass
        metalness: 0.35,
        roughness: 0.18,
        phase: 2.3,
        drawIcon: (ctx, s) => {
            const c = s / 2;
            ctx.lineWidth = 16;
            ctx.beginPath();
            ctx.moveTo(c - 44, c - 36);
            ctx.lineTo(c + 44, c + 36);
            ctx.moveTo(c + 44, c - 36);
            ctx.lineTo(c - 44, c + 36);
            ctx.stroke();
        },
    },
    {
        name: "netflix",
        x: 1.45,
        y: 1.15,
        z: 0.3,
        size: 0.76,
        rx: 0.14,
        ry: -0.25,
        rz: 0.18,
        color: 0x261738, // dark purple glass
        metalness: 0.4,
        roughness: 0.22,
        phase: 3.1,
        drawIcon: (ctx, s) => {
            const c = s / 2;
            ctx.font = "900 120px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("N", c, c + 6);
        },
    },
    {
        name: "spotify",
        x: 2.05,
        y: 0.05,
        z: -0.15,
        size: 0.68,
        rx: 0.08,
        ry: -0.45,
        rz: 0.1,
        color: 0x14161c,
        metalness: 0.4,
        roughness: 0.25,
        phase: 4.2,
        drawIcon: (ctx, s) => {
            const c = s / 2;
            ctx.lineWidth = 14;
            [-24, 0, 24].forEach((dy, idx) => {
                const w = 48 - idx * 8;
                ctx.beginPath();
                ctx.moveTo(c - w, c + dy);
                ctx.quadraticCurveTo(c, c + dy - 16, c + w, c + dy);
                ctx.stroke();
            });
        },
    },
];

export default function Hero3DStage() {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const width = container.clientWidth || 560;
        const height = container.clientHeight || 460;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
        camera.position.set(0, 0.35, 7.2);

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        container.appendChild(renderer.domElement);

        // Studio Lighting
        const ambient = new THREE.AmbientLight(0xffffff, 0.75);
        scene.add(ambient);

        const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
        keyLight.position.set(4, 6, 5);
        keyLight.castShadow = true;
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0xdbeafe, 1.5);
        rimLight.position.set(-5, 3, -3);
        scene.add(rimLight);

        const warmFill = new THREE.PointLight(0xfde68a, 0.9, 12);
        warmFill.position.set(2.5, -2, 3);
        scene.add(warmFill);

        const stageGroup = new THREE.Group();
        scene.add(stageGroup);

        // 1. Dark Wine Glass Pedestal
        const pedestalGeo = new THREE.CylinderGeometry(1.45, 1.65, 0.22, 48);
        const pedestalMat = new THREE.MeshStandardMaterial({
            color: 0x3b0d18,
            metalness: 0.35,
            roughness: 0.15,
        });
        const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
        pedestal.position.set(0, -1.35, -0.2);
        pedestal.receiveShadow = true;
        stageGroup.add(pedestal);

        // 2. Central Hollow Brushed Silver Metallic Cube
        const cubeGroup = new THREE.Group();
        const silverMat = new THREE.MeshStandardMaterial({
            color: 0xd4d7e0,
            metalness: 0.9,
            roughness: 0.24,
        });
        const barThick = 0.24;
        const span = 1.65;
        const half = span / 2;

        const addBar = (w: number, h: number, d: number, x: number, y: number, z: number) => {
            const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), silverMat);
            m.position.set(x, y, z);
            m.castShadow = true;
            cubeGroup.add(m);
        };

        // 12 edges of hollow cube
        [-half, half].forEach((y) => {
            [-half, half].forEach((z) => addBar(span + barThick, barThick, barThick, 0, y, z));
            [-half, half].forEach((x) => addBar(barThick, barThick, span + barThick, x, y, 0));
        });
        [-half, half].forEach((x) => {
            [-half, half].forEach((z) => addBar(barThick, span, barThick, x, 0, z));
        });

        cubeGroup.rotation.set(0.45, 0.72, 0.12);
        cubeGroup.position.set(0, 0.05, 0);
        stageGroup.add(cubeGroup);

        // 3. 5 Floating 3D Rounded Square Tiles with Crisp White Icons
        const tileMeshes: Array<{ mesh: THREE.Group; spec: TileSpec }> = [];
        TILES.forEach((spec) => {
            const tileGroup = new THREE.Group();
            const geom = createRoundedBoxGeometry(spec.size, spec.size, 0.18, 0.16);
            const mat = new THREE.MeshStandardMaterial({
                color: spec.color,
                metalness: spec.metalness,
                roughness: spec.roughness,
            });
            const box = new THREE.Mesh(geom, mat);
            box.castShadow = true;
            tileGroup.add(box);

            const iconTex = createIconTexture(spec.drawIcon);
            const iconGeo = new THREE.PlaneGeometry(spec.size * 0.62, spec.size * 0.62);
            const iconMat = new THREE.MeshBasicMaterial({
                map: iconTex,
                transparent: true,
                depthWrite: false,
            });
            const iconPlane = new THREE.Mesh(iconGeo, iconMat);
            iconPlane.position.z = 0.13;
            tileGroup.add(iconPlane);

            tileGroup.position.set(spec.x, spec.y, spec.z);
            tileGroup.rotation.set(spec.rx, spec.ry, spec.rz);
            stageGroup.add(tileGroup);
            tileMeshes.push({ mesh: tileGroup, spec });
        });

        // Mouse Parallax
        let targetRotX = 0;
        let targetRotY = 0;
        const onMouseMove = (e: MouseEvent) => {
            const rect = container.getBoundingClientRect();
            const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
            const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
            targetRotY = nx * 0.18;
            targetRotX = -ny * 0.14;
        };
        const onMouseLeave = () => {
            targetRotX = 0;
            targetRotY = 0;
        };
        container.addEventListener("mousemove", onMouseMove);
        container.addEventListener("mouseleave", onMouseLeave);

        const onResize = () => {
            if (!container) return;
            const w = container.clientWidth || 560;
            const h = container.clientHeight || 460;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        };
        window.addEventListener("resize", onResize);

        let rafId = 0;
        const clock = new THREE.Clock();
        const animate = () => {
            rafId = requestAnimationFrame(animate);
            const t = clock.getElapsedTime();

            stageGroup.rotation.y += (targetRotY - stageGroup.rotation.y) * 0.06;
            stageGroup.rotation.x += (targetRotX - stageGroup.rotation.x) * 0.06;

            cubeGroup.position.y = 0.05 + Math.sin(t * 1.1) * 0.06;
            cubeGroup.rotation.y = 0.72 + Math.sin(t * 0.45) * 0.08;

            tileMeshes.forEach(({ mesh, spec }) => {
                mesh.position.y = spec.y + Math.sin(t * 1.3 + spec.phase) * 0.09;
                mesh.rotation.z = spec.rz + Math.cos(t * 0.9 + spec.phase) * 0.04;
            });

            renderer.render(scene, camera);
        };
        animate();

        return () => {
            cancelAnimationFrame(rafId);
            container.removeEventListener("mousemove", onMouseMove);
            container.removeEventListener("mouseleave", onMouseLeave);
            window.removeEventListener("resize", onResize);
            renderer.dispose();
            if (renderer.domElement.parentNode === container) {
                container.removeChild(renderer.domElement);
            }
        };
    }, []);

    return <div ref={containerRef} className="w-full h-[380px] sm:h-[460px] cursor-grab active:cursor-grabbing" />;
}
