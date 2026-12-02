import React from 'react';
import { interpolate } from 'remotion';
import { CharacterProfile } from '../types';
import { VignetteOverlay } from './Overlays';

/**
 * "Two Minutes, Then You Can Quit" — character, wardrobe, props and room.
 * Maya is a project-specific character: illustrator, night owl, fern cardigan,
 * coral headphones, round glasses. Everything below is drawn in-repo; no
 * remote assets, no charts or diagrams anywhere in the film.
 */

const INK = '#111111';

export const M = {
  night: '#16212C',
  nightDeep: '#101821',
  wall: '#1C2936',
  wallLine: '#243342',
  wood: '#4A3529',
  woodLight: '#6B4E38',
  woodDark: '#382619',
  cream: '#F4ECDE',
  creamShade: '#E2D5BE',
  fern: '#2F6F5E',
  fernDark: '#245547',
  coral: '#FF6A3D',
  gold: '#F2C14E',
  mint: '#79D8A4',
  skin: '#E8B68C',
  hair: '#2E211C',
};

export const MAYA: CharacterProfile = {
  id: 'maya',
  name: 'Maya',
  role: 'Illustrator',
  voice: 'brian',
  skinTone: M.skin,
  hairStyle: 'bun',
  hairColor: M.hair,
  hat: 'none',
  glasses: 'round',
  outfit: 'casual',
  outfitPrimary: M.fern,
  outfitSecondary: M.cream,
  outfitAccent: M.coral,
};

/* ------------------------------------------------------------------ */
/* Wardrobe                                                            */
/* ------------------------------------------------------------------ */

export const MayaCardigan: React.FC = () => (
  <g>
    {/* cream tee underneath */}
    <path
      d="M -54 -226 C -64 -180 -60 -116 -46 -104 L 46 -104 C 60 -116 64 -180 54 -226 C 36 -244 -36 -244 -54 -226 Z"
      fill={M.cream}
      stroke={INK}
      strokeWidth={4.4}
    />
    <path d="M -30 -232 C -12 -206 12 -206 30 -232" fill="none" stroke="#D8C9B2" strokeWidth={4} strokeLinecap="round" />

    {/* open fern cardigan panels */}
    <path
      d="M -56 -230 C -72 -182 -68 -108 -52 -98 L -14 -98 L -20 -228 C -32 -240 -46 -240 -56 -230 Z"
      fill={M.fern}
      stroke={INK}
      strokeWidth={4.6}
    />
    <path
      d="M 56 -230 C 72 -182 68 -108 52 -98 L 14 -98 L 20 -228 C 32 -240 46 -240 56 -230 Z"
      fill={M.fern}
      stroke={INK}
      strokeWidth={4.6}
    />
    <path d="M -20 -228 C -26 -196 -28 -150 -22 -104" fill="none" stroke={M.fernDark} strokeWidth={6} strokeLinecap="round" />
    <path d="M 20 -228 C 26 -196 28 -150 22 -104" fill="none" stroke={M.fernDark} strokeWidth={6} strokeLinecap="round" />

    {/* ribbed hem + cuffs */}
    {Array.from({ length: 7 }).map((_, i) => (
      <line key={`rib-${i}`} x1={-48 + i * 16} y1={-112} x2={-46 + i * 16} y2={-100} stroke={M.fernDark} strokeWidth={3} opacity={0.85} />
    ))}
    <rect x={-58} y={-116} width={116} height={6} rx={3} fill={M.fernDark} opacity={0.55} />

    {/* buttons on the right panel */}
    {[-196, -166, -136].map((y, i) => (
      <circle key={`btn-${i}`} cx={22} cy={y} r={5.5} fill={M.cream} stroke={INK} strokeWidth={2.4} />
    ))}

    {/* enamel pin */}
    <g transform="translate(-40 -198)">
      <polygon points="0,-11 3.4,-3.4 11.6,-3.4 5,-2 7.2,10 0,5 -7.2,10 -5,-2 -11.6,-3.4 -3.4,-3.4" fill={M.gold} stroke={INK} strokeWidth={2} />
    </g>
  </g>
);

