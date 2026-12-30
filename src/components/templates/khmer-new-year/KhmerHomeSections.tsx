'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ExpandMoreRounded from '@mui/icons-material/ExpandMoreRounded';
import MusicNoteRounded from '@mui/icons-material/MusicNoteRounded';
import PauseRounded from '@mui/icons-material/PauseRounded';
import { useTranslations } from 'next-intl';
import { KHMER_NEW_YEAR_CONFIG } from './config';

/** Subtle Khmer kbach-inspired SVG divider line (used for borders/dividers only). */
function KbachDivider() {
  return (
    <Box aria-hidden sx={{ width: '100%', height: 14, display: 'flex', alignItems: 'center', my: 1 }}>
      <Box sx={{ flex: 1, height: '1px', bgcolor: 'rgba(212, 160, 23, 0.35)' }} />
      <svg width="36" height="14" viewBox="0 0 36 14" fill="none" style={{ flexShrink: 0, margin: '0 8px' }}>
        <path
          d="M2 7 L10 3 L18 7 L26 3 L34 7 L26 11 L18 7 L10 11 Z"
          stroke={KHMER_NEW_YEAR_CONFIG.colors.gold}
          strokeWidth="1.2"
          fill="rgba(212, 160, 23, 0.14)"
        />
      </svg>
      <Box sx={{ flex: 1, height: '1px', bgcolor: 'rgba(212, 160, 23, 0.35)' }} />
    </Box>
  );
}

const HERO_PETALS = [
  { left: '8%', dur: 11, delay: -2, size: 11 },
  { left: '26%', dur: 14, delay: -6, size: 9 },
  { left: '46%', dur: 12, delay: -4, size: 10 },
  { left: '68%', dur: 15, delay: -9, size: 9 },
  { left: '84%', dur: 13, delay: -3, size: 11 },
];

function computeRemaining(targetIso: string) {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { ended: true, days: 0, hours: 0, minutes: 0 };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  return { ended: false, days, hours, minutes };
}

/**
 * 1 & 2. Khmer New Year Hero + Editable Countdown to 14 April 2027.
 * Deep red (#8C1C13) card with Khmer greeting artwork on the right, slow jasmine petals in hero only,
 * real Khmer/English text, existing orange Shop Now button, and countdown that turns into a greeting after it ends.
 */
export function KhmerHeroSection() {
  const t = useTranslations('khmerNewYear');
  // Starts after mount: the server's clock would not match the browser's during hydration
  const [rem, setRem] = useState<ReturnType<typeof computeRemaining> | null>(null);

  useEffect(() => {
    setRem(computeRemaining(KHMER_NEW_YEAR_CONFIG.targetIso));
    const id = window.setInterval(() => setRem(computeRemaining(KHMER_NEW_YEAR_CONFIG.targetIso)), 30_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <Box
      component="section"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: { xs: '18px', md: '22px' },
        background: `linear-gradient(110deg, ${KHMER_NEW_YEAR_CONFIG.colors.redDeep} 0%, ${KHMER_NEW_YEAR_CONFIG.colors.red} 56%, #7A150E 100%)`,
        color: KHMER_NEW_YEAR_CONFIG.colors.cream,
        border: `1px solid rgba(212, 160, 23, 0.35)`,
        boxShadow: '0 18px 42px rgba(96, 16, 10, 0.22)',
      }}
    >
      {/* A few slow falling jasmine petals — hero only, disabled for reduced motion */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
          zIndex: 2,
          '@media (prefers-reduced-motion: reduce)': { display: 'none' },
        }}
      >
        {HERO_PETALS.map((p, idx) => (
          <Box
            key={idx}
            sx={{
              position: 'absolute',
              top: '-10%',
              left: p.left,
              width: p.size,
              height: p.size * 1.35,
              borderRadius: '60% 40% 60% 40%',
              bgcolor: KHMER_NEW_YEAR_CONFIG.colors.cream,
              opacity: 0.72,
              boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
              animation: `snowFall ${p.dur}s linear ${p.delay}s infinite`,
            }}
          />
        ))}
      </Box>

      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1.1fr 0.9fr' },
          alignItems: 'center',
          minHeight: { xs: 'auto', md: 420 },
        }}
      >
        {/* Left: Real text greeting, existing orange CTA & countdown */}
        <Box sx={{ p: { xs: 3, sm: 4.5, md: 5.5 } }}>
          <Typography
            component="h1"
            sx={{
              fontWeight: 800,
              fontSize: { xs: '28px', sm: '38px', md: '44px' },
              lineHeight: 1.4,
              color: KHMER_NEW_YEAR_CONFIG.colors.goldLight,
              wordBreak: 'keep-all',
              mb: 1.5,
            }}
          >
            {t('heroTitleLine1')}
            <br />
            {t('heroTitleLine2')}
          </Typography>

          <Typography
            sx={{
              fontSize: { xs: 14.5, sm: 16 },
              lineHeight: 1.75,
              color: 'rgba(255, 248, 231, 0.9)',
              maxWidth: 460,
              mb: 3,
            }}
          >
            {t('heroSubtitle')}
          </Typography>

          <Button
            component={Link}
            href="/products"
            variant="contained"
            color="primary"
            sx={{
              fontWeight: 700,
              px: 3,
              py: 1.15,
              borderRadius: '12px',
              mb: 3.5,
            }}
          >
            {t('shopNow')}
          </Button>

          {/* Countdown to 14 April 2027 (switches to greeting after it ends) */}
          {rem?.ended ? (
            <Typography
              sx={{
                fontSize: { xs: 15, sm: 16 },
                fontWeight: 600,
                lineHeight: 1.65,
                color: KHMER_NEW_YEAR_CONFIG.colors.goldLight,
              }}
            >
              {t('greetingEnded')}
            </Typography>
          ) : (
            <Box>
              <Typography
                sx={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: 'rgba(255, 248, 231, 0.82)',
                  mb: 1.25,
                }}
              >
                {t('countdownLabel')}
              </Typography>
              <Stack direction="row" spacing={{ xs: 3, sm: 4 }}>
                {[
                  { value: rem?.days ?? '--', label: t('days') },
                  { value: rem?.hours ?? '--', label: t('hours') },
                  { value: rem?.minutes ?? '--', label: t('minutes') },
                ].map((unit) => (
                  <Box key={unit.label}>
                    <Typography
                      sx={{
                        fontSize: { xs: 28, sm: 34 },
                        fontWeight: 800,
                        lineHeight: 1.1,
                        color: KHMER_NEW_YEAR_CONFIG.colors.goldLight,
                      }}
                    >
                      {unit.value}
                    </Typography>
                    <Typography sx={{ fontSize: 12.5, color: 'rgba(255, 248, 231, 0.78)', mt: 0.35 }}>
                      {unit.label}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Box>
          )}
        </Box>

        {/* Right: Greeting poster artwork blended into crimson hero */}
        <Box
          sx={{
            position: 'relative',
            height: { xs: 280, sm: 340, md: '100%' },
            minHeight: { md: 420 },
            overflow: 'hidden',
          }}
        >
          <Box
            component="img"
            src={KHMER_NEW_YEAR_CONFIG.assets.heroGreeting}
            alt="Khmer New Year greeting illustration in traditional Khmer golden attire holding a pink lotus"
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center top',
              display: 'block',
            }}
          />
          <Box
            aria-hidden
            sx={{
              display: { xs: 'none', md: 'block' },
              position: 'absolute',
              inset: 0,
              background: `linear-gradient(90deg, ${KHMER_NEW_YEAR_CONFIG.colors.red} 0%, rgba(140,28,19,0) 24%)`,
              pointerEvents: 'none',
            }}
          />
        </Box>
      </Box>
    </Box>
  );
}

