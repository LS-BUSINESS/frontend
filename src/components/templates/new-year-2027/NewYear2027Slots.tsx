'use client';

import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import HeroArtwork2027, { HeroConfettiLayer } from './HeroArtwork2027';

const TARGET_2027 = new Date('2027-01-01T00:00:00').getTime();

function computeCountdown() {
  const diff = Math.max(0, TARGET_2027 - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

const FALLING_CONFETTI = [
  { left: '3%', dur: 11, delay: -2, size: 10, color: '#F5C451' },
  { left: '9%', dur: 14, delay: -7, size: 8, color: '#7C3AED' },
  { left: '16%', dur: 12, delay: -4, size: 9, color: '#F5C451' },
  { left: '24%', dur: 15, delay: -9, size: 7, color: '#FB7185' },
  { left: '34%', dur: 13, delay: -1, size: 8, color: '#F5C451' },
  { left: '46%', dur: 16, delay: -6, size: 7, color: '#A78BFA' },
  { left: '58%', dur: 12, delay: -3, size: 9, color: '#F5C451' },
  { left: '68%', dur: 14, delay: -8, size: 8, color: '#FB7185' },
  { left: '78%', dur: 11, delay: -5, size: 10, color: '#F5C451' },
  { left: '86%', dur: 15, delay: -2, size: 8, color: '#7C3AED' },
  { left: '93%', dur: 12, delay: -10, size: 10, color: '#F5C451' },
  { left: '97%', dur: 13, delay: -4, size: 8, color: '#F5C451' },
];

/** Live HTML5 canvas launching animated fireworks across the storefront background (left, right & behind). */
function FireworksCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const COLORS = ['#F5C451', '#D97706', '#7C3AED', '#EC4899', '#38BDF8', '#F97316'];

    interface Spark {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      maxLife: number;
      color: string;
      size: number;
    }

    interface Rocket {
      x: number;
      y: number;
      vy: number;
      targetY: number;
      color: string;
    }

    const sparks: Spark[] = [];
    const rockets: Rocket[] = [];

    const spawnBurst = (x: number, y: number, color: string) => {
      const count = 34;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
        const speed = 1.4 + Math.random() * 3.1;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 48 + Math.random() * 28,
          color: i % 5 === 0 ? '#FFF8E7' : color,
          size: 1.8 + Math.random() * 1.8,
        });
      }
    };

    const launchRocket = (side?: 'left' | 'right') => {
      const pickLeft = side ? side === 'left' : Math.random() < 0.5;
      // Favor the visible left/right margins on wide screens, with occasional center bursts
      const x =
        width > 1280
          ? pickLeft
            ? 40 + Math.random() * Math.max(120, (width - 1140) / 2)
            : width - 40 - Math.random() * Math.max(120, (width - 1140) / 2)
          : 40 + Math.random() * (width - 80);
      rockets.push({
        x,
        y: height + 10,
        vy: -(7.2 + Math.random() * 3.2),
        targetY: height * (0.16 + Math.random() * 0.42),
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      });
    };

    // Initial celebratory bursts on both sides immediately
    spawnBurst(Math.min(130, width * 0.12), height * 0.34, '#F5C451');
    spawnBurst(Math.max(width - 130, width * 0.88), height * 0.38, '#7C3AED');

    let frame = 0;
    const loop = () => {
      frame++;
      ctx.clearRect(0, 0, width, height);

      if (frame % 55 === 0) launchRocket('left');
      if (frame % 68 === 30) launchRocket('right');

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy;
        r.vy *= 0.985;

        // Rising golden trail
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x, r.y + 18);
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = 0.75;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = '#FFF8E7';
        ctx.globalAlpha = 0.95;
        ctx.fill();

        if (r.y <= r.targetY || r.vy > -1.2) {
          spawnBurst(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.045;
        s.vx *= 0.982;
        s.life++;
        const alpha = Math.max(0, 1 - s.life / s.maxLife);

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.globalAlpha = alpha * 0.88;
        ctx.fill();

        // Spark tail
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 2.4, s.y - s.vy * 2.4);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size * 0.65;
        ctx.globalAlpha = alpha * 0.5;
        ctx.stroke();

        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
        }
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  );
}