export const MayaHeadphones: React.FC = () => (
  <g>
    <path d="M -62 -12 C -66 -82 62 -82 62 -12" fill="none" stroke="#23262C" strokeWidth={12} strokeLinecap="round" />
    <path d="M -58 -16 C -62 -72 58 -72 58 -16" fill="none" stroke="#3C424C" strokeWidth={4} strokeLinecap="round" />
    <rect x={-82} y={-26} width={30} height={50} rx={13} fill={M.coral} stroke={INK} strokeWidth={4} />
    <rect x={52} y={-26} width={30} height={50} rx={13} fill={M.coral} stroke={INK} strokeWidth={4} />
    <rect x={-76} y={-16} width={14} height={28} rx={7} fill="#2A2C32" stroke={INK} strokeWidth={2.4} />
    <rect x={56} y={-16} width={14} height={28} rx={7} fill="#2A2C32" stroke={INK} strokeWidth={2.4} />
  </g>
);

/* ------------------------------------------------------------------ */
/* Props (physical objects only — no charts, maps or diagrams)         */
/* ------------------------------------------------------------------ */

const Forearm: React.FC = () => (
  <g>
    <line x1={-46} y1={-16} x2={-4} y2={-3} stroke={INK} strokeWidth={21} strokeLinecap="round" />
    <line x1={-46} y1={-16} x2={-4} y2={-3} stroke={M.skin} strokeWidth={15} strokeLinecap="round" />
  </g>
);

const Fist: React.FC<{ ry?: number }> = ({ ry = 19 }) => (
  <g>
    <ellipse cx={0} cy={0} rx={17} ry={ry} fill={M.skin} stroke={INK} strokeWidth={3.6} />
    <path d="M -9 -9 Q 3 -1 -6 11" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
    <path d="M 6 -11 Q 13 -1 6 9" fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />
  </g>
);

export const PropPhone: React.FC<{ glow?: number; withHand?: boolean }> = ({ glow = 0.8, withHand = true }) => (
  <g>
    {withHand && <Forearm />}
    <g transform="translate(34 10) rotate(-9)">
      <rect x={-24} y={-40} width={48} height={80} rx={8} fill="#14161A" stroke={INK} strokeWidth={4} />
      <rect x={-19} y={-33} width={38} height={64} rx={4} fill="#9FD8F5" />
      <rect x={-19} y={-33} width={38} height={64} rx={4} fill="url(#maya-screen)" opacity={0.9} />
      <rect x={-14} y={-26} width={17} height={11} rx={3} fill="#EAF7FF" opacity={0.9} />
      <rect x={-14} y={-10} width={28} height={4} rx={2} fill="#5E8FA8" opacity={0.8} />
      <rect x={-14} y={-3} width={20} height={4} rx={2} fill="#5E8FA8" opacity={0.6} />
      <rect x={-10} y={14} width={20} height={5} rx={2.5} fill="#4C7A92" opacity={0.75} />
      <circle cx={0} cy={34} r={3} fill="#39424C" />
    </g>
    {withHand && <Fist />}
    <defs>
      <linearGradient id="maya-screen" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#DFF4FF" stopOpacity={glow} />
        <stop offset="100%" stopColor="#8CC6E4" stopOpacity={glow * 0.5} />
      </linearGradient>
    </defs>
  </g>
);

export const PropTimer: React.FC<{ progress?: number; label?: string; size?: number; withHand?: boolean }> = ({ progress = 0.1, label, size = 1, withHand = true }) => {
  const p = Math.min(1, Math.max(0, progress));
  const angle = -90 + p * 360;
  return (
    <g transform={`scale(${size})`}>
      {withHand && <Forearm />}
      <g transform="translate(34 8)">
        <rect x={-40} y={-30} width={80} height={80} rx={13} fill="#E9503D" stroke={INK} strokeWidth={4.4} />
        <rect x={-40} y={-30} width={80} height={14} rx={7} fill="#C53E2E" stroke={INK} strokeWidth={3} />
        <rect x={-12} y={-42} width={24} height={14} rx={4} fill="#F4ECDE" stroke={INK} strokeWidth={3.2} />
        <circle cx={0} cy={14} r={29} fill={M.cream} stroke={INK} strokeWidth={4} />
        {Array.from({ length: 12 }).map((_, i) => (
          <line
            key={`tt-${i}`}
            x1={0}
            y1={14 - 29}
            x2={0}
            y2={14 - (i % 3 === 0 ? 23 : 26)}
            stroke="#8B8375"
            strokeWidth={i % 3 === 0 ? 2.4 : 1.5}
            transform={`rotate(${i * 30} 0 14)`}
          />
        ))}
        <line x1={0} y1={14} x2={0} y2={-10} stroke={INK} strokeWidth={3.6} strokeLinecap="round" transform={`rotate(${angle} 0 14)`} />
        <circle cx={0} cy={14} r={3.6} fill={M.coral} stroke={INK} strokeWidth={1.8} />
        {label && (
          <text x={0} y={82} textAnchor="middle" fontFamily="'TechMono', monospace" fontWeight={700} fontSize={20} fill={M.cream}>
            {label}
          </text>
        )}
      </g>
      {withHand && <Fist ry={21} />}
    </g>
  );
};

