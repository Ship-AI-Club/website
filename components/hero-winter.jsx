"use client";

import { useEffect, useRef } from "react";

function drawCrystal(ctx, x, y, r, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.lineWidth = r > 6.5 ? 1.15 : 0.9;
  ctx.lineCap = "square";

  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    const b = r * 0.6;
    const twig = r * 0.28;
    ctx.moveTo(0, -b);
    ctx.lineTo(-twig, -(b + twig * 0.72));
    ctx.moveTo(0, -b);
    ctx.lineTo(twig, -(b + twig * 0.72));
    ctx.stroke();
    ctx.rotate(Math.PI / 3);
  }
  ctx.restore();
}

function makeParticle(w, h, randomY) {
  const roll = Math.random();
  const kind = roll > 0.86 ? "crystal" : roll > 0.62 ? "mid" : "far";
  const depth =
    kind === "crystal" ? 0.85 + Math.random() * 0.35 :
    kind === "mid" ? 0.45 + Math.random() * 0.3 :
    0.18 + Math.random() * 0.24;

  return {
    kind,
    depth,
    crimson: Math.random() < 0.1,
    x: Math.random() * w,
    y: randomY ? Math.random() * h : -20 - Math.random() * 24,
    r:
      kind === "crystal" ? 5.8 + Math.random() * 4.6 :
      kind === "mid" ? 1.8 + Math.random() * 1.4 :
      1.0 + Math.random() * 1.0,
    vy: (15 + depth * 31) * (0.85 + Math.random() * 0.3),
    vx: 3.5 + depth * 7.2,
    swayAmp: 8 + depth * 17,
    swayFreq: 0.36 + Math.random() * 0.44,
    phase: Math.random() * Math.PI * 2,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() < 0.5 ? -1 : 1) * (0.12 + Math.random() * 0.2),
    alpha:
      kind === "crystal" ? 0.45 + Math.random() * 0.34 :
      kind === "mid" ? 0.3 + Math.random() * 0.28 :
      0.18 + Math.random() * 0.22,
  };
}

const FESTOON_PALETTE = [
  { core: "#FFF0D6", halo: "rgba(232, 193, 110, 0.42)" },
  { core: "#F27966", halo: "rgba(220, 84, 62, 0.42)" },
  { core: "#FBF7EC", halo: "rgba(236, 230, 211, 0.34)" },
  { core: "#7BC9A8", halo: "rgba(79, 179, 138, 0.36)" },
];