/**
 * Ambient New Year 2027 storefront backdrop:
 * - Live animated fireworks canvas behind the storefront
 * - Clean non-overlapping hanging 2027 gold ornaments on top-left & top-right
 * - Falling gold/violet confetti across the viewport
 */
export function NewYearStorefrontBackdrop() {
  return (
    <>
      {/* Subtle midnight-gold ambient edge glow */}
      <Box
        aria-hidden
        sx={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 0,
          background:
            'radial-gradient(ellipse 30% 55% at 0% 35%, rgba(245, 196, 81, 0.22), transparent 72%), ' +
            'radial-gradient(ellipse 30% 55% at 100% 35%, rgba(42, 20, 88, 0.16), transparent 72%)',
        }}
      />

      {/* Animated fireworks behind the storefront */}
      <FireworksCanvas />

      {/* Clean hanging 2027 gold ornaments at top-left and top-right (non-overlapping) */}
      <Box
        aria-hidden
        sx={{
          display: { xs: 'none', xl: 'block' },
          position: 'fixed',
          top: 112,
          left: 16,
          pointerEvents: 'none',
          zIndex: 2,
        }}
      >
        <svg width="150" height="170" viewBox="0 0 150 170" fill="none">
          <defs>
            <linearGradient id="nyHangGoldL" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF5CC" />
              <stop offset="50%" stopColor="#F5C451" />
              <stop offset="100%" stopColor="#C48315" />
            </linearGradient>
          </defs>
          <g style={{ animation: 'ornamentSway 6s ease-in-out infinite', transformOrigin: '36px 0px' }}>
            <line x1="36" y1="0" x2="36" y2="96" stroke="#D99B26" strokeWidth="1.5" />
            <circle cx="36" cy="118" r="22" fill="#0B1033" stroke="#F5C451" strokeWidth="2.2" />
            <text x="36" y="123" textAnchor="middle" fill="url(#nyHangGoldL)" fontFamily="Georgia, serif" fontWeight="800" fontSize="13">
              2027
            </text>
          </g>
          <g style={{ animation: 'ornamentSway 5.1s ease-in-out infinite', transformOrigin: '86px 0px' }}>
            <line x1="86" y1="0" x2="86" y2="62" stroke="#D99B26" strokeWidth="1.3" />
            <path d="M86 54l4 11 11 4-11 4-4 11-4-11-11-4 11-4 4-11z" fill="url(#nyHangGoldL)" />
          </g>
          <g style={{ animation: 'ornamentSway 6.6s ease-in-out infinite', transformOrigin: '126px 0px' }}>
            <line x1="126" y1="0" x2="126" y2="42" stroke="#7C3AED" strokeWidth="1.2" opacity="0.65" />
            <circle cx="126" cy="50" r="8" fill="#2A1458" stroke="#F5C451" strokeWidth="1.6" />
          </g>
        </svg>
      </Box>

      <Box
        aria-hidden
        sx={{
          display: { xs: 'none', xl: 'block' },
          position: 'fixed',
          top: 112,
          right: 16,
          pointerEvents: 'none',
          zIndex: 2,
        }}
      >
        <svg width="150" height="170" viewBox="0 0 150 170" fill="none">
          <defs>
            <linearGradient id="nyHangGoldR" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF5CC" />
              <stop offset="50%" stopColor="#F5C451" />
              <stop offset="100%" stopColor="#C48315" />
            </linearGradient>
          </defs>
          <g style={{ animation: 'ornamentSway 5.8s ease-in-out infinite', transformOrigin: '114px 0px' }}>
            <line x1="114" y1="0" x2="114" y2="96" stroke="#D99B26" strokeWidth="1.5" />
            <circle cx="114" cy="118" r="22" fill="#0B1033" stroke="#F5C451" strokeWidth="2.2" />
            <text x="114" y="123" textAnchor="middle" fill="url(#nyHangGoldR)" fontFamily="Georgia, serif" fontWeight="800" fontSize="13">
              2027
            </text>
          </g>
          <g style={{ animation: 'ornamentSway 4.9s ease-in-out infinite', transformOrigin: '64px 0px' }}>
            <line x1="64" y1="0" x2="64" y2="62" stroke="#D99B26" strokeWidth="1.3" />
            <path d="M64 54l4 11 11 4-11 4-4 11-4-11-11-4 11-4 4-11z" fill="url(#nyHangGoldR)" />
          </g>
          <g style={{ animation: 'ornamentSway 6.3s ease-in-out infinite', transformOrigin: '24px 0px' }}>
            <line x1="24" y1="0" x2="24" y2="42" stroke="#7C3AED" strokeWidth="1.2" opacity="0.65" />
            <circle cx="24" cy="50" r="8" fill="#2A1458" stroke="#F5C451" strokeWidth="1.6" />
          </g>
        </svg>
      </Box>

      {/* Falling gold & violet confetti */}
      <Box
        aria-hidden
        sx={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 2,
          overflow: 'hidden',
        }}
      >
        {FALLING_CONFETTI.map((c, idx) => (
          <Box
            key={idx}
            sx={{
              position: 'absolute',
              top: '-6vh',
              left: c.left,
              width: c.size,
              height: c.size * 1.45,
              borderRadius: '2px',
              bgcolor: c.color,
              boxShadow: '0 1px 3px rgba(11, 16, 51, 0.25)',
              animation: `snowFall ${c.dur}s linear ${c.delay}s infinite`,
            }}
          />
        ))}
      </Box>
    </>
  );
}