/**
 * Compact "New Year Song" button beside Categories heading.
 * Plays [SONG FILE] ONLY when clicked; automatically hidden if no song file is configured.
 */
export function KhmerSongButton() {
  const t = useTranslations('khmerNewYear');
  const songUrl = KHMER_NEW_YEAR_CONFIG.songUrl.trim();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  if (!songUrl) return null;

  const toggle = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio(songUrl);
      audioRef.current.loop = true;
      audioRef.current.onended = () => setPlaying(false);
    }
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      void audioRef.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  };

  return (
    <Button
      size="small"
      onClick={toggle}
      startIcon={playing ? <PauseRounded sx={{ fontSize: 16 }} /> : <MusicNoteRounded sx={{ fontSize: 16 }} />}
      sx={{
        bgcolor: '#191a1f',
        color: KHMER_NEW_YEAR_CONFIG.colors.cream,
        borderRadius: '999px',
        px: 2,
        py: 0.65,
        fontSize: 13,
        fontWeight: 700,
        textTransform: 'none',
        flexShrink: 0,
        '&:hover': { bgcolor: KHMER_NEW_YEAR_CONFIG.colors.red },
      }}
    >
      {playing ? t('songPause') : t('songButton')}
    </Button>
  );
}

/**
 * 3. Khmer New Year Promotion Banner: [OFFER], [START DATE] – [END DATE] with real text on left
 * and skincare silver-tray poster on right (no invented prices or dates).
 */
export function KhmerPromoBanner() {
  const t = useTranslations('khmerNewYear');

  return (
    <Box
      component="section"
      sx={{
        mt: { xs: 4, md: 5 },
        borderRadius: '20px',
        overflow: 'hidden',
        bgcolor: '#FFFFFF',
        border: `1px solid rgba(212, 160, 23, 0.28)`,
        boxShadow: '0 10px 28px rgba(25, 26, 31, 0.05)',
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
        alignItems: 'stretch',
      }}
    >
      <Stack justifyContent="center" spacing={1.5} sx={{ p: { xs: 3, sm: 4.5, md: 5.5 } }}>
        <Typography
          component="h2"
          sx={{
            fontWeight: 800,
            fontSize: { xs: 24, sm: 30 },
            lineHeight: 1.4,
            color: KHMER_NEW_YEAR_CONFIG.colors.red,
          }}
        >
          {t('promoTitle')}
        </Typography>
        <Typography fontWeight={800} fontSize={{ xs: 18, sm: 21 }} color="text.primary">
          {t('promoOffer')}
        </Typography>
        <Typography fontSize={14} color="text.secondary">
          {t('promoDates')}
        </Typography>
        <Box sx={{ pt: 1 }}>
          <Button
            component={Link}
            href="/products"
            variant="contained"
            color="primary"
            sx={{ fontWeight: 700, px: 3, py: 1, borderRadius: '12px' }}
          >
            {t('promoCta')}
          </Button>
        </Box>
      </Stack>

      <Box sx={{ minHeight: { xs: 220, md: 300 }, position: 'relative' }}>
        <Box
          component="img"
          src={KHMER_NEW_YEAR_CONFIG.assets.promoSkincare}
          alt="Khmer local skincare bottles arranged on a traditional Khmer silver tray with jasmine garlands and perfumed water"
          loading="lazy"
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      </Box>
    </Box>
  );
}

