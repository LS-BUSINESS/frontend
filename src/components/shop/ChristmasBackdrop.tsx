'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import MusicNoteRounded from '@mui/icons-material/MusicNoteRounded';
import VolumeOffRounded from '@mui/icons-material/VolumeOffRounded';

const FLAKES = [
  { left: '2%', size: 18, dur: 11, delay: 0, color: '#38bdf8' },
  { left: '6%', size: 13, dur: 14, delay: 2.5, color: '#60a5fa' },
  { left: '10%', size: 20, dur: 12.5, delay: 5, color: '#0ea5e9' },
  { left: '15%', size: 14, dur: 15.5, delay: 1, color: '#38bdf8' },
  { left: '21%', size: 16, dur: 13.5, delay: 7, color: '#60a5fa' },
  { left: '27%', size: 12, dur: 16.5, delay: 3.5, color: '#38bdf8' },
  { left: '34%', size: 17, dur: 14.5, delay: 8.5, color: '#0ea5e9' },
  { left: '41%', size: 13, dur: 17, delay: 2, color: '#60a5fa' },
  { left: '48%', size: 16, dur: 13, delay: 6, color: '#38bdf8' },
  { left: '55%', size: 14, dur: 15, delay: 0.5, color: '#0ea5e9' },
  { left: '62%', size: 18, dur: 12, delay: 4.5, color: '#60a5fa' },
  { left: '69%', size: 13, dur: 16, delay: 9, color: '#38bdf8' },
  { left: '75%', size: 17, dur: 13.5, delay: 1.8, color: '#0ea5e9' },
  { left: '81%', size: 14, dur: 15, delay: 5.8, color: '#60a5fa' },
  { left: '86%', size: 19, dur: 11.5, delay: 2.2, color: '#38bdf8' },
  { left: '90%', size: 14, dur: 14.5, delay: 6.5, color: '#0ea5e9' },
  { left: '94%', size: 21, dur: 11, delay: 0.8, color: '#38bdf8' },
  { left: '97%', size: 14, dur: 13.5, delay: 4, color: '#60a5fa' },
  { left: '4%', size: 15, dur: 12.5, delay: 7.5, color: '#0ea5e9' },
  { left: '24%', size: 15, dur: 14, delay: 10, color: '#38bdf8' },
  { left: '52%', size: 18, dur: 15.5, delay: 11, color: '#60a5fa' },
  { left: '78%', size: 16, dur: 12, delay: 8, color: '#38bdf8' },
  { left: '92%', size: 16, dur: 15, delay: 9.5, color: '#60a5fa' },
];

// Complete polyphonic Christmas music-box medley: [leadHz, bassHz, beats]
// 1) Jingle Bells (full chorus)  2) We Wish You a Merry Christmas (full)  3) Silent Night
const N = {
  R: 0,
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, Bb5: 932.33, B5: 987.77, C6: 1046.5, D6: 1174.66,
} as const;

