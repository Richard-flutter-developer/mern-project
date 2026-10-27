import React, { useEffect, useRef } from 'react';
import { CANVAS_BASE_WIDTH, CANVAS_BASE_HEIGHT, PORTRAIT_DOTS } from '../data/portraitHalftoneData';

/**
 * CustomPaintPortrait
 * Code-driven procedural Diamond Halftone Custom Painter component.
 * Paints the 45-degree diamond halftone portrait of the uploaded photo directly onto an HTML5 Canvas.
 * Includes interactive magnetic cursor repulsion and ambient dispersion particles.
 */
export const CustomPaintPortrait = ({ className = '' }) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);

  // Mouse tracking state for interactive custom paint
  const mouseRef = useRef({
    x: -9999,
    y: -9999,
    targetX: -9999,
    targetY: -9999,
    isOver: false,
    hoverIntensity: 0,
  });

  // Floating ambient dispersion particles
  const particlesRef = useRef([]);

  useEffect(() => {
    // Initialize 45 floating dispersion diamond particles around the portrait edges
    const particles = [];
    for (let i = 0; i < 48; i++) {
      particles.push({
        // Position scattered around top-right, left, and perimeter
        x: Math.random() * CANVAS_BASE_WIDTH,
        y: Math.random() * CANVAS_BASE_HEIGHT,
        baseR: 1.2 + Math.random() * 2.8,
        speedX: (Math.random() - 0.5) * 0.4,
        speedY: (Math.random() - 0.5) * 0.35,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.25 + Math.random() * 0.55,
      });
    }
    particlesRef.current = particles;
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;

    const handleResize = () => {
      const rect = container.getBoundingClientRect();
      width = rect.width;
      height = rect.height;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    handleResize();

    let lastTime = performance.now();

    const render = (currentTime) => {
      const dt = Math.min((currentTime - lastTime) / 1000, 0.1);
      lastTime = currentTime;

      // Smooth mouse interpolation
      const m = mouseRef.current;
      m.x += (m.targetX - m.x) * 0.15;
      m.y += (m.targetY - m.y) * 0.15;
      const targetIntensity = m.isOver ? 1 : 0;
      m.hoverIntensity += (targetIntensity - m.hoverIntensity) * 0.08;

      // Clear canvas with pure white
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);

      if (width <= 0 || height <= 0) {
        animFrameRef.current = requestAnimationFrame(render);
        return;
      }

      // Compute framing and scale (preserve aspect ratio)
      const scaleX = (width * 0.92) / CANVAS_BASE_WIDTH;
      const scaleY = (height * 0.96) / CANVAS_BASE_HEIGHT;
      const scale = Math.min(scaleX, scaleY);

      const drawWidth = CANVAS_BASE_WIDTH * scale;
      const drawHeight = CANVAS_BASE_HEIGHT * scale;
      const offsetX = (width - drawWidth) / 2;
      // Anchor suit cleanly to bottom edge of screen for editorial framing
      const offsetY = height - drawHeight;

      const mouseCanvasX = m.x;
      const mouseCanvasY = m.y;
      const repelRadius = 140;

      // 1. Draw Core Portrait Diamond Halftone Lattice
      ctx.fillStyle = '#0e121b'; // Deep suit navy-black

      const totalDots = PORTRAIT_DOTS.length;
      for (let i = 0; i < totalDots; i++) {
        const dot = PORTRAIT_DOTS[i];
        const baseX = dot[0];
        const baseY = dot[1];
        const baseRadius = dot[2];

        let px = offsetX + baseX * scale;
        let py = offsetY + baseY * scale;
        let r = baseRadius * scale;

        // Interactive mouse magnetic reaction (repulsion & pulse)
        if (m.hoverIntensity > 0.01) {
          const dx = px - mouseCanvasX;
          const dy = py - mouseCanvasY;
          const distSq = dx * dx + dy * dy;

          if (distSq < repelRadius * repelRadius) {
            const dist = Math.sqrt(distSq);
            const normDist = 1 - dist / repelRadius;
            const push = normDist * normDist * 16 * m.hoverIntensity;
            const angle = Math.atan2(dy, dx);
            px += Math.cos(angle) * push;
            py += Math.sin(angle) * push;
            r *= 1 + normDist * 0.25 * m.hoverIntensity;
          }
        }

        // 45-degree Diamond: (x, y-r), (x+r, y), (x, y+r), (x-r, y)
        ctx.beginPath();
        ctx.moveTo(px, py - r);
        ctx.lineTo(px + r, py);
        ctx.lineTo(px, py + r);
        ctx.lineTo(px - r, py);
        ctx.closePath();
        ctx.fill();
      }

      // 2. Draw Floating Ambient Dispersion Particles
      const particles = particlesRef.current;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.speedX;
        p.y += p.speedY;
        p.phase += dt * 1.5;

        // Wrap around bounds
        if (p.x < 0) p.x = CANVAS_BASE_WIDTH;
        if (p.x > CANVAS_BASE_WIDTH) p.x = 0;
        if (p.y < 0) p.y = CANVAS_BASE_HEIGHT;
        if (p.y > CANVAS_BASE_HEIGHT) p.y = 0;

        const pulse = 1 + Math.sin(p.phase) * 0.2;
        const px = offsetX + p.x * scale;
        const py = offsetY + p.y * scale;
        const pr = p.baseR * scale * pulse;

        ctx.fillStyle = `rgba(16, 20, 32, ${p.opacity.toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(px, py - pr);
        ctx.lineTo(px + pr, py);
        ctx.lineTo(px, py + pr);
        ctx.lineTo(px - pr, py);
        ctx.closePath();
        ctx.fill();
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current.targetX = e.clientX - rect.left;
      mouseRef.current.targetY = e.clientY - rect.top;
      mouseRef.current.isOver = true;
    };

    const handleMouseLeave = () => {
      mouseRef.current.isOver = false;
      mouseRef.current.targetX = -9999;
      mouseRef.current.targetY = -9999;
    };

    container.addEventListener('mousemove', handleMouseMove);
    container.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      resizeObserver.disconnect();
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden bg-white select-none ${className}`}
      title="Code Custom Paint: Procedural Diamond Halftone Portrait"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block w-full h-full cursor-crosshair"
      />
    </div>
  );
};

export default CustomPaintPortrait;
