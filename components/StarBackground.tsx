import React, { useEffect, useRef } from 'react';

const StarBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    interface Star {
      x: number;
      y: number;
      radius: number;
      baseAlpha: number;
      alpha: number;
      speed: number;
      parallax: number;
      twinkleSpeed: number;
      twinklePhase: number;
    }

    interface ShootingStar {
      x: number;
      y: number;
      length: number;
      speed: number;
      angle: number;
      life: number;
      maxLife: number;
    }

    const stars: Star[] = [];
    const starCount = 200;
    let shootingStars: ShootingStar[] = [];

    // Initialize Stars
    for (let i = 0; i < starCount; i++) {
      const depth = Math.random(); // 0 = far, 1 = near
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.5 + (depth * 0.5),
        baseAlpha: Math.random() * 0.6 + 0.2,
        alpha: 0, // Initial alpha (will be set in render)
        speed: Math.random() * 0.05,
        parallax: depth * 0.2,
        twinkleSpeed: Math.random() * 0.05 + 0.01,
        twinklePhase: Math.random() * Math.PI * 2
      });
    }

    let animationFrameId: number;
    let time = 0;

    const spawnShootingStar = () => {
      // Spawn from top or left
      const startX = Math.random() * width;
      const startY = Math.random() * (height * 0.3); // Top 30%
      
      shootingStars.push({
        x: startX,
        y: startY,
        length: Math.random() * 80 + 20,
        speed: Math.random() * 10 + 15,
        angle: Math.PI / 4, // 45 degrees
        life: 0,
        maxLife: 100
      });
    };

    const render = () => {
      time++;
      ctx.clearRect(0, 0, width, height);
      
      // Deep space gradient
      const gradient = ctx.createLinearGradient(0, 0, 0, height);
      gradient.addColorStop(0, '#020617'); // slate-950
      gradient.addColorStop(1, '#0f172a'); // slate-900
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      const scrollY = window.scrollY;

      // Draw Static Stars
      stars.forEach(star => {
        // Calculate visual Y position
        let visualY = (star.y - (scrollY * star.parallax));
        visualY = ((visualY % height) + height) % height;

        // Twinkle Logic: Sine wave based on time and random phase
        star.twinklePhase += star.twinkleSpeed;
        const twinkleFactor = Math.sin(star.twinklePhase) * 0.5 + 0.5; // 0 to 1
        star.alpha = star.baseAlpha * (0.5 + twinkleFactor * 0.5);

        ctx.beginPath();
        ctx.arc(star.x, visualY, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
        ctx.fill();
        
        // Continuous drift
        star.y -= star.speed;
      });

      // Manage Shooting Stars
      // Spawn chance
      if (Math.random() < 0.01) { // 1% chance per frame
        spawnShootingStar();
      }

      // Update and Draw Shooting Stars
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const s = shootingStars[i];
        
        s.x += Math.cos(s.angle) * s.speed;
        s.y += Math.sin(s.angle) * s.speed;
        s.life++;

        // Fade out
        const opacity = Math.max(0, 1 - (s.life / s.maxLife));
        
        const tailX = s.x - Math.cos(s.angle) * s.length;
        const tailY = s.y - Math.sin(s.angle) * s.length;

        const grad = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 255, 255, ${opacity})`);
        grad.addColorStop(1, `rgba(255, 255, 255, 0)`);

        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(tailX, tailY);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Remove dead stars
        if (s.life >= s.maxLife || s.x > width || s.y > height) {
          shootingStars.splice(i, 1);
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed top-0 left-0 w-full h-full -z-10 pointer-events-none"
    />
  );
};

export default StarBackground;