export const PropNotebookPen: React.FC<{ frame: number; write?: number }> = ({ frame, write = 0.4 }) => {
  const w = Math.min(1, Math.max(0, write));
  const jitter = Math.sin(frame * 1.6) * 1.8;
  return (
    <g>
      <Forearm />
      {/* notebook held at the hand, slightly to the right */}
      <g transform="translate(46 -2) rotate(-6)">
        <rect x={-62} y={-34} width={124} height={74} rx={4} fill="#E7DBC5" stroke={INK} strokeWidth={4} />
        <rect x={-57} y={-29} width={57} height={64} rx={3} fill={M.cream} stroke="#C9B99F" strokeWidth={2} />
        <rect x={2} y={-29} width={55} height={64} rx={3} fill={M.cream} stroke="#C9B99F" strokeWidth={2} />
        {Array.from({ length: 4 }).map((_, i) => (
          <line key={`ln-${i}`} x1={-50} y1={-18 + i * 13} x2={-10} y2={-18 + i * 13} stroke="#D3C4AC" strokeWidth={2} />
        ))}
        <line x1={-50} y1={-18} x2={-50 + 34 * w} y2={-18} stroke="#3D3A36" strokeWidth={3} strokeLinecap="round" />
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={`sp-${i}`} cx={-52} cy={-24 + i * 13} r={3.4} fill="#B4A48A" stroke={INK} strokeWidth={1.4} />
        ))}
      </g>
      {/* pen angled into the page from the fist */}
      <g transform={`rotate(35) translate(${jitter} 0)`}>
        <rect x={-5} y={-34} width={10} height={48} rx={3} fill={M.coral} stroke={INK} strokeWidth={3} />
        <rect x={-5} y={-34} width={10} height={9} rx={2} fill={M.gold} stroke={INK} strokeWidth={2.2} />
        <polygon points="-5,14 5,14 0,22" fill="#F4ECDE" stroke={INK} strokeWidth={2.6} />
      </g>
      <Fist />
    </g>
  );
};

export const PropTwoFingers: React.FC = () => (
  <g>
    <Forearm />
    <rect x={-4} y={-56} width={16} height={58} rx={8} fill={M.skin} stroke={INK} strokeWidth={3.4} />
    <rect x={16} y={-48} width={16} height={50} rx={8} fill={M.skin} stroke={INK} strokeWidth={3.4} />
    <ellipse cx={9} cy={2} rx={20} ry={19} fill={M.skin} stroke={INK} strokeWidth={3.6} />
    <path d="M 26 -6 Q 36 4 24 14" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
  </g>
);

export const PropMug: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    <path d={`M -10 -34 C ${-16 + Math.sin(frame * 0.09) * 6} -52 ${6 + Math.cos(frame * 0.07) * 6} -58 ${-2 + Math.sin(frame * 0.05) * 5} -76`} fill="none" stroke="#C9C2B6" strokeWidth={4} strokeLinecap="round" opacity={0.55} />
    <rect x={-32} y={-30} width={64} height={58} rx={9} fill={M.cream} stroke={INK} strokeWidth={4} />
    <path d="M 32 -18 C 56 -18 56 16 32 16" fill="none" stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={-30} rx={32} ry={9} fill="#3A2A22" stroke={INK} strokeWidth={3.4} />
    <rect x={-22} y={-6} width={44} height={6} rx={3} fill={M.fern} opacity={0.5} />
  </g>
);