/** Midnight navy to deep purple top announcement bar overlay with gold starlight & mini fireworks. */
export function NewYearTopBarDecor() {
  return (
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        background: 'linear-gradient(90deg, #0B1033 0%, #2A1458 50%, #0B1033 100%)',
        opacity: 0.96,
      }}
    >
      <svg width="100%" height="32" viewBox="0 0 1200 32" preserveAspectRatio="none" fill="none">
        <g stroke="#F5C451" strokeWidth="1.2" strokeLinecap="round" opacity="0.85">
          <path d="M120 7v12M114 13h12M116 9l8 8M124 9l-8 8" />
          <path d="M1080 7v12M1074 13h12M1076 9l8 8M1084 9l-8 8" />
        </g>
        <g fill="#F5C451" opacity="0.85">
          <circle cx="65" cy="18" r="1.6" />
          <circle cx="230" cy="10" r="1.4" />
          <circle cx="330" cy="22" r="1.5" />
          <circle cx="870" cy="22" r="1.5" />
          <circle cx="970" cy="10" r="1.4" />
          <circle cx="1135" cy="18" r="1.6" />
        </g>
      </svg>
    </Box>
  );
}

/** Metallic gold 2027 & firework bursts on the left and right edges of the storefront header. */
export function NewYearHeaderDecor() {
  return (
    <>
      <Box
        aria-hidden
        sx={{
          display: { xs: 'none', xl: 'flex' },
          position: 'absolute',
          left: 22,
          bottom: 8,
          alignItems: 'center',
          pointerEvents: 'none',
          opacity: 0.92,
        }}
      >
        <svg width="136" height="48" viewBox="0 0 136 48" fill="none">
          <defs>
            <linearGradient id="nyHeaderGold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="55%" stopColor="#F5C451" />
              <stop offset="100%" stopColor="#B47812" />
            </linearGradient>
          </defs>
          <g stroke="#F5C451" strokeWidth="1.5" strokeLinecap="round" style={{ animation: 'starTwinkle 2.8s ease-in-out infinite' }}>
            <path d="M20 8v14M13 15h14M15 10l10 10M25 10l-10 10" />
            <path d="M40 24v8M36 28h8" opacity="0.7" />
          </g>
          <text
            x="52"
            y="36"
            fill="url(#nyHeaderGold)"
            stroke="#2A1458"
            strokeWidth="0.6"
            fontFamily="Georgia, serif"
            fontWeight="800"
            fontSize="26"
            letterSpacing="1.5"
          >
            2027
          </text>
        </svg>
      </Box>

      <Box
        aria-hidden
        sx={{
          display: { xs: 'none', xl: 'flex' },
          position: 'absolute',
          right: 22,
          bottom: 8,
          alignItems: 'center',
          pointerEvents: 'none',
          opacity: 0.92,
        }}
      >
        <svg width="124" height="48" viewBox="0 0 124 48" fill="none">
          <g stroke="#F5C451" strokeWidth="1.5" strokeLinecap="round" style={{ animation: 'starTwinkle 2.6s ease-in-out infinite' }}>
            <path d="M98 8v16M90 16h16M92.5 10.5l11 11M103.5 10.5l-11 11" />
            <path d="M68 18v12M62 24h12M64 20l8 8M72 20l-8 8" opacity="0.75" />
          </g>
          <g fill="#F5C451" opacity="0.85">
            <circle cx="42" cy="18" r="2.2" />
            <circle cx="28" cy="30" r="1.8" />
            <circle cx="52" cy="36" r="1.6" />
          </g>
        </svg>
      </Box>
    </>
  );
}