export function HeroWinterAtmosphere() {
  const snowRef = useRef(null);
  const festoonRef = useRef(null);

  useEffect(() => {
    const snow = snowRef.current;
    const festoon = festoonRef.current;
    if (!snow || !festoon) return;
    const sctx = snow.getContext("2d");
    const fctx = festoon.getContext("2d");
    if (!sctx || !fctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let sW = 0;
    let sH = 0;
    let fW = 0;
    let fH = 0;
    let dpr = 1;
    let particles = [];
    let raf = 0;
    let lastTs = 0;
    let elapsed = 0;
    let visible = true;
    let disposed = false;

    const quietZone = (x, y) => {
      const cx = sW * 0.5;
      const cy = 248;
      const rx = Math.min(430, sW * 0.38);
      const ry = 195;
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
      if (d >= 1.28) return 1;
      if (d <= 0.66) return 0.12;
      const t = (d - 0.66) / 0.62;
      return 0.12 + t * t * (3 - 2 * t) * 0.88;
    };

    const drawSnow = (dt) => {
      if (!sW || !sH) return;
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sctx.clearRect(0, 0, sW, sH);

      for (const p of particles) {
        if (dt > 0) {
          p.y += p.vy * dt;
          p.x += (p.vx + Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp) * dt;
          p.angle += p.spin * dt;
          if (p.y > sH + 20) {
            p.y = -18;
            p.x = Math.random() * sW;
          }
          if (p.x > sW + 24) p.x = -24;
          if (p.x < -24) p.x = sW + 24;
        }

        const q = quietZone(p.x, p.y);
        const a = Math.min(0.86, p.alpha * q);
        if (a < 0.02) continue;

        const rgb = p.crimson ? "220, 84, 62" : "236, 230, 211";
        const col = `rgba(${rgb}, ${a.toFixed(3)})`;
        sctx.fillStyle = col;
        sctx.strokeStyle = col;

        if (p.kind === "crystal") {
          drawCrystal(sctx, p.x, p.y, p.r, p.angle);
        } else {
          sctx.beginPath();
          sctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          sctx.fill();
        }
      }
    };

    const drawFestoon = () => {
      if (!fW || !fH) return;
      fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fctx.clearRect(0, 0, fW, fH);

      const spanCount = Math.max(3, Math.round(fW / 240));
      const spanW = fW / spanCount;
      const sag = 15;

      fctx.beginPath();
      for (let s = 0; s < spanCount; s++) {
        const x0 = s * spanW;
        const x1 = (s + 1) * spanW;
        const xm = (x0 + x1) * 0.5;
        if (s === 0) fctx.moveTo(x0, 2);
        fctx.quadraticCurveTo(xm, 2 + sag * 2, x1, 2);
      }
      fctx.strokeStyle = "rgba(236, 230, 211, 0.25)";
      fctx.lineWidth = 1;
      fctx.stroke();

      const spacing = 46;
      const totalBulbs = Math.floor(fW / spacing);
      for (let i = 0; i <= totalBulbs; i++) {
        const x = i * spacing + 22;
        if (x > fW - 12) continue;
        const local = (x % spanW) / spanW;
        const yWire = 2 + 4 * sag * local * (1 - local);
        const yBulb = yWire + 5.5;
        const spec = FESTOON_PALETTE[i % FESTOON_PALETTE.length];
        const breathe = reduce ? 0.9 : 0.78 + 0.22 * Math.sin(elapsed * 1.15 + i * 1.37);

        fctx.fillStyle = "rgba(236, 230, 211, 0.44)";
        fctx.fillRect(x - 1.4, yWire - 0.5, 2.8, 3.2);

        const haloR = 12 * breathe;
        const grad = fctx.createRadialGradient(x, yBulb, 0.5, x, yBulb, haloR);
        grad.addColorStop(0, spec.halo);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        fctx.fillStyle = grad;
        fctx.beginPath();
        fctx.arc(x, yBulb, haloR, 0, Math.PI * 2);
        fctx.fill();

        fctx.fillStyle = spec.core;
        fctx.globalAlpha = 0.76 + 0.24 * breathe;
        fctx.beginPath();
        fctx.ellipse(x, yBulb, 2.5, 3.3, 0, 0, Math.PI * 2);
        fctx.fill();
        fctx.globalAlpha = 1;
      }
    };

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const sr = snow.getBoundingClientRect();
      if (sr.width && sr.height) {
        sW = sr.width;
        sH = sr.height;
        snow.width = Math.round(sW * dpr);
        snow.height = Math.round(sH * dpr);
        const target = Math.max(44, Math.min(110, Math.round((sW * sH) / 14500)));
        particles = Array.from({ length: target }, () => makeParticle(sW, sH, true));
      }
      const fr = festoon.getBoundingClientRect();
      if (fr.width && fr.height) {
        fW = fr.width;
        fH = fr.height;
        festoon.width = Math.round(fW * dpr);
        festoon.height = Math.round(fH * dpr);
      }
      drawSnow(0);
      drawFestoon();
    };

    const loop = (ts) => {
      if (disposed) return;
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) {
        lastTs = ts;
        return;
      }
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0;
      lastTs = ts;
      elapsed += dt;
      drawSnow(dt);
      drawFestoon();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(snow);
    ro.observe(festoon);
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
      },
      { rootMargin: "100px" }
    );
    io.observe(snow);

    resize();
    const idle = window.requestIdleCallback ?? ((cb) => window.setTimeout(cb, 250));
    const cancelIdle = window.cancelIdleCallback ?? window.clearTimeout;
    const handle = idle(() => {
      if (!disposed && !reduce) raf = requestAnimationFrame(loop);
    });

    return () => {
      disposed = true;
      cancelIdle(handle);
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <>
      <canvas ref={snowRef} className="home-winter-snow" aria-hidden="true" />
      <div className="home-winter-festoon-wrap" aria-hidden="true">
        <canvas ref={festoonRef} className="home-winter-festoon" />
      </div>
    </>
  );
}