export const PropPaperStack: React.FC<{ frame: number }> = ({ frame }) => (
  <g>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <rect
        key={`paper-${i}`}
        x={-70 + (i % 3) * 5}
        y={-i * 7}
        width={140}
        height={10}
        rx={2}
        fill={i % 2 ? '#EFE4CE' : '#F6EFE2'}
        stroke={INK}
        strokeWidth={2.6}
        transform={`rotate(${(i % 2 ? -1 : 1) * (1 + (i % 3))} ${-70 + (i % 3) * 5} ${-i * 7})`}
      />
    ))}
    <line x1={-52} y1={-38} x2={34} y2={-40} stroke="#B9AA92" strokeWidth={3} opacity={0.8} transform={`rotate(${Math.sin(frame * 0.03) * 0.6} 0 0)`} />
  </g>
);

/* ------------------------------------------------------------------ */
/* Room                                                                */
/* ------------------------------------------------------------------ */

export const NightRoom: React.FC<{ frame: number; deskY?: number }> = ({ frame, deskY = 880 }) => {
  const lampGlow = 0.16 + 0.02 * Math.sin(frame * 0.05);
  return (
    <div style={{ position: 'absolute', inset: 0, backgroundColor: M.night, overflow: 'hidden' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id="room-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B2936" />
            <stop offset="70%" stopColor="#16212C" />
            <stop offset="100%" stopColor="#121A23" />
          </linearGradient>
          <radialGradient id="lamp-pool" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFD9A0" stopOpacity={0.3} />
            <stop offset="55%" stopColor="#FFC98E" stopOpacity={0.1} />
            <stop offset="100%" stopColor="#FFC98E" stopOpacity={0} />
          </radialGradient>
          <radialGradient id="moon-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#CFE6F5" stopOpacity={0.5} />
            <stop offset="100%" stopColor="#CFE6F5" stopOpacity={0} />
          </radialGradient>
        </defs>

        <rect width={1920} height={1080} fill="url(#room-wall)" />

        {/* wall panels */}
        {Array.from({ length: 11 }).map((_, i) => (
          <line key={`panel-${i}`} x1={i * 190 + 40} y1={0} x2={i * 190 + 40} y2={deskY} stroke={M.wallLine} strokeWidth={2} opacity={0.55} />
        ))}
        <line x1={0} y1={150} x2={1920} y2={150} stroke={M.wallLine} strokeWidth={2} opacity={0.5} />

        {/* window with a night sky */}
        <g transform="translate(1372 118)">
          <rect x={0} y={0} width={420} height={470} rx={8} fill="#0C141D" stroke="#2C3B4A" strokeWidth={10} />
          <rect x={16} y={16} width={388} height={438} fill="#0A121B" />
          <circle cx={300} cy={92} r={54} fill="#DCE8F2" opacity={0.9} />
          <circle cx={282} cy={80} r={46} fill="#0A121B" opacity={0.55} />
          <circle cx={300} cy={92} r={120} fill="url(#moon-halo)" />
          {Array.from({ length: 22 }).map((_, i) => {
            const sx = 30 + ((i * 97) % 360);
            const sy = 40 + ((i * 137) % 380);
            return <circle key={`star-${i}`} cx={sx} cy={sy} r={i % 6 === 0 ? 2.4 : 1.4} fill="#CFE0EE" opacity={0.35 + 0.3 * Math.sin(frame * 0.02 + i)} />;
          })}
          <line x1={210} y1={0} x2={210} y2={470} stroke="#2C3B4A" strokeWidth={8} />
          <line x1={0} y1={236} x2={420} y2={236} stroke="#2C3B4A" strokeWidth={7} />
          <rect x={-14} y={462} width={448} height={16} rx={5} fill="#2C3B4A" />
        </g>

        {/* pendant lamp, warm cone down onto the desk */}
        <g transform="translate(760 0)">
          <line x1={0} y1={0} x2={0} y2={96} stroke="#2A323C" strokeWidth={5} />
          <path d="M -46 96 L 46 96 L 74 140 L -74 140 Z" fill={M.coral} stroke={INK} strokeWidth={5} />
          <ellipse cx={0} cy={140} rx={26} ry={8} fill="#FFE7B8" stroke={INK} strokeWidth={3} />
          <polygon points="-26,144 26,144 300,760 -300,760" fill="#FFD9A0" opacity={lampGlow} />
        </g>
        <ellipse cx={760} cy={deskY - 60} rx={470} ry={150} fill="url(#lamp-pool)" />

        {/* wall shelf with a couple of books, no data anywhere */}
        <g transform="translate(100 300)">
          <rect x={-10} y={0} width={250} height={12} rx={3} fill={M.woodLight} stroke={INK} strokeWidth={3.4} />
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={`book-${i}`}
              x={18 + i * 26}
              y={-64 + (i % 2) * 6}
              width={18}
              height={64 - (i % 2) * 6}
              rx={2}
              fill={[M.fern, M.coral, M.gold, '#3C5A73'][i]}
              stroke={INK}
              strokeWidth={2.6}
            />
          ))}
          <rect x={128} y={-34} width={44} height={34} rx={4} fill="#7C8B99" stroke={INK} strokeWidth={2.6} />
          <circle cx={150} cy={-16} r={8} fill={M.cream} opacity={0.45} />
        </g>

        {/* floor */}
        <rect x={0} y={deskY + 40} width={1920} height={1080 - deskY - 40} fill="#0D141B" />
        <line x1={0} y1={deskY + 40} x2={1920} y2={deskY + 40} stroke="#243140" strokeWidth={4} />

        {/* film grain */}
        {Array.from({ length: 70 }).map((_, i) => {
          const gx = (i * 317) % 1900;
          const gy = (i * 193) % 1060;
          return <circle key={`grain-${i}`} cx={gx} cy={gy} r={i % 5 === 0 ? 1.8 : 1} fill="#D7E2EC" opacity={0.045} />;
        })}
      </svg>
      <VignetteOverlay tone="dark" />
    </div>
  );
};