const MELODY: Array<[number, number, number]> = [
  // ---- 1. Jingle Bells (complete chorus, Key of C) ----
  [N.E5, N.C4, 1], [N.E5, N.R, 1], [N.E5, N.G3, 2],
  [N.E5, N.C4, 1], [N.E5, N.R, 1], [N.E5, N.G3, 2],
  [N.E5, N.C4, 1], [N.G5, N.E4, 1], [N.C5, N.C4, 1.5], [N.D5, N.R, 0.5], [N.E5, N.C4, 3], [N.R, N.R, 1],

  [N.F5, N.F3, 1], [N.F5, N.R, 1], [N.F5, N.A3, 1.5], [N.F5, N.R, 0.5],
  [N.F5, N.F3, 1], [N.E5, N.C4, 1], [N.E5, N.R, 1], [N.E5, N.G3, 0.5], [N.E5, N.R, 0.5],
  [N.E5, N.D3, 1], [N.D5, N.R, 1], [N.D5, N.G3, 1], [N.E5, N.R, 1], [N.D5, N.G3, 2], [N.G5, N.B3, 2],

  [N.E5, N.C4, 1], [N.E5, N.R, 1], [N.E5, N.G3, 2],
  [N.E5, N.C4, 1], [N.E5, N.R, 1], [N.E5, N.G3, 2],
  [N.E5, N.C4, 1], [N.G5, N.E4, 1], [N.C5, N.C4, 1.5], [N.D5, N.R, 0.5], [N.E5, N.C4, 3], [N.R, N.R, 1],

  [N.F5, N.F3, 1], [N.F5, N.R, 1], [N.F5, N.A3, 1.5], [N.F5, N.R, 0.5],
  [N.F5, N.F3, 1], [N.E5, N.C4, 1], [N.E5, N.R, 1], [N.E5, N.G3, 0.5], [N.E5, N.R, 0.5],
  [N.G5, N.G3, 1], [N.G5, N.R, 1], [N.F5, N.B3, 1], [N.D5, N.G3, 1], [N.C5, N.C4, 3], [N.R, N.R, 1],

  // ---- 2. We Wish You a Merry Christmas (complete, Key of F) ----
  [N.C5, N.R, 1],
  [N.F5, N.F3, 1], [N.F5, N.R, 0.5], [N.G5, N.R, 0.5], [N.F5, N.A3, 0.5], [N.E5, N.R, 0.5],
  [N.D5, N.Bb3, 1], [N.D5, N.R, 1], [N.D5, N.F3, 1],
  [N.G5, N.G3, 1], [N.G5, N.R, 0.5], [N.A5, N.R, 0.5], [N.G5, N.Bb3, 0.5], [N.F5, N.R, 0.5],
  [N.E5, N.C4, 1], [N.C5, N.R, 1], [N.C5, N.G3, 1],
  [N.A5, N.A3, 1], [N.A5, N.R, 0.5], [N.Bb5, N.R, 0.5], [N.A5, N.C4, 0.5], [N.G5, N.R, 0.5],
  [N.F5, N.D4, 1], [N.D5, N.R, 1], [N.C5, N.C4, 0.5], [N.C5, N.R, 0.5],
  [N.D5, N.Bb3, 1], [N.G5, N.C4, 1], [N.E5, N.G3, 1], [N.F5, N.F3, 2],
  // Bridge: Good tidings we bring...
  [N.C5, N.R, 1],
  [N.F5, N.F3, 1], [N.F5, N.R, 1], [N.F5, N.A3, 1], [N.E5, N.C4, 2],
  [N.E5, N.R, 1],
  [N.F5, N.D4, 1], [N.E5, N.C4, 1], [N.D5, N.Bb3, 1], [N.C5, N.C4, 2],
  [N.G5, N.G3, 1],
  [N.A5, N.F3, 1], [N.G5, N.C4, 0.5], [N.G5, N.R, 0.5], [N.F5, N.A3, 0.5], [N.F5, N.R, 0.5],
  [N.C6, N.C4, 1], [N.C5, N.R, 1], [N.C5, N.G3, 0.5], [N.C5, N.R, 0.5],
  [N.D5, N.Bb3, 1], [N.G5, N.C4, 1], [N.E5, N.G3, 1], [N.F5, N.F3, 3], [N.R, N.R, 1],

  // ---- 3. Silent Night (gentle lullaby, Key of C) ----
  [N.G5, N.C4, 1.5], [N.A5, N.R, 0.5], [N.G5, N.E4, 1], [N.E5, N.C4, 3],
  [N.G5, N.C4, 1.5], [N.A5, N.R, 0.5], [N.G5, N.E4, 1], [N.E5, N.C4, 3],
  [N.D6, N.G3, 2], [N.D6, N.B3, 1], [N.B5, N.G3, 3],
  [N.C6, N.C4, 2], [N.C6, N.E4, 1], [N.G5, N.C4, 3],
  [N.A5, N.F3, 2], [N.A5, N.A3, 1], [N.C6, N.F3, 1.5], [N.B5, N.R, 0.5], [N.A5, N.A3, 1],
  [N.G5, N.C4, 1.5], [N.A5, N.R, 0.5], [N.G5, N.E4, 1], [N.E5, N.C4, 3],
  [N.D6, N.G3, 2], [N.D6, N.B3, 1], [N.F5, N.G3, 1.5], [N.D5, N.R, 0.5], [N.B4, N.G3, 1],
  [N.C5, N.C4, 3], [N.E5, N.G3, 3],
  [N.C5, N.C4, 1.5], [N.G4, N.R, 0.5], [N.E4, N.G3, 1], [N.G4, N.G3, 1.5], [N.F4, N.R, 0.5], [N.D4, N.G3, 1],
  [N.C4, N.C3, 4], [N.R, N.R, 2],
];

