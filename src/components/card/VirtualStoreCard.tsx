'use client';

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { flushSync } from 'react-dom';
import { QRCodeSVG } from 'qrcode.react';
import { toPng } from 'html-to-image';
import LogoMark from '@/components/shop/LogoMark';
import { useCountdown } from '@/hooks/useCountdown';
import { money, dateShort } from '@/lib/format';
import type { Mode, OrderStatus } from '@/lib/api/types';
import styles from './VirtualStoreCard.module.css';

export interface VirtualStoreCardProps {
  shopName: string;
  shopUrl: string;
  /** Logo image URL; the built-in metallic mark is used when empty. */
  logo?: string | null;
  customerName: string;
  orderNumber: string;
  itemCount: number;
  total: number;
  mode: Mode;
  /** ISO date of the order. */
  date: string;
  status: OrderStatus;
  /** ISO expiry; the countdown only shows while PENDING. */
  expiresAt: string;
  telegramDeepLink?: string | null;
  trackingUrl: string;
  /** serverTime - clientTime, so the countdown follows the server clock. */
  serverOffsetMs?: number;
  /** Controlled flip state (e.g. from a Flip button). */
  flipped?: boolean;
  onFlippedChange?: (flipped: boolean) => void;
  /** Flip on mouse hover on desktop (default true). */
  hoverFlip?: boolean;
}

export interface VirtualStoreCardHandle {
  /** Renders the front of the card flat and returns it as a PNG data URL. */
  toPng: () => Promise<string>;
}

type Visual = 'pending' | 'checking' | 'paid' | 'expired';

function visualOf(status: OrderStatus, expired: boolean): Visual {
  if (status === 'SUCCESS' || status === 'COMPLETED') return 'paid';
  if (status === 'ABANDONED' || status === 'CANCELLED') return 'expired';
  if (status === 'PAYMENT_SUBMITTED') return 'checking';
  return expired ? 'expired' : 'pending';
}

const card = {
  amountToPay: 'Amount to pay',
  amountPaid: 'Amount paid',
  expiresIn: 'Expires in',
  scanToPay: 'SCAN TO PAY',
  scanToTrack: 'SCAN TO TRACK',
  expired: 'EXPIRED',
  official: 'OFFICIAL STORE',
  customer: 'CUSTOMER',
  payment: 'PAYMENT',
  date: 'DATE',
  showCard: 'Show this card to confirm your order',
  badge: {
    pending: 'AWAITING PAYMENT',
    checking: 'CHECKING PAYMENT',
    paid: 'PAID',
    expired: 'EXPIRED',
  } as Record<Visual, string>,
  payment_: {
    pending: 'Unpaid',
    checking: 'Checking',
    paid: 'Paid · KHQR',
    expired: '—',
  } as Record<Visual, string>,
};

function Brand({ logo, size = 28 }: { logo?: string | null; size?: number }) {
  if (!logo) return <LogoMark size={size} metallic />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={logo} alt="" width={size} height={size} style={{ borderRadius: 8, objectFit: 'cover' }} />;
}

function Waves() {
  return (
    <svg className={styles.waves} viewBox="0 0 440 278" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="vsc-silver" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="35%" stopColor="#e5e7eb" stopOpacity="0.55" />
          <stop offset="65%" stopColor="#9ca3af" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path
          key={i}
          d={`M-10 ${150 + i * 9} C 90 ${96 + i * 11}, 210 ${236 - i * 4}, 450 ${118 + i * 10}`}
          fill="none"
          stroke="url(#vsc-silver)"
          strokeWidth={i === 2 ? 1.4 : 0.8}
          opacity={0.2 + (i === 2 ? 0.12 : 0)}
        />
      ))}
    </svg>
  );
}

