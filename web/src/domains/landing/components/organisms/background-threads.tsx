'use client';

import { useEffect, useRef } from 'react';
import { useStage } from '../../hooks/use-stage';

const THREADS = 38;
const STEPS = 56;
const FRAME_MS = 30;
const POINTER_RADIUS = 200;

/** Slow threads that lean away from the pointer and carry an orange wave on each change. */
export function BackgroundThreads() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { pulse } = useStage();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = { x: -999, y: -999 };
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;

    const draw = (ms: number) => {
      if (!width) return;
      const time = ms / 1000;
      const scroll = window.scrollY / 900;
      const dim = Math.max(0.5, 1 - scroll * 0.45);
      const wave = (ms - pulse.current) / 1500;
      context.clearRect(0, 0, width, height);
      context.lineWidth = 1;

      for (let i = 0; i < THREADS; i++) {
        const u = (i / (THREADS - 1)) * 2 - 1;
        const xs: number[] = [];
        const ys: number[] = [];
        for (let k = 0; k <= STEPS; k++) {
          const q = k / STEPS;
          const distance = q - 0.56;
          const x = q * width;
          const turn = distance * 2.5 + time * 0.05 + scroll * 1.25;
          let y =
            height * (0.54 + 0.05 * Math.sin(scroll)) +
            u * Math.cos(turn) * height * (0.06 + 0.78 * Math.pow(Math.abs(distance) * 1.7, 1.35)) +
            Math.sin(q * 5 + u * 2.2 + time * 0.22) * height * 0.035;
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const near = (dx * dx + dy * dy) / POINTER_RADIUS ** 2;
          if (near < 1) y += (dy >= 0 ? 1 : -1) * 16 * (1 - near) ** 2;
          xs.push(x);
          ys.push(y);
        }

        const light = 0.5 + 0.5 * Math.sin(u * 2.6 + time * 0.12 + scroll);
        context.strokeStyle = `rgba(150,144,255,${((0.13 + 0.34 * light) * dim).toFixed(3)})`;
        context.beginPath();
        xs.forEach((x, k) => (k ? context.lineTo(x, ys[k]) : context.moveTo(x, ys[k])));
        context.stroke();

        const trail = (head: number, length: number, color: string) => {
          for (let k = Math.max(1, Math.floor(head - length)); k <= Math.min(STEPS, head); k++) {
            context.strokeStyle = `rgba(${color},${((1 - (head - k) / length) * dim).toFixed(3)})`;
            context.beginPath();
            context.moveTo(xs[k - 1], ys[k - 1]);
            context.lineTo(xs[k], ys[k]);
            context.stroke();
          }
        };
        if (i % 5 === 2) {
          trail(((time * (0.045 + (i % 3) * 0.012) + i * 0.173) % 1.25) * STEPS, 6, '214,210,255');
        }
        if (wave > 0 && wave < 1.3 && i % 2 === 0) {
          context.lineWidth = 1.6;
          trail((wave - Math.abs(u) * 0.18) * STEPS * 1.1, 9, '255,90,31');
          context.lineWidth = 1;
        }
      }
    };

    const loop = (time: number) => {
      frame = requestAnimationFrame(loop);
      if (time - last < FRAME_MS || document.hidden) return;
      last = time;
      draw(time);
    };
    const restart = () => {
      cancelAnimationFrame(frame);
      if (reduced.matches) draw(0);
      else frame = requestAnimationFrame(loop);
    };
    const handleResize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(reduced.matches ? 0 : performance.now());
    };
    const handlePointer = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    };

    handleResize();
    restart();
    reduced.addEventListener('change', restart);
    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', handlePointer, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      reduced.removeEventListener('change', restart);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointer);
    };
  }, [pulse]);

  return <canvas ref={canvasRef} className="threads" aria-hidden />;
}
