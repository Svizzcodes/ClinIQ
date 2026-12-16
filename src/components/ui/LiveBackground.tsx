import React, { useRef, useEffect, useState } from 'react';

/**
 * Dynamic, theme-aware live wallpaper combining an animated multi-layered
 * aurora gradient backdrop with an interactive pointer-reactive constellation canvas.
 */
const LiveBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  );

  // Watch <html> class changes so theme toggling updates canvas & gradient immediately
  useEffect(() => {
    const root = document.documentElement;
    const syncTheme = () => setIsDark(root.classList.contains('dark'));
    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let particles: Particle[] = [];
    let animationFrameId = 0;
    const mouse = { x: -9999, y: -9999 };

    class Particle {
      x: number;
      y: number;
      size: number;
      baseX: number;
      baseY: number;
      density: number;
      color: string;
      driftX: number;
      driftY: number;

      constructor(x: number, y: number, color: string) {
        this.x = x;
        this.y = y;
        this.baseX = x;
        this.baseY = y;
        this.size = Math.random() * 2 + 1.1;
        this.density = Math.random() * 14 + 2;
        this.color = color;
        this.driftX = (Math.random() - 0.5) * 0.35;
        this.driftY = (Math.random() - 0.5) * 0.35;
      }

      draw() {
        if (!ctx) return;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
      }

      update() {
        this.baseX += this.driftX;
        this.baseY += this.driftY;

        if (this.baseX < 0) this.baseX = canvas!.width;
        if (this.baseX > canvas!.width) this.baseX = 0;
        if (this.baseY < 0) this.baseY = canvas!.height;
        if (this.baseY > canvas!.height) this.baseY = 0;

        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy) || 1;
        const maxDistance = 140;

        if (distance < maxDistance) {
          const force = (maxDistance - distance) / maxDistance;
          this.x -= (dx / distance) * force * this.density * 0.65;
          this.y -= (dy / distance) * force * this.density * 0.65;
        } else {
          this.x -= (this.x - this.baseX) / 18;
          this.y -= (this.y - this.baseY) / 18;
        }
      }
    }

    const initParticles = () => {
      particles = [];
      const count = Math.min(95, Math.max(35, Math.floor((canvas.width * canvas.height) / 14000)));
      const palette = isDark
        ? [
            'rgba(52, 211, 153, 0.55)',
            'rgba(45, 212, 191, 0.5)',
            'rgba(56, 189, 248, 0.45)',
          ]
        : [
            'rgba(13, 148, 136, 0.42)',
            'rgba(5, 150, 105, 0.38)',
            'rgba(2, 132, 199, 0.34)',
          ];

      for (let i = 0; i < count; i++) {
        particles.push(
          new Particle(
            Math.random() * canvas.width,
            Math.random() * canvas.height,
            palette[i % palette.length]
          )
        );
      }
    };

    const connect = () => {
      const threshold = 135 * 135;
      for (let a = 0; a < particles.length; a++) {
        for (let b = a + 1; b < particles.length; b++) {
          const dx = particles[a].x - particles[b].x;
          const dy = particles[a].y - particles[b].y;
          const distSq = dx * dx + dy * dy;

          if (distSq < threshold) {
            const alpha = (1 - distSq / threshold) * (isDark ? 0.22 : 0.16);
            ctx.strokeStyle = isDark
              ? `rgba(45, 212, 191, ${alpha})`
              : `rgba(13, 148, 136, ${alpha})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(particles[a].x, particles[a].y);
            ctx.lineTo(particles[b].x, particles[b].y);
            ctx.stroke();
          }
        }
      }
    };

    const renderStatic = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) p.draw();
      connect();
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.update();
        p.draw();
      }
      connect();
      animationFrameId = requestAnimationFrame(animate);
    };

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
      if (prefersReducedMotion) renderStatic();
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    resizeCanvas();
    if (!prefersReducedMotion) {
      animate();
    }

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [isDark]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none -z-10 overflow-hidden transition-colors duration-500"
      style={{
        background: isDark
          ? 'linear-gradient(135deg, #030d0a 0%, #061c17 48%, #071923 100%)'
          : 'linear-gradient(135deg, #f3faf7 0%, #e4f3ee 48%, #e8f1fb 100%)',
      }}
    >
      {/* Dynamic luminous aurora layers */}
      <div
        className="animate-aurora-1 absolute -top-[18%] -left-[12%] w-[58vw] h-[58vw] max-w-[780px] max-h-[780px] rounded-full blur-3xl"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(16, 185, 129, 0.18) 0%, rgba(16, 185, 129, 0) 70%)'
            : 'radial-gradient(circle, rgba(16, 185, 129, 0.18) 0%, rgba(16, 185, 129, 0) 70%)',
        }}
      />
      <div
        className="animate-aurora-2 absolute -bottom-[20%] -right-[10%] w-[60vw] h-[60vw] max-w-[820px] max-h-[820px] rounded-full blur-3xl"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(14, 165, 233, 0.16) 0%, rgba(14, 165, 233, 0) 70%)'
            : 'radial-gradient(circle, rgba(14, 165, 233, 0.16) 0%, rgba(14, 165, 233, 0) 70%)',
        }}
      />
      <div
        className="animate-pulse-soft absolute top-[35%] left-[42%] w-[40vw] h-[40vw] max-w-[560px] max-h-[560px] rounded-full blur-3xl"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(20, 184, 166, 0.12) 0%, rgba(20, 184, 166, 0) 70%)'
            : 'radial-gradient(circle, rgba(20, 184, 166, 0.12) 0%, rgba(20, 184, 166, 0) 70%)',
        }}
      />

      {/* Subtle biomedical grid texture */}
      <div
        className="absolute inset-0 opacity-[0.04] dark:opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};

export default LiveBackground;
