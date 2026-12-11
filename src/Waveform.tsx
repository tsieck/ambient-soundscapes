import { useEffect, useRef } from 'react';
import type { AmbientEngine } from './audio';

/** Draw a quiet ribbon at rest, then let the spectrum shape its folds. */
export default function Waveform({ engine, playing, seed }: {
  engine: AmbientEngine | null;
  playing: boolean;
  seed: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const analyser = engine?.getAnalyser();
    const levels = new Uint8Array(analyser?.frequencyBinCount ?? 0);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let last = 0;
    let phase = (seed % 127) / 20;
    let width = 0;
    let height = 0;

    function draw(time: number) {
      if (!ctx) return;
      const live = playing && analyser && !reduced.matches;
      if (live) {
        frame = requestAnimationFrame(draw);
        if (time - last < 40 && last) return;
        analyser.getByteFrequencyData(levels);
        if (last) phase += Math.min(100, time - last) * .0012;
      }
      last = time;
      ctx.clearRect(0, 0, width, height);
      const reach = width / 2 - height * .63;
      for (const side of [-1, 1]) {
        const edge = side === 1 ? width : 0;
        const ink = ctx.createLinearGradient(edge, 0, edge - side * reach, 0);
        ink.addColorStop(0, 'rgba(255,246,228,0)');
        ink.addColorStop(.48, 'rgba(255,246,228,.9)');
        ink.addColorStop(1, 'rgba(255,246,228,.45)');
        ctx.strokeStyle = ink;
        for (let i = 0; i < 8; i++) {
          ctx.beginPath();
          ctx.lineWidth = i === 0 ? 1.15 : .75;
          ctx.globalAlpha = i === 0 ? .92 : .48;
          for (let x = 0; x <= reach; x += 1) {
            const t = x / reach;
            const envelope = Math.sin(t * Math.PI) * (.32 + t);
            const angle = t * 13 + phase + side * .8;
            const wave = Math.sin(angle + i * .36) * .7 + Math.cos(angle * 1.52 - i * .11) * .3;
            const bin = (1 - t) * 14;
            const index = Math.floor(bin);
            const amplitude = live ? (levels[index] + (bin - index) * (levels[index + 1] - levels[index])) / 255 : 0;
            ctx.lineTo(edge - side * x, height * (.5 + envelope * wave * (.26 + amplitude * .21)));
          }
          ctx.stroke();
        }
      }
    }
    function refresh() {
      if (!canvas || !ctx) return;
      cancelAnimationFrame(frame);
      last = 0;
      if (document.hidden) return;
      const ratio = Math.min(window.devicePixelRatio, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(performance.now());
    }
    const observer = new ResizeObserver(refresh);
    observer.observe(canvas);
    document.addEventListener('visibilitychange', refresh);
    reduced.addEventListener('change', refresh);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      reduced.removeEventListener('change', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [engine, playing, seed]);

  return <canvas ref={ref} className="waveform" aria-hidden="true" />;
}