function SnowflakeSvg({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {/* Black outline frame */}
      <g stroke="#191a1f" strokeWidth="3.8">
        <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07" />
        <path d="M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5M4.5 9.5L7 12l-2.5 2.5M19.5 9.5L17 12l2.5 2.5" />
      </g>
      {/* Crisp white snow core */}
      <g stroke="#ffffff" strokeWidth="1.9">
        <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07" />
        <path d="M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5M4.5 9.5L7 12l-2.5 2.5M19.5 9.5L17 12l2.5 2.5" />
      </g>
      <circle cx="12" cy="12" r="2.2" fill="#ffffff" stroke="#191a1f" strokeWidth="1.1" />
    </svg>
  );
}

function SideOrnaments({ side }: { side: 'left' | 'right' }) {
  const isLeft = side === 'left';
  return (
    <Box
      aria-hidden
      sx={{
        display: { xs: 'none', lg: 'block' },
        position: 'fixed',
        top: 68,
        [side]: 10,
        width: 96,
        height: '78vh',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    >
      {[
        { x: isLeft ? 18 : 54, h: 78, color: '#ef4444', cap: '#fbbf24', dur: 4.6, delay: 0 },
        { x: isLeft ? 54 : 18, h: 126, color: '#ff6d33', cap: '#fde68a', dur: 5.4, delay: 0.8 },
        { x: isLeft ? 34 : 36, h: 176, color: '#10b981', cap: '#fbbf24', dur: 6.1, delay: 1.4 },
      ].map((b, idx) => (
        <Box
          key={idx}
          sx={{
            position: 'absolute',
            top: 0,
            left: b.x,
            transformOrigin: 'top center',
            animation: `ornamentSway ${b.dur}s ease-in-out ${b.delay}s infinite`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Box sx={{ width: 1.5, height: b.h, bgcolor: 'rgba(217, 119, 6, 0.4)' }} />
          <Box sx={{ width: 7, height: 4, borderRadius: '2px 2px 0 0', bgcolor: b.cap }} />
          <Box
            sx={{
              width: 22,
              height: 22,
              borderRadius: '50%',
              background: `radial-gradient(circle at 32% 30%, #ffffff 0%, ${b.color} 45%, #7c2d12 100%)`,
              boxShadow: `0 6px 14px ${b.color}44`,
              opacity: 0.9,
            }}
          />
        </Box>
      ))}

      {[
        { top: '34%', x: isLeft ? 16 : 56, size: 15, delay: 0.2 },
        { top: '52%', x: isLeft ? 48 : 22, size: 12, delay: 1.3 },
        { top: '68%', x: isLeft ? 20 : 52, size: 17, delay: 2.1 },
        { top: '82%', x: isLeft ? 44 : 26, size: 13, delay: 0.7 },
      ].map((st, idx) => (
        <Box
          key={idx}
          component="svg"
          viewBox="0 0 24 24"
          sx={{
            position: 'absolute',
            top: st.top,
            left: st.x,
            width: st.size,
            height: st.size,
            color: idx % 2 === 0 ? '#f59e0b' : '#0ea5e9',
            animation: `starTwinkle ${2.8 + idx * 0.5}s ease-in-out ${st.delay}s infinite`,
          }}
        >
          <path fill="currentColor" d="M12 2l2.1 6.9L21 11l-6.9 2.1L12 20l-2.1-6.9L3 11l6.9-2.1L12 2z" />
        </Box>
      ))}
    </Box>
  );
}

/** Ambient Christmas snowfall, side ornaments, and soft music-box Christmas song (on by default). */
export default function ChristmasBackdrop() {
  const [playing, setPlaying] = useState(true);
  const enabledRef = useRef(true);
  const startedRef = useRef(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const stepRef = useRef(0);

  const stopMusic = useCallback(() => {
    enabledRef.current = false;
    startedRef.current = false;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (ctxRef.current) {
      void ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
    setPlaying(false);
  }, []);

  const scheduleNext = useCallback(() => {
    const ctx = ctxRef.current;
    if (!ctx || !enabledRef.current) return;
    const [lead, bass, beats] = MELODY[stepRef.current % MELODY.length];
    stepRef.current = (stepRef.current + 1) % MELODY.length;
    const beatMs = 295;
    const durSec = (beats * beatMs) / 1000;
    const now = ctx.currentTime;

    if (lead > 0) {
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(lead, now);
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(lead * 2, now);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.07, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.072, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(0.22, durSec * 1.25));

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + durSec * 1.3 + 0.06);
      overtone.stop(now + durSec * 1.3 + 0.06);
    }

    if (bass > 0) {
      const bassOsc = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bassOsc.type = 'triangle';
      bassOsc.frequency.setValueAtTime(bass, now);

      bassGain.gain.setValueAtTime(0.001, now);
      bassGain.gain.exponentialRampToValueAtTime(0.042, now + 0.03);
      bassGain.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(0.35, durSec * 1.5));

      bassOsc.connect(bassGain);
      bassGain.connect(ctx.destination);

      bassOsc.start(now);
      bassOsc.stop(now + durSec * 1.55 + 0.08);
    }

    timerRef.current = window.setTimeout(scheduleNext, beats * beatMs);
  }, []);

  const startMusic = useCallback(() => {
    if (startedRef.current || !enabledRef.current) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = ctxRef.current ?? new AudioCtx();
    ctxRef.current = ctx;
    const begin = () => {
      if (startedRef.current || !enabledRef.current) return;
      if (ctx.state === 'running') {
        startedRef.current = true;
        scheduleNext();
      }
    };
    if (ctx.state === 'running') {
      begin();
    } else {
      void ctx.resume().then(begin).catch(() => {});
    }
  }, [scheduleNext]);

  const toggleMusic = () => {
    if (playing) {
      stopMusic();
      return;
    }
    enabledRef.current = true;
    stepRef.current = 0;
    setPlaying(true);
    startMusic();
  };

  useEffect(() => {
    enabledRef.current = true;
    startMusic();
    const unlock = () => {
      if (enabledRef.current && !startedRef.current) {
        startMusic();
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      stopMusic();
    };
  }, [startMusic, stopMusic]);

  return (
    <>
      <Box
        aria-hidden
        sx={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 2,
          overflow: 'hidden',
          backgroundImage:
            'radial-gradient(ellipse 36% 60% at 0% 35%, rgba(186, 230, 253, 0.24), transparent 70%), radial-gradient(ellipse 36% 60% at 100% 35%, rgba(254, 215, 170, 0.22), transparent 70%)',
        }}
      >
        {FLAKES.map((f, idx) => (
          <Box
            key={idx}
            sx={{
              position: 'absolute',
              top: '-6vh',
              left: f.left,
              filter: 'drop-shadow(0 1px 2px rgba(25, 26, 31, 0.22))',
              animation: `snowFall ${f.dur}s linear ${f.delay}s infinite`,
            }}
          >
            <SnowflakeSvg size={f.size} />
          </Box>
        ))}
      </Box>

      <SideOrnaments side="left" />
      <SideOrnaments side="right" />

      {/* Floating Christmas Music toggle pill */}
      <ButtonBase
        onClick={toggleMusic}
        aria-label={playing ? 'Mute Christmas song' : 'Play Christmas song'}
        sx={{
          position: 'fixed',
          right: { xs: 14, md: 22 },
          bottom: { xs: 14, md: 22 },
          zIndex: 1200,
          px: 1.75,
          py: 0.9,
          borderRadius: '999px',
          bgcolor: playing ? '#191a1f' : 'rgba(255,255,255,0.92)',
          color: playing ? '#fde68a' : '#191a1f',
          border: '1px solid',
          borderColor: playing ? 'rgba(253,230,138,0.45)' : 'rgba(25,26,31,0.14)',
          boxShadow: '0 8px 24px rgba(25,26,31,0.16)',
          backdropFilter: 'blur(8px)',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.75,
          transition: 'transform .2s ease, box-shadow .2s ease',
          '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 12px 28px rgba(25,26,31,0.22)' },
        }}
      >
        {playing ? (
          <MusicNoteRounded sx={{ fontSize: 18, color: '#fbbf24', animation: 'fantasyFloat 1.4s ease-in-out infinite' }} />
        ) : (
          <VolumeOffRounded sx={{ fontSize: 18, color: '#ff6d33' }} />
        )}
        <Typography fontSize={12.5} fontWeight={700}>
          {playing ? 'Christmas Song' : 'Play Christmas Song'}
        </Typography>
      </ButtonBase>
    </>
  );
}
