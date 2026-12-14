import { useEffect, useRef } from "react";

/**
 * Full-screen HTML5 Canvas rendering a subtle ambient neural mesh on the white
 * theme and a directional synaptic-flow transition wave from the mouse click
 * position whenever navigating between pages.
 */
export default function NeuralTransition({ transitionSignal, onMidpoint }) {
  const canvasRef = useRef(null);
  const onMidpointRef = useRef(onMidpoint);
  onMidpointRef.current = onMidpoint;

  const animRef = useRef({
    active: false,
    startTime: 0,
    originX: 0,
    originY: 0,
    midpointFired: false,
    layers: [],
    edges: []
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Ambient floating neurons for subtle white-theme background
    const ambientNodes = Array.from({ length: 34 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: 2 + Math.random() * 1.8
    }));

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    let rafId = 0;
    const DURATION = 860;

    const render = (now) => {
      ctx.clearRect(0, 0, width, height);

      // 1. Subtle Ambient Neural Mesh on white background
      for (let i = 0; i < ambientNodes.length; i++) {
        const n = ambientNodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      }

      const maxDist = Math.min(width, height) * 0.24;
      for (let i = 0; i < ambientNodes.length; i++) {
        for (let j = i + 1; j < ambientNodes.length; j++) {
          const a = ambientNodes[i];
          const b = ambientNodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.085;
            ctx.strokeStyle = `rgba(12, 35, 64, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (const n of ambientNodes) {
        ctx.fillStyle = "rgba(12, 35, 64, 0.14)";
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Active Neural Flow Page Transition
      const state = animRef.current;
      if (state.active) {
        const elapsed = now - state.startTime;
        const progress = Math.min(elapsed / DURATION, 1);

        // White neural veil peaks smoothly at midpoint (0.48)
        const veilAlpha =
          progress < 0.48
            ? (progress / 0.48) * 0.92
            : Math.max(0, (1 - (progress - 0.48) / 0.52) * 0.92);

        if (veilAlpha > 0.01) {
          ctx.fillStyle = `rgba(255, 255, 255, ${veilAlpha})`;
          ctx.fillRect(0, 0, width, height);
        }

        if (!state.midpointFired && progress >= 0.48) {
          state.midpointFired = true;
          onMidpointRef.current?.();
        }

        // Draw layered neural graph and propagating synaptic signals
        const totalLayers = state.layers.length;
        const waveFront = progress * (totalLayers + 0.6);

        for (const edge of state.edges) {
          const { from, to, layerIdx } = edge;
          const local = waveFront - layerIdx;
          if (local <= 0 || local >= 2.2) continue;

          const edgeFade = local < 1 ? local : Math.max(0, 1 - (local - 1) / 1.2);

          // Curved synaptic pathway
          const midX = (from.x + to.x) / 2;
          const midY = (from.y + to.y) / 2 + edge.curve;

          ctx.strokeStyle = `rgba(12, 35, 64, ${0.22 * edgeFade})`;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(from.x, from.y);
          ctx.quadraticCurveTo(midX, midY, to.x, to.y);
          ctx.stroke();

          // Traveling synaptic pulse along the bezier curve
          const t = Math.min(Math.max(local, 0), 1);
          if (t > 0 && t < 1) {
            const inv = 1 - t;
            const px = inv * inv * from.x + 2 * inv * t * midX + t * t * to.x;
            const py = inv * inv * from.y + 2 * inv * t * midY + t * t * to.y;

            ctx.fillStyle = edge.gold
              ? `rgba(200, 138, 46, ${0.95 * edgeFade})`
              : `rgba(2, 132, 199, ${0.9 * edgeFade})`;
            ctx.beginPath();
            ctx.arc(px, py, 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Draw firing neurons
        for (let l = 0; l < totalLayers; l++) {
          const distFromWave = Math.abs(waveFront - l);
          if (distFromWave > 1.6) continue;
          const nodeGlow = Math.max(0, 1 - distFromWave / 1.6);

          for (const node of state.layers[l]) {
            // Outer activation halo
            ctx.fillStyle = `rgba(200, 138, 46, ${0.28 * nodeGlow})`;
            ctx.beginPath();
            ctx.arc(node.x, node.y, 11 * nodeGlow + 3, 0, Math.PI * 2);
            ctx.fill();

            // Core neuron
            ctx.fillStyle = `rgba(12, 35, 64, ${0.85 * nodeGlow})`;
            ctx.beginPath();
            ctx.arc(node.x, node.y, 4.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Expanding ripple ring from exact mouse click point
        if (progress < 0.55) {
          const rProgress = progress / 0.55;
          ctx.strokeStyle = `rgba(200, 138, 46, ${(1 - rProgress) * 0.65})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(state.originX, state.originY, 16 + rProgress * 180, 0, Math.PI * 2);
          ctx.stroke();
        }

        if (progress >= 1) {
          state.active = false;
          canvas.style.zIndex = "1";
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  // Trigger a fresh neural network graph seeded from the click point
  useEffect(() => {
    if (!transitionSignal || transitionSignal.id === 0) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const ox = transitionSignal.x ?? width * 0.25;
    const oy = transitionSignal.y ?? height * 0.5;

    // Layer 0 starts at exact mouse click; rings 1..4 radiate across the screen
    const maxRadius = Math.hypot(
      Math.max(ox, width - ox),
      Math.max(oy, height - oy)
    );
    const layers = [[{ x: ox, y: oy }], [], [], [], []];

    const ringFracs = [0.2, 0.44, 0.72, 1.02];
    ringFracs.forEach((frac, idx) => {
      const r = Math.max(90, maxRadius * frac);
      const count = 8 + idx * 3;
      const offset = Math.random() * Math.PI * 2;
      for (let i = 0; i < count; i++) {
        const angle = offset + (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const px = Math.min(Math.max(ox + Math.cos(angle) * r, 24), width - 24);
        const py = Math.min(Math.max(oy + Math.sin(angle) * r, 24), height - 24);
        layers[idx + 1].push({ x: px, y: py });
      }
    });

    const edges = [];
    for (let l = 0; l < layers.length - 1; l++) {
      const curr = layers[l];
      const next = layers[l + 1];
      curr.forEach((from) => {
        if (l === 0) {
          next.forEach((to, k) => {
            edges.push({
              from,
              to,
              layerIdx: l,
              curve: (Math.random() - 0.5) * 28,
              gold: k % 2 === 0
            });
          });
          return;
        }
        const sorted = [...next]
          .sort(
            (a, b) =>
              Math.hypot(a.x - from.x, a.y - from.y) -
              Math.hypot(b.x - from.x, b.y - from.y)
          )
          .slice(0, 3);
        sorted.forEach((to, k) => {
          edges.push({
            from,
            to,
            layerIdx: l,
            curve: (Math.random() - 0.5) * 32,
            gold: (l + k) % 2 === 0
          });
        });
      });
    }

    if (canvasRef.current) {
      canvasRef.current.style.zIndex = "50";
    }
    animRef.current = {
      active: true,
      startTime: performance.now(),
      originX: ox,
      originY: oy,
      midpointFired: false,
      layers,
      edges
    };
  }, [transitionSignal]);

  return <canvas ref={canvasRef} className="neural-canvas" aria-hidden="true" />;
}
