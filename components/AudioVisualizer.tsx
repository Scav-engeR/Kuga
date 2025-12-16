import React, { useEffect, useRef } from 'react';

export const AudioVisualizer: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let hue = 0;

    const resize = () => {
      canvas.width = canvas.parentElement?.clientWidth || 300;
      canvas.height = canvas.parentElement?.clientHeight || 200;
    };
    resize();
    window.addEventListener('resize', resize);

    const bars = 64;
    
    const draw = () => {
      ctx.fillStyle = 'rgba(5, 5, 16, 0.2)'; // fade effect
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const width = canvas.width / bars;
      
      for (let i = 0; i < bars; i++) {
        // Pseudo-random height based on time and index for "dummy" visualization
        const t = Date.now() * 0.002;
        const h = Math.abs(Math.sin(t + i * 0.2) * Math.cos(t * 0.5 + i * 0.1)) * canvas.height * 0.8;
        
        const x = i * width;
        const y = (canvas.height - h) / 2;

        ctx.fillStyle = `hsl(${(hue + i * 5) % 360}, 100%, 50%)`;
        ctx.fillRect(x, y, width - 2, h);
        
        // Mirror reflection
        ctx.fillStyle = `hsla(${(hue + i * 5) % 360}, 100%, 50%, 0.2)`;
        ctx.fillRect(x, y + h, width - 2, h * 0.5);
      }
      
      hue += 1;
      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div className="absolute inset-0 z-0 overflow-hidden rounded-xl">
      <canvas ref={canvasRef} className="w-full h-full opacity-60 mix-blend-screen" />
      <div className="absolute inset-0 bg-gradient-to-t from-cyber-black via-transparent to-transparent"></div>
    </div>
  );
};