function Badge({ visual }: { visual: Visual }) {
  const cls = {
    pending: styles.badgePending,
    checking: styles.badgeChecking,
    paid: styles.badgePaid,
    expired: styles.badgeExpired,
  }[visual];
  return (
    <span className={`${styles.badge} ${cls}`} role="status">
      {visual === 'checking' && <span className={styles.spinner} />}
      {visual === 'paid' && (
        <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden>
          <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {card.badge[visual]}
    </span>
  );
}

type QrPhase = 'pay' | 'check' | 'track';

function QrBlock({ visual, phase, payLink, trackingUrl }: { visual: Visual; phase: QrPhase; payLink: string | null; trackingUrl: string }) {
  const expired = visual === 'expired';
  const payValue = payLink ?? trackingUrl;
  const caption = expired ? card.expired : phase === 'pay' && payLink ? card.scanToPay : card.scanToTrack;
  return (
    <div className={styles.qrCol}>
      <div className={styles.qrFrame}>
        <div className={`${styles.qrLayer} ${phase === 'pay' ? '' : styles.hidden} ${expired ? styles.qrExpired : ''}`}>
          <QRCodeSVG value={payValue} size={72} level="M" bgColor="#ffffff" fgColor="#191a1f" />
        </div>
        <div className={`${styles.qrLayer} ${phase === 'check' ? '' : styles.hidden}`}>
          {phase === 'check' && (
            <span className={styles.check}>
              <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden>
                <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          )}
        </div>
        <div className={`${styles.qrLayer} ${phase === 'track' ? '' : styles.hidden}`}>
          <QRCodeSVG value={trackingUrl} size={72} level="M" bgColor="#ffffff" fgColor="#191a1f" />
        </div>
        {expired && (
          <div className={styles.qrExpiredLabel}><span>{card.expired}</span></div>
        )}
      </div>
      <span className={`${styles.qrCaption} ${expired ? styles.qrCaptionExpired : ''}`}>{caption}</span>
    </div>
  );
}

interface FaceProps extends VirtualStoreCardProps {
  visual: Visual;
  phase: QrPhase;
  countdown: { label: string; msLeft: number };
}

function FrontFace(p: FaceProps & { className: string; animated?: boolean }) {
  const paid = p.visual === 'paid';
  return (
    <div className={p.className}>
      <Waves />
      {p.animated && <div className={styles.sheen} />}
      <div className={styles.top}>
        <div className={styles.brand}>
          <Brand logo={p.logo} />
          <div style={{ minWidth: 0 }}>
            <div className={styles.shopName}>{p.shopName}</div>
            <div className={styles.official}>{card.official}</div>
          </div>
        </div>
        <Badge visual={p.visual} />
      </div>

      <div className={styles.bottom}>
        <div style={{ minWidth: 0 }}>
          <div className={styles.amountLabel}>{paid ? card.amountPaid : card.amountToPay}</div>
          <div className={styles.amount}>{money(p.total)}</div>
          <div className={styles.meta}>
            Order {p.orderNumber} · {p.itemCount} {p.itemCount === 1 ? 'item' : 'items'} · {p.mode === 'WHOLESALE' ? 'Wholesale' : 'Retail'}
          </div>
          {p.visual === 'pending' && (
            <div className={`${styles.countdown} ${p.countdown.msLeft < 5 * 60_000 ? styles.urgent : ''}`}>
              {card.expiresIn} <b>{p.countdown.label}</b>
            </div>
          )}
        </div>
        <QrBlock visual={p.visual} phase={p.phase} payLink={p.telegramDeepLink ?? null} trackingUrl={p.trackingUrl} />
      </div>
    </div>
  );
}

function BackFace(p: FaceProps & { className: string }) {
  return (
    <div className={p.className}>
      <div className={styles.stripe} />
      <div className={styles.sigRow}>
        <div className={styles.sigStrip}>{p.orderNumber}</div>
        <div className={styles.modeBox}>{p.mode === 'WHOLESALE' ? 'WHS' : 'RTL'}</div>
      </div>
      <div className={styles.infoRow}>
        <div style={{ minWidth: 0 }}>
          <div className={styles.infoLabel}>{card.customer}</div>
          <div className={styles.infoValue}>{p.customerName}</div>
        </div>
        <div style={{ minWidth: 0 }}>
          <div className={styles.infoLabel}>{card.payment}</div>
          <div className={styles.infoValue}>{card.payment_[p.visual]}</div>
        </div>
        <div style={{ minWidth: 0 }}>
          <div className={styles.infoLabel}>{card.date}</div>
          <div className={styles.infoValue}>{dateShort(p.date)}</div>
        </div>
      </div>
      <div className={styles.backFooter}>
        <span className={styles.backNote}>{card.showCard}</span>
        <span className={styles.miniBrand}>
          <Brand logo={p.logo} size={16} />
          {p.shopName}
        </span>
      </div>
    </div>
  );
}

/**
 * Virtual store card shown on the payment and order pages.
 * 3D card with an orange PVC core; front = amount, status and QR, back = order details.
 */
const VirtualStoreCard = forwardRef<VirtualStoreCardHandle, VirtualStoreCardProps>(function VirtualStoreCard(props, ref) {
  const { status, expiresAt, serverOffsetMs = 0, hoverFlip = true, flipped: flippedProp, onFlippedChange } = props;
  const countdown = useCountdown(expiresAt, serverOffsetMs, status === 'PENDING');
  const visual = visualOf(status, status === 'PENDING' && countdown.expired);

  // QR phase with the success animation: pay QR fades -> check -> tracking QR
  const [phase, setPhase] = useState<QrPhase>(visual === 'paid' ? 'track' : 'pay');
  const prevVisual = useRef<Visual>(visual);
  useEffect(() => {
    const prev = prevVisual.current;
    prevVisual.current = visual;
    if (visual === 'paid' && prev !== 'paid') {
      setPhase('check');
      const id = setTimeout(() => setPhase('track'), 1600);
      return () => clearTimeout(id);
    }
    if (visual !== 'paid') setPhase('pay');
    return undefined;
  }, [visual]);

  // flip state (controlled or not)
  const [flippedState, setFlippedState] = useState(false);
  const flipped = flippedProp ?? flippedState;
  const setFlipped = useCallback((v: boolean) => {
    if (flippedProp === undefined) setFlippedState(v);
    onFlippedChange?.(v);
  }, [flippedProp, onFlippedChange]);

  const onTap = () => {
    // desktop flips on hover; taps flip on touch screens
    const touch = typeof window !== 'undefined' && window.matchMedia('(hover: none), (pointer: coarse)').matches;
    if (touch || !hoverFlip) setFlipped(!flipped);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setFlipped(!flipped);
    }
  };

  // scale down to the container width on small screens
  const fitRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = fitRef.current;
    if (!el) return;
    const update = () => setScale(Math.min(1, el.clientWidth / 440));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // PNG export renders a flat copy of the front face off-screen
  const [exporting, setExporting] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => ({
    toPng: async () => {
      flushSync(() => setExporting(true));
      try {
        await new Promise((r) => requestAnimationFrame(() => r(null)));
        const node = exportRef.current;
        if (!node) throw new Error('Card is not ready');
        const opts = { pixelRatio: 3, cacheBust: true, backgroundColor: 'transparent' };
        try {
          return await toPng(node, opts);
        } catch {
          // web fonts can fail to embed (e.g. blocked CSS); retry without them
          return await toPng(node, { ...opts, skipFonts: true });
        }
      } finally {
        setExporting(false);
      }
    },
  }), []);

  const faceProps: FaceProps = { ...props, visual, phase, countdown };
  const label = `${props.shopName} — order ${props.orderNumber}, ${money(props.total)}, ${card.badge[visual]}`;

  return (
    <div ref={fitRef} className={styles.fit} style={{ height: 278 * scale }}>
      <div className={styles.scaler} style={{ transform: `scale(${scale})` }}>
        <div
          className={`${styles.scene} ${hoverFlip ? styles.hoverFlip : ''}`}
          onClick={onTap}
          onKeyDown={onKey}
          role="button"
          tabIndex={0}
          aria-pressed={flipped}
          aria-label={label}
        >
          <div className={styles.entrance}>
            <div className={`${styles.flipper} ${flipped ? styles.flipped : ''}`}>
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className={`${styles.core} ${styles[`core${i}`]}`} />
              ))}
              <FrontFace {...faceProps} className={`${styles.face} ${styles.front}`} animated />
              <BackFace {...faceProps} className={`${styles.face} ${styles.back}`} />
            </div>
          </div>
        </div>
      </div>

      {exporting && (
        <div className={styles.exportHost} aria-hidden>
          <div ref={exportRef} style={{ padding: 0 }}>
            <FrontFace {...faceProps} phase={visual === 'paid' ? 'track' : 'pay'} className={`${styles.face} ${styles.flat}`} />
          </div>
        </div>
      )}
    </div>
  );
});

export default VirtualStoreCard;