const LANTERN_COLORS = [
  { core: "#F2C974", halo: "rgba(232, 185, 92, 0.34)" },
  { core: "#E2644F", halo: "rgba(220, 84, 62, 0.34)" },
  { core: "#F9F1DF", halo: "rgba(236, 230, 211, 0.28)" },
];

export function SlipwayLanterns() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0;
    let Hc = 0;
    let dpr = 1;
    let raf = 0;
    let lastTs = 0;
    let t = 0;
    let visible = true;
    let disposed = false;

    const draw = () => {
      if (!W || !Hc) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, Hc);

      // Exact coordinate parity with components/scene.jsx ("slipway")
      const fw = W < 600 ? 760 : 1200;
      const k = fw / W;
      const H = Hc * k;
      const hz = H * 0.6;
      const toX = (sx) => sx / k;
      const toY = (sy) => sy / k;

      const anchors = [
        [84, hz - 110],
        [204, hz - 110],
        [278, hz - 124],
        [324, hz - 110],
        [444, hz - 110],
        [500, hz - 46],
      ];

      ctx.strokeStyle = "rgba(236, 230, 211, 0.24)";
      ctx.lineWidth = 1;

      for (let s = 0; s < anchors.length - 1; s++) {
        const [ax0, ay0] = anchors[s];
        const [ax1, ay1] = anchors[s + 1];
        const x0 = toX(ax0);
        const y0 = toY(ay0);
        const x1 = toX(ax1);
        const y1 = toY(ay1);
        const xm = (x0 + x1) * 0.5;
        const ym = (y0 + y1) * 0.5 + (s === 4 ? 13 : 8);

        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(xm, ym, x1, y1);
        ctx.stroke();

        const n = s === 1 || s === 2 ? 3 : 4;
        for (let b = 1; b <= n; b++) {
          const u = b / (n + 1);
          const bx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * xm + u * u * x1;
          const by = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * ym + u * u * y1;
          const c = LANTERN_COLORS[(s * 4 + b) % LANTERN_COLORS.length];
          const pulse = reduce ? 0.85 : 0.78 + 0.22 * Math.sin(t * 1.2 + s * 2 + b * 1.1);

          // Restrained ~65% intensity so it delights on scroll without fighting the departure board
          const rHalo = 8.5 * pulse;
          const g = ctx.createRadialGradient(bx, by, 0.4, bx, by, rHalo);
          g.addColorStop(0, c.halo);
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(bx, by, rHalo, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = c.core;
          ctx.globalAlpha = 0.65 * pulse;
          ctx.beginPath();
          ctx.arc(bx, by, 1.9, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width;
      Hc = r.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(Hc * dpr);
      draw();
    };

    const loop = (ts) => {
      if (disposed) return;
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) {
        lastTs = ts;
        return;
      }
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0;
      lastTs = ts;
      t += dt;
      draw();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
      },
      { rootMargin: "80px" }
    );
    io.observe(canvas);

    resize();
    const idle = window.requestIdleCallback ?? ((cb) => window.setTimeout(cb, 300));
    const cancelIdle = window.cancelIdleCallback ?? window.clearTimeout;
    const handle = idle(() => {
      if (!disposed && !reduce) raf = requestAnimationFrame(loop);
    });

    return () => {
      disposed = true;
      cancelIdle(handle);
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="home-winter-lanterns" aria-hidden="true" />;
}