/**
 * Top Hero "Happy New Year 2027" celebration card rendered at the top of the homepage:
 * midnight navy (#0B1033) to deep purple (#2A1458), metallic gold 3D "2027" with fireworks,
 * "Happy New Year 2027" / "New year. New beginnings.", and live 4-card glass countdown.
 */
export function NewYearHeroSection() {
  const [countdown, setCountdown] = useState(computeCountdown);

  useEffect(() => {
    const id = window.setInterval(() => setCountdown(computeCountdown()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <Box
      component="section"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: { xs: '18px', md: '22px' },
        background: 'linear-gradient(155deg, #0B1033 0%, #171242 48%, #2A1458 100%)',
        color: '#FFF8E7',
        px: { xs: 3, sm: 5, md: 6 },
        py: { xs: 5, md: 6.5 },
        border: '1px solid rgba(245, 196, 81, 0.28)',
        boxShadow: '0 20px 48px rgba(11, 16, 51, 0.24)',
      }}
    >
      <HeroConfettiLayer />

      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(12, 1fr)' },
          gap: { xs: 4, md: 5 },
          alignItems: 'center',
        }}
      >
        {/* Left: Headline, subtitle & live 4-card glass countdown */}
        <Box sx={{ gridColumn: { xs: '1 / -1', md: '1 / span 7' } }}>
          <Typography
            component="h1"
            sx={{
              fontFamily: 'Georgia, "Times New Roman", serif',
              fontSize: { xs: '36px', sm: '46px', md: '54px' },
              fontWeight: 700,
              lineHeight: 1.1,
              color: '#FFF8E7',
              mb: 1.5,
            }}
          >
            Happy New Year 2027
          </Typography>
          <Typography
            sx={{
              fontSize: { xs: '16px', md: '18px' },
              color: 'rgba(255, 248, 231, 0.8)',
              mb: 4,
            }}
          >
            New year. New beginnings.
          </Typography>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' },
              gap: 2,
            }}
          >
            {[
              { label: 'Days', value: String(countdown.days).padStart(2, '0') },
              { label: 'Hours', value: String(countdown.hours).padStart(2, '0') },
              { label: 'Minutes', value: String(countdown.minutes).padStart(2, '0') },
              { label: 'Seconds', value: String(countdown.seconds).padStart(2, '0') },
            ].map((item) => (
              <Box
                key={item.label}
                sx={{
                  borderRadius: '20px',
                  bgcolor: 'rgba(255, 248, 231, 0.07)',
                  border: '1px solid rgba(245, 196, 81, 0.28)',
                  backdropFilter: 'blur(12px)',
                  py: 2.25,
                  px: 1.5,
                  textAlign: 'center',
                  transition: 'transform .25s ease, border-color .25s ease',
                  '&:hover': {
                    transform: 'translateY(-3px)',
                    borderColor: '#F5C451',
                  },
                }}
              >
                <Typography
                  sx={{
                    fontFamily: 'Georgia, "Times New Roman", serif',
                    fontSize: { xs: '28px', md: '36px' },
                    fontWeight: 700,
                    lineHeight: 1.05,
                    color: '#F5C451',
                  }}
                >
                  {item.value}
                </Typography>
                <Typography
                  sx={{
                    mt: 0.75,
                    fontSize: '12px',
                    fontWeight: 600,
                    letterSpacing: '0.09em',
                    textTransform: 'uppercase',
                    color: 'rgba(255, 248, 231, 0.75)',
                  }}
                >
                  {item.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Right (below on mobile): Metallic gold 3D "2027" with fireworks */}
        <Box sx={{ gridColumn: { xs: '1 / -1', md: '8 / span 5' } }}>
          <HeroArtwork2027 />
        </Box>
      </Box>
    </Box>
  );
}

/** Bottom scene stays clean since the Happy New Year 2027 hero sits at the top. */
export function NewYearBottomScene() {
  return null;
}

/** Midnight navy to deep purple Admin Login backdrop with gold fireworks, confetti & 2027 glow. */
export function NewYearAdminAuthBackdrop() {
  return (
    <Box
      aria-hidden
      sx={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        background: 'linear-gradient(155deg, #0B1033 0%, #181242 52%, #2A1458 100%)',
      }}
    >
      <HeroConfettiLayer />
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      >
        <defs>
          <linearGradient id="nyAdminGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF7D6" />
            <stop offset="50%" stopColor="#F5C451" />
            <stop offset="100%" stopColor="#B87A14" />
          </linearGradient>
        </defs>

        {/* Gold firework bursts */}
        <g stroke="#F5C451" strokeWidth="1.8" strokeLinecap="round" opacity="0.65">
          <g transform="translate(230, 190)">
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((d) => (
              <line key={d} x1="14" y1="0" x2="58" y2="0" transform={`rotate(${d})`} />
            ))}
          </g>
          <g transform="translate(1200, 220)">
            {[0, 24, 48, 72, 96, 120, 144, 168, 192, 216, 240, 264, 288, 312, 336].map((d) => (
              <line key={d} x1="16" y1="0" x2="68" y2="0" transform={`rotate(${d})`} />
            ))}
          </g>
          <g transform="translate(1120, 720)" opacity="0.55">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => (
              <line key={d} x1="10" y1="0" x2="40" y2="0" transform={`rotate(${d})`} />
            ))}
          </g>
          <g transform="translate(280, 710)" opacity="0.55">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => (
              <line key={d} x1="10" y1="0" x2="38" y2="0" transform={`rotate(${d})`} />
            ))}
          </g>
        </g>

        {/* Subtle metallic 2027 at top sky */}
        <text
          x="720"
          y="150"
          textAnchor="middle"
          fill="url(#nyAdminGold)"
          opacity="0.24"
          fontFamily="Georgia, serif"
          fontWeight="800"
          fontSize="120"
          letterSpacing="12"
        >
          2027
        </text>
      </svg>
    </Box>
  );
}

