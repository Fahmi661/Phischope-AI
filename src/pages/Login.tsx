import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const STORAGE_URL = import.meta.env.VITE_SUPABASE_STORAGE_URL ?? 'https://ufxjvugkmiorxlogvcmx.supabase.co/storage/v1/object/public/portfolio-assets';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // -- LOAD IMAGES --
    const urls = [
      `${STORAGE_URL}/ELEMENT/1.png`,
      `${STORAGE_URL}/ELEMENT/2.png`,
      `${STORAGE_URL}/ELEMENT/3.png`,
      `${STORAGE_URL}/ELEMENT/4.png`,
      `${STORAGE_URL}/ELEMENT/5.png`,
      `${STORAGE_URL}/ELEMENT/6.png`,
    ];

    const images: HTMLImageElement[] = [];
    let imagesLoaded = 0;

    // -- CANVAS SETUP --
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W: number, H: number;
    let elements: {
      x: number;
      y: number;
      baseY: number;
      size: number;
      speedX: number;
      imgIndex: number;
      opacity: number;
      phase: number;
      bobSpeed: number;
      direction: number;
    }[] = [];

    function resize() {
      if (!canvas) return;
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }

    const ROWS = [
      { y: 1.12, scale: 1.4, speed: 0.45, count: 12, opacity: 1.0 },
      { y: 1.08, scale: 1.0, speed: 0.3, count: 10, opacity: 0.9 },
      { y: 1.04, scale: 0.7, speed: 0.2, count: 8, opacity: 0.8 },
    ];

    function buildElements() {
      elements = [];
      const isMobile = W < 768;
      const countMultiplier = isMobile ? 0.5 : 1.0;
      const sizeBase = isMobile ? 180 : 280;

      ROWS.forEach((row) => {
        const count = Math.ceil(row.count * countMultiplier);
        for (let i = 0; i < count; i++) {
          const direction = Math.random() > 0.5 ? 1 : -1;
          elements.push({
            x: Math.random() * W,
            y: H * row.y,
            baseY: H * row.y,
            size: sizeBase * row.scale * (0.9 + Math.random() * 0.2),
            speedX: (0.8 + Math.random() * 1.2) * row.speed * direction,
            imgIndex: Math.floor(Math.random() * urls.length),
            opacity: row.opacity,
            phase: Math.random() * Math.PI * 2,
            bobSpeed: 0.02 + Math.random() * 0.03,
            direction: direction
          });
        }
      });
    }

    urls.forEach((url, i) => {
      const img = new Image();
      img.src = url;
      img.onload = () => {
        imagesLoaded++;
        if (imagesLoaded === urls.length) {
          buildElements();
        }
      };
      images[i] = img;
    });

    let animationId: number;

    const loop = () => {
      animationId = requestAnimationFrame(loop);
      if (imagesLoaded < urls.length) return;

      ctx.clearRect(0, 0, W, H);

      // Sort elements by Y to draw back rows first
      const sortedElements = [...elements].sort((a, b) => a.y - b.y);

      sortedElements.forEach(el => {
        el.x += el.speedX;
        
        if (el.speedX > 0 && el.x > W + el.size) el.x = -el.size;
        if (el.speedX < 0 && el.x < -el.size) el.x = W + el.size;

        ctx.save();
        ctx.globalAlpha = el.opacity;
        ctx.translate(el.x, el.baseY);
        
        // Flip image based on direction
        if (el.direction === -1) {
          ctx.scale(-1, 1);
        }
        
        ctx.drawImage(images[el.imgIndex], -el.size / 2, -el.size, el.size, el.size);
        ctx.restore();
      });
    };

    resize();
    animationId = requestAnimationFrame(loop);

    const handleResize = () => {
      resize();
      buildElements();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleLogin = () => {
    localStorage.setItem('phiscope_auth', 'true');
    navigate('/');
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05, filter: "blur(8px)" }}
      transition={{ duration: 0.4, ease: "easeInOut" }}
      className="relative min-h-[100dvh] w-full overflow-x-hidden overflow-y-auto bg-[#0F172A] text-white font-['DM_Sans',sans-serif] antialiased no-scrollbar"
    >
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(22px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes lineGrow {
          to { transform: scaleX(1); }
        }
      `}</style>

      {/* Background Elements */}
      <canvas ref={canvasRef} className="fixed inset-0 w-full h-full pointer-events-none z-0" />
      <div className="fixed bottom-0 left-0 w-full h-[60%] bg-gradient-to-t from-[#0F172A] via-[#0F172A]/40 to-transparent z-[1] pointer-events-none" />

      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between p-6 md:p-10 z-10">
        <a className="flex items-center gap-[12px] font-['Fraunces',serif] text-[22px] font-bold text-white no-underline" href="#">
            <img 
              src={`${STORAGE_URL}/ELEMENT/Artboard%206.png`}
              alt="Phiscope Logo" 
              className="w-auto h-10 max-w-full object-contain aspect-auto"
              loading="eager"
            />
        </a>
      </div>

      {/* Landing Content */}
      <div className="relative z-[5] flex flex-col items-center justify-center min-h-[100dvh] w-full max-w-5xl mx-auto px-6 py-20 text-center">
        <div className="flex flex-col items-center">
            <em className="not-italic relative inline-block after:content-[''] after:absolute after:bottom-[4px] after:left-0 after:right-0 after:h-[6px] after:bg-[#1E5EF3] after:rounded-[4px] after:origin-left after:scale-x-0 after:animate-[lineGrow_0.6s_0.5s_ease_both]">Real-Time</em>
          <p className="text-[16px] md:text-[18px] text-slate-400 mb-10 leading-[1.6] animate-[fadeUp_0.8s_0.15s_ease_both] max-w-2xl font-medium">
            Sistem cerdas untuk mengenali dan mencegah serangan phishing <br className="hidden md:block"/> dengan cepat dan akurat.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-[fadeUp_0.8s_0.3s_ease_both] w-full">
              <button 
                onClick={handleLogin}
                className="w-full sm:w-auto px-12 py-4 bg-[#1E5EF3] text-white rounded-xl text-[16px] font-black cursor-pointer hover:-translate-y-1 transition-transform shadow-[0_20px_40px_rgba(30,94,243,0.2)] active:translate-y-0"
              >
              Mulai Demo
            </button>
          </div>

          <div className="mt-12 animate-[fadeUp_0.8s_0.45s_ease_both]">
            <p className="font-['Fraunces',serif] italic text-white text-[20px] mb-2 tracking-wide">Join the waitlist to get notified at launch!</p>
            <p className="text-[12px] text-slate-500 max-w-sm mx-auto uppercase tracking-[1px] font-bold">The ultimate security console is on its way.</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Login;