/**
 * 6 & 7. The Three Days of Khmer New Year + Three Short Cultural Articles (expandable accordion with kbach dividers).
 */
export function KhmerCulturalSections() {
  const t = useTranslations('khmerNewYear');
  const [expanded, setExpanded] = useState<string | false>('article1');

  const days = [
    { date: t('day1Date'), month: t('day1Month'), title: t('day1Title'), desc: t('day1Desc') },
    { date: t('day2Date'), month: t('day2Month'), title: t('day2Title'), desc: t('day2Desc') },
    { date: t('day3Date'), month: t('day3Month'), title: t('day3Title'), desc: t('day3Desc') },
  ];

  const articles = [
    { id: 'article1', title: t('article1Title'), body: t('article1Body') },
    { id: 'article2', title: t('article2Title'), body: t('article2Body') },
    { id: 'article3', title: t('article3Title'), body: t('article3Body') },
  ];

  return (
    <Stack spacing={{ xs: 5, md: 7 }} sx={{ mt: { xs: 5, md: 8 } }}>
      {/* 6. The Three Days */}
      <Box component="section">
        <Typography
          component="h2"
          sx={{
            fontWeight: 800,
            fontSize: { xs: 22, sm: 26 },
            lineHeight: 1.45,
            mb: 2.5,
            color: 'text.primary',
          }}
        >
          {t('threeDaysTitle')}
        </Typography>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: 2.5,
          }}
        >
          {days.map((d) => (
            <Box
              key={d.title}
              sx={{
                p: 3,
                borderRadius: '18px',
                bgcolor: '#FFFFFF',
                border: '1px solid rgba(212, 160, 23, 0.24)',
                boxShadow: '0 6px 20px rgba(25, 26, 31, 0.04)',
              }}
            >
              <Stack direction="row" spacing={1} alignItems="baseline" sx={{ mb: 1 }}>
                <Typography
                  sx={{
                    fontSize: 30,
                    fontWeight: 800,
                    lineHeight: 1,
                    color: KHMER_NEW_YEAR_CONFIG.colors.red,
                  }}
                >
                  {d.date}
                </Typography>
                <Typography
                  sx={{
                    fontSize: 13.5,
                    fontWeight: 700,
                    color: KHMER_NEW_YEAR_CONFIG.colors.red,
                  }}
                >
                  {d.month}
                </Typography>
              </Stack>
              <Typography fontWeight={800} fontSize={16} lineHeight={1.55} sx={{ mb: 0.75 }}>
                {d.title}
              </Typography>
              <Typography fontSize={14} color="text.secondary" lineHeight={1.75}>
                {d.desc}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      <KbachDivider />

      {/* 7. Three Short Cultural Articles */}
      <Box
        component="section"
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '0.36fr 0.64fr' },
          gap: { xs: 2, md: 4 },
          alignItems: 'start',
        }}
      >
        <Typography
          component="h2"
          sx={{
            fontWeight: 800,
            fontSize: { xs: 22, sm: 26 },
            lineHeight: 1.45,
            color: 'text.primary',
          }}
        >
          {t('traditionsTitle')}
        </Typography>

        <Box>
          {articles.map((a) => (
            <Accordion
              key={a.id}
              elevation={0}
              disableGutters
              expanded={expanded === a.id}
              onChange={(_, isExp) => setExpanded(isExp ? a.id : false)}
              sx={{
                bgcolor: 'transparent',
                borderBottom: '1px solid rgba(212, 160, 23, 0.3)',
                '&:before': { display: 'none' },
              }}
            >
              <AccordionSummary
                expandIcon={<ExpandMoreRounded sx={{ color: KHMER_NEW_YEAR_CONFIG.colors.red }} />}
                sx={{ px: 0, py: 0.75 }}
              >
                <Typography
                  fontWeight={750}
                  fontSize={16}
                  lineHeight={1.55}
                  sx={{ color: KHMER_NEW_YEAR_CONFIG.colors.red }}
                >
                  {a.title}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ px: 0, pt: 0, pb: 2.25 }}>
                <Typography fontSize={14.5} color="text.secondary" lineHeight={1.85}>
                  {a.body}
                </Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      </Box>
    </Stack>
  );
}