/** Preview artwork inside the Admin UI Template selector card: gold frame, fireworks & metallic 2027. */
export function NewYearPreviewOverlay() {
  return (
    <Box
      aria-hidden
      sx={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        border: '2px solid #F5C451',
        borderRadius: 'inherit',
        boxShadow: 'inset 0 0 0 1px rgba(245, 196, 81, 0.35)',
        overflow: 'hidden',
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 300 64"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        style={{ display: 'block', width: '100%', height: '100%' }}
      >
        <defs>
          <linearGradient id="ny2027Gold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF4C2" />
            <stop offset="50%" stopColor="#F5C451" />
            <stop offset="100%" stopColor="#C98A1A" />
          </linearGradient>
        </defs>
        <g stroke="#F5C451" strokeWidth="1.2" strokeLinecap="round" opacity="0.85">
          <path d="M98 12v10M93 17h10M94.5 13.5l7 7M101.5 13.5l-7 7" />
          <path d="M224 14v10M219 19h10M220.5 15.5l7 7M227.5 15.5l-7 7" />
        </g>
        <g fill="#FFF8E7" opacity="0.85">
          <circle cx="118" cy="46" r="1.4" />
          <circle cx="206" cy="48" r="1.6" />
          <circle cx="244" cy="38" r="1.3" />
          <circle cx="82" cy="44" r="1.3" />
        </g>
        <text
          x="156"
          y="44"
          textAnchor="middle"
          fill="url(#ny2027Gold)"
          fontFamily="Georgia, serif"
          fontWeight="800"
          fontSize="30"
          letterSpacing="3"
        >
          2027
        </text>
      </svg>
    </Box>
  );
}
