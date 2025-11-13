"use client";
import { useEffect, useRef, useCallback, useState } from "react";

function createSeededRandom(seed) {
  let t = seed >>> 0;
  return function rand() {
    // xorshift32
    t ^= t << 13;
    t ^= t >>> 17;
    t ^= t << 5;
    return ((t >>> 0) / 4294967295);
  };
}

function drawForest(ctx, width, height, seed) {
  const rand = createSeededRandom(seed);
  ctx.clearRect(0, 0, width, height);

  // Background gradient sky
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#d9f1ff");
  sky.addColorStop(0.5, "#eaf8ff");
  sky.addColorStop(1, "#f7fff4");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Sunlight glow
  const cx = width * 0.75;
  const cy = height * 0.2;
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height) * 0.7);
  grad.addColorStop(0, "rgba(255,240,180,0.55)");
  grad.addColorStop(1, "rgba(255,240,180,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Layered hills for depth
  const hillColors = [
    "#bfe3c0",
    "#9bd2a5",
    "#76c18b",
    "#53a874",
  ];
  hillColors.forEach((color, idx) => {
    const yBase = height * (0.55 + idx * 0.08);
    ctx.beginPath();
    ctx.moveTo(0, yBase);
    const waves = 6;
    for (let i = 0; i <= waves; i++) {
      const x = (i / waves) * width;
      const y = yBase + Math.sin(i + rand() * 2 * Math.PI) * (20 + idx * 8);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.7;
    ctx.fill();
    ctx.globalAlpha = 1;
  });

  // Utility to draw a pretty tree
  function drawPrettyTree(x, baseY, scale) {
    // trunk
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);
    ctx.fillStyle = "#6d4c41";
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(6, 0);
    ctx.lineTo(4, -60);
    ctx.lineTo(-4, -60);
    ctx.closePath();
    ctx.fill();

    // canopy layers
    for (let i = 0; i < 3; i++) {
      const y = -60 - i * 20;
      const r = 36 - i * 8 + rand() * 3;
      const g = ctx.createRadialGradient(0, y, r * 0.2, 0, y, r);
      g.addColorStop(0, "#e9f9e8");
      g.addColorStop(1, "#2e7d32");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // small sparkle leaves
    for (let i = 0; i < 20; i++) {
      const ang = rand() * Math.PI * 2;
      const r = 20 + rand() * 30;
      const px = Math.cos(ang) * r * 0.7;
      const py = -70 + Math.sin(ang) * r * 0.5;
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.fillRect(px, py, 2, 2);
    }
    ctx.restore();
  }

  // Utility to draw an intentionally ugly tree
  function drawUglyTree(x, baseY, scale) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);

    // crooked trunk
    ctx.strokeStyle = "#3e2723";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    const segments = 6;
    for (let i = 1; i <= segments; i++) {
      const jitterX = (rand() - 0.5) * 16;
      const jitterY = -10 - i * 10;
      ctx.lineTo(jitterX, jitterY);
    }
    ctx.stroke();

    // jagged, mismatched canopy blobs
    const clrs = ["#b71c1c", "#ff6f00", "#4a148c", "#1a237e"]; // deliberately clashing
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = clrs[(i + Math.floor(rand() * clrs.length)) % clrs.length];
      ctx.beginPath();
      let cx = (rand() - 0.5) * 20;
      let cy = -70 - i * 12;
      ctx.moveTo(cx, cy);
      const spikes = 7 + Math.floor(rand() * 5);
      for (let s = 0; s < spikes; s++) {
        const ang = (s / spikes) * Math.PI * 2;
        const r1 = 28 + rand() * 12;
        const r2 = 10 + rand() * 10;
        const rx = cx + Math.cos(ang) * r1;
        const ry = cy + Math.sin(ang) * r2;
        ctx.lineTo(rx, ry);
      }
      ctx.closePath();
      ctx.globalAlpha = 0.8;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // fallen, scraggly leaves
    for (let i = 0; i < 30; i++) {
      ctx.fillStyle = clrs[Math.floor(rand() * clrs.length)];
      const px = (rand() - 0.5) * 90;
      const py = 4 + rand() * 14;
      ctx.fillRect(px, py, 2 + rand() * 3, 1 + rand() * 2);
    }

    // weird fruit
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = "#000";
      const px = (rand() - 0.5) * 40;
      const py = -60 - rand() * 30;
      ctx.beginPath();
      ctx.arc(px, py, 2 + rand() * 2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // scatter pretty trees
  const baseY = height * 0.78;
  const countPretty = Math.max(8, Math.floor(width / 120));
  for (let i = 0; i < countPretty; i++) {
    const x = (i + 0.3 + rand() * 0.4) * (width / countPretty);
    const s = 0.9 + rand() * 0.5;
    drawPrettyTree(x, baseY + (rand() - 0.5) * 10, s);
  }

  // add 2-3 prominently ugly trees in foreground
  const uglyCount = 2 + Math.floor(rand() * 2);
  for (let i = 0; i < uglyCount; i++) {
    const x = width * (0.2 + 0.6 * rand());
    const s = 1.4 + rand() * 0.6;
    drawUglyTree(x, baseY + 6, s);
  }

  // foreground grass highlights
  const grass = ctx.createLinearGradient(0, baseY, 0, height);
  grass.addColorStop(0, "rgba(120,200,120,0.0)");
  grass.addColorStop(1, "rgba(80,160,80,0.35)");
  ctx.fillStyle = grass;
  ctx.fillRect(0, baseY - 10, width, height - baseY + 10);

  // Title
  ctx.fillStyle = "#1b5e20";
  ctx.font = `600 ${Math.max(18, Math.floor(width * 0.02))}px ui-sans-serif, system-ui, -apple-system`;
  ctx.textAlign = "left";
  ctx.fillText("Ugly Trees in a Beautiful Forest", 24, 40);
}

export default function Page() {
  const canvasRef = useRef(null);
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));

  const resizeAndDraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.floor(canvas.clientWidth * dpr);
    const height = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);
    drawForest(ctx, canvas.clientWidth, canvas.clientHeight, seed);
  }, [seed]);

  useEffect(() => {
    resizeAndDraw();
    window.addEventListener("resize", resizeAndDraw);
    return () => window.removeEventListener("resize", resizeAndDraw);
  }, [resizeAndDraw]);

  return (
    <main className="container">
      <div className="header">
        <button
          className="btn"
          onClick={() => setSeed(Math.floor(Math.random() * 1e9))}
          aria-label="Regenerate forest"
        >
          Regenerate Scene
        </button>
        <a className="link" href="https://vercel.com" target="_blank" rel="noreferrer">Deploy on Vercel</a>
      </div>
      <div className="canvas-wrap">
        <canvas ref={canvasRef} className="canvas" />
      </div>
      <footer className="footer">An ugly trees in a beautiful forest</footer>
    </main>
  );
}