export const DeskShadow: React.FC<{ x: number; y?: number; rx?: number; ry?: number }> = ({ x, y = 822, rx = 54, ry = 10 }) => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#120C08" opacity={0.4} />
);

export const DeskSlab: React.FC<{ frame: number; y?: number; children?: React.ReactNode }> = ({ frame, y = 880, children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
    <defs>
      <linearGradient id="desk-front" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#3A281E" />
        <stop offset="45%" stopColor="#2E2018" />
        <stop offset="100%" stopColor="#1B1310" />
      </linearGradient>
    </defs>
    {/* desk surface */}
    <rect x={-40} y={y} width={2000} height={40} fill={M.woodLight} stroke={INK} strokeWidth={4} />
    <rect x={-40} y={y + 34} width={2000} height={1080 - y - 34} fill="url(#desk-front)" />
    <rect x={-40} y={y + 34} width={2000} height={10} fill={M.woodDark} opacity={0.6} />
    <line x1={-40} y1={y + 44} x2={1960} y2={y + 44} stroke="#5A4232" strokeWidth={2} opacity={0.5} />
    {Array.from({ length: 16 }).map((_, i) => (
      <line
        key={`grain-desk-${i}`}
        x1={-30 + i * 130}
        y1={y + 52 + (i % 3) * 14}
        x2={-30 + i * 130 + 90}
        y2={y + 52 + (i % 3) * 14}
        stroke={M.woodDark}
        strokeWidth={2.6}
        opacity={0.5}
      />
    ))}
    {/* soft lamp pool on the desk */}
    <ellipse cx={760} cy={y + 26} rx={420} ry={30} fill="#FFD9A0" opacity={0.14} />
    {children}
    {/* a pencil and a stray eraser give the desk some life */}
    <g transform={`translate(1640 ${y - 4}) rotate(-9)`}>
      <rect x={-70} y={-7} width={140} height={14} rx={3} fill={M.gold} stroke={INK} strokeWidth={3} />
      <polygon points="-70,-7 -92,0 -70,7" fill={M.cream} stroke={INK} strokeWidth={3} />
      <polygon points="-92,0 -84,-4 -84,4" fill={INK} />
      <rect x={54} y={-7} width={16} height={14} rx={2} fill="#C4506A" stroke={INK} strokeWidth={3} />
    </g>
    <g transform={`translate(1330 ${y + 12})`}>
      <rect x={-26} y={-12} width={52} height={24} rx={5} fill="#E58FA6" stroke={INK} strokeWidth={3} />
      <rect x={-16} y={-12} width={32} height={8} rx={3} fill="#F2B7C6" opacity={0.8} />
    </g>
  </svg>
);

export const panX = (frame: number, from: number, to: number, duration: number, easing?: (t: number) => number): number => {
  const t = Math.min(1, Math.max(0, frame / Math.max(1, duration)));
  const e = easing ? easing(t) : t;
  return interpolate(e, [0, 1], [from, to]);
};
