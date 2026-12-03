import React from 'react';
import { interpolate } from 'remotion';
import { CharacterProfile } from '../types';

/**
 * "The Man Who Robbed His Own Prison" — cast, wardrobe, props and sets.
 * Every element is drawn in-repo with primitives; no remote assets.
 */

export const INK = '#111111';

export const P = {
  stone: '#4A443B',
  stoneMid: '#3B362F',
  stoneDark: '#2B2721',
  mortar: '#57503F',
  floor: '#241F1A',
  floorLight: '#2E2820',
  dirt: '#5B4130',
  dirtDark: '#3F2C20',
  dirtLight: '#7A5940',
  orange: '#E4622A',
  orangeDark: '#B14A1C',
  orangeLight: '#F08049',
  navy: '#233046',
  navyLight: '#33455F',
  steel: '#5E666A',
  steelDark: '#3C4346',
  steelLight: '#8A9396',
  concrete: '#5A5852',
  concreteDark: '#413F3A',
  cash: '#C9D6C4',
  cashDark: '#A6BA9F',
  band: '#E8C15A',
  moon: '#CFE2EE',
  bulb: '#FFD9A0',
  alarm: '#C9483A',
  skinW: '#C98A5E',
  skinI: '#9C6B47',
  skinG: '#D8A278',
  hairW: '#2B2320',
  hairI: '#8E8A82',
  cream: '#EFE6D4',
  dawnLow: '#C98A5E',
  dawnMid: '#5B5470',
  dawnHigh: '#27324C',
};

/* ---------------------------------- cast --------------------------------- */

export const WALT: CharacterProfile = {
  id: 'walt',
  name: 'Walt',
  role: 'The digger',
  voice: 'brian',
  skinTone: P.skinW,
  hairStyle: 'shortCrop',
  hairColor: P.hairW,
  hat: 'none',
  glasses: 'none',
  outfit: 'casual',
  outfitPrimary: P.orange,
  outfitSecondary: P.orangeDark,
  outfitAccent: P.cream,
};

export const IKE: CharacterProfile = {
  id: 'ike',
  name: 'Ike',
  role: 'Cellmate',
  skinTone: P.skinI,
  hairStyle: 'bald',
  hairColor: P.hairI,
  hat: 'none',
  glasses: 'none',
  outfit: 'casual',
  outfitPrimary: '#7C8285',
  outfitSecondary: '#5E6467',
  outfitAccent: '#A7ADAF',
};

export const GUARD: CharacterProfile = {
  id: 'guard',
  name: 'Guard',
  role: 'Corrections officer',
  skinTone: P.skinG,
  hairStyle: 'shortCrop',
  hairColor: '#3A2E26',
  hat: 'none',
  glasses: 'none',
  outfit: 'uniform',
  outfitPrimary: P.navy,
  outfitSecondary: P.navyLight,
  outfitAccent: '#C7B382',
};

export const GUARD2: CharacterProfile = {
  id: 'guard2',
  name: 'Guard',
  role: 'Corrections officer',
  skinTone: '#B9825A',
  hairStyle: 'bald',
  hairColor: '#2E241C',
  hat: 'none',
  glasses: 'none',
  outfit: 'uniform',
  outfitPrimary: '#2A3A50',
  outfitSecondary: '#3A4E68',
  outfitAccent: '#C7B382',
};

/* -------------------------------- wardrobe ------------------------------- */

export const Jumpsuit: React.FC<{ muddy?: number }> = ({ muddy = 0 }) => {
  const m = Math.min(1, Math.max(0, muddy));
  return (
    <g>
      {/* orange coverall over the base body */}
      <path
        d="M -56 -232 C -70 -190 -66 -118 -54 -100 L 54 -100 C 66 -118 70 -190 56 -232 C 34 -246 -34 -246 -56 -232 Z"
        fill={P.orange}
        stroke={INK}
        strokeWidth={4.6}
      />
      {/* collar */}
      <path d="M -26 -236 L 0 -206 L 26 -236" fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -26 -236 L 0 -206 L 26 -236 L 14 -240 L 0 -220 L -14 -240 Z" fill={P.orangeDark} opacity={0.85} />
      {/* centre zip */}
      <line x1={0} y1={-206} x2={0} y2={-104} stroke={P.orangeDark} strokeWidth={5} />
      {Array.from({ length: 7 }).map((_, i) => (
        <line key={`zip-${i}`} x1={-4} y1={-198 + i * 13} x2={4} y2={-198 + i * 13} stroke={P.orangeDark} strokeWidth={2.2} />
      ))}
      {/* chest patch */}
      <rect x={-46} y={-196} width={30} height={20} rx={3} fill={P.cream} stroke={INK} strokeWidth={2.6} />
      <line x1={-41} y1={-190} x2={-23} y2={-190} stroke="#9C9486" strokeWidth={2} />
      <line x1={-41} y1={-184} x2={-28} y2={-184} stroke="#9C9486" strokeWidth={2} />
      {/* seams */}
      <path d="M -52 -150 C -40 -142 -20 -142 -8 -150" fill="none" stroke={P.orangeDark} strokeWidth={4} opacity={0.9} />
      <path d="M 52 -150 C 40 -142 20 -142 8 -150" fill="none" stroke={P.orangeDark} strokeWidth={4} opacity={0.9} />
      {/* dirt from the tunnel */}
      {m > 0 && (
        <g opacity={0.55 * m}>
          <ellipse cx={-26} cy={-132} rx={22} ry={12} fill={P.dirt} />
          <ellipse cx={22} cy={-118} rx={17} ry={9} fill={P.dirtDark} />
          <ellipse cx={2} cy={-172} rx={13} ry={7} fill={P.dirt} opacity={0.8} />
          <ellipse cx={-10} cy={-112} rx={11} ry={6} fill={P.dirtDark} opacity={0.9} />
        </g>
      )}
    </g>
  );
};

export const Beard: React.FC = () => (
  <g>
    <path
      d="M -48 18 C -44 56 -24 76 0 76 C 24 76 44 56 48 18 C 40 30 20 38 0 38 C -20 38 -40 30 -48 18 Z"
      fill="#6E6A62"
      stroke={INK}
      strokeWidth={3.2}
    />
    <path d="M -22 34 C -8 44 8 44 22 34" fill="none" stroke="#6F6B63" strokeWidth={2.6} strokeLinecap="round" />
    <path d="M -22 56 C -8 62 8 62 22 56" fill="none" stroke="#6F6B63" strokeWidth={2.4} strokeLinecap="round" opacity={0.7} />
  </g>
);

export const GuardCap: React.FC<{ tilt?: number }> = ({ tilt = 0 }) => (
  <g transform={`rotate(${tilt})`}>
    <path d="M -66 -38 C -60 -84 60 -84 66 -38 L 66 -30 L -66 -30 Z" fill={P.navy} stroke={INK} strokeWidth={4} />
    <path d="M -70 -30 L 70 -30 L 66 -18 L -66 -18 Z" fill={P.navy} stroke={INK} strokeWidth={4} />
    <path d="M -52 -34 L 52 -34 L 48 -26 L -48 -26 Z" fill={P.navyLight} />
    <circle cx={0} cy={-52} r={9} fill={P.band} stroke={INK} strokeWidth={3} />
    <path d="M -66 -34 C -20 -26 20 -26 66 -34" fill="none" stroke="#0E141F" strokeWidth={3} opacity={0.8} />
  </g>
);

export const PrisonVest: React.FC = () => (
  <g>
    <path
      d="M -54 -232 C -64 -188 -62 -120 -50 -102 L 50 -102 C 62 -120 64 -188 54 -232 C 32 -244 -32 -244 -54 -232 Z"
      fill="#7C8285"
      stroke={INK}
      strokeWidth={4.4}
    />
    <path d="M -34 -230 C -24 -206 -8 -196 0 -196 C 8 -196 24 -206 34 -230" fill="none" stroke={INK} strokeWidth={3.6} />
    <path d="M -20 -230 C -12 -214 12 -214 20 -230" fill="none" stroke="#5E6467" strokeWidth={3} />
    {Array.from({ length: 5 }).map((_, i) => (
      <line key={`rib-${i}`} x1={-44 + i * 22} y1={-118} x2={-44 + i * 22} y2={-104} stroke="#5E6467" strokeWidth={3} opacity={0.8} />
    ))}
  </g>
);

/* --------------------------------- props --------------------------------- */

export const Arm: React.FC<{ from?: [number, number]; to?: [number, number] }> = ({ from = [-46, -16], to = [-4, -3] }) => (
  <g>
    <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={INK} strokeWidth={21} strokeLinecap="round" />
    <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={P.skinW} strokeWidth={15} strokeLinecap="round" />
  </g>
);

export const Hand: React.FC<{ skin?: string; ry?: number }> = ({ skin = P.skinW, ry = 19 }) => (
  <g>
    <ellipse cx={0} cy={0} rx={17} ry={ry} fill={skin} stroke={INK} strokeWidth={3.6} />
    <path d="M -9 -9 Q 3 -1 -6 11" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
  </g>
);

export const PropShovel: React.FC<{ frame: number }> = ({ frame }) => {
  const j = Math.sin(frame * 1.7) * 1.6;
  return (
    <g>
      <Arm />
      <g transform={`rotate(28) translate(${j} 0)`}>
        <rect x={-4} y={2} width={8} height={58} rx={3} fill="#8A6242" stroke={INK} strokeWidth={3} />
        <path d="M -4 58 L 4 58 L 16 76 L 12 92 L -12 92 L -16 76 Z" fill={P.steelLight} stroke={INK} strokeWidth={3.4} />
        <path d="M -16 76 L 16 76" fill="none" stroke={P.steelDark} strokeWidth={3} />
        <ellipse cx={0} cy={88} rx={9} ry={4} fill={P.dirt} opacity={0.7} />
      </g>
      <Hand />
    </g>
  );
};

export const PropCash: React.FC<{ count?: number; tilted?: number }> = ({ count = 3, tilted = 0 }) => (
  <g transform={`rotate(${tilted})`}>
    <Arm />
    <g transform="translate(32 6) rotate(-6)">
      {Array.from({ length: count }).map((_, i) => (
        <g key={`bundle-${i}`} transform={`translate(${i * 3} ${-i * 13})`}>
          <rect x={-30} y={-14} width={60} height={28} rx={3} fill={i % 2 ? P.cashDark : P.cash} stroke={INK} strokeWidth={3} />
          <rect x={-8} y={-14} width={16} height={28} fill={P.band} stroke={INK} strokeWidth={2.2} />
          <line x1={-24} y1={-4} x2={-12} y2={-4} stroke="#8FA58A" strokeWidth={2} />
          <line x1={14} y1={4} x2={26} y2={4} stroke="#8FA58A" strokeWidth={2} />
        </g>
      ))}
    </g>
    <Hand />
  </g>
);

export const PropLunchbox: React.FC<{ skin?: string }> = ({ skin = P.skinG }) => (
  <g>
    <Arm />
    <g transform="translate(30 14)">
      <rect x={-26} y={-24} width={52} height={44} rx={5} fill="#7E8A8C" stroke={INK} strokeWidth={3.6} />
      <rect x={-26} y={-24} width={52} height={12} rx={5} fill="#98A4A6" stroke={INK} strokeWidth={3} />
      <path d="M -14 -24 C -14 -38 14 -38 14 -24" fill="none" stroke={INK} strokeWidth={4.4} strokeLinecap="round" />
      <rect x={-4} y={-14} width={8} height={14} rx={2} fill="#5E686A" stroke={INK} strokeWidth={2.2} />
      <circle cx={-16} cy={2} r={3} fill="#C7B382" />
      <circle cx={16} cy={2} r={3} fill="#C7B382" />
    </g>
    <Hand skin={skin} />
  </g>
);

export const PropFist: React.FC<{ skin?: string; up?: boolean }> = ({ skin = P.skinW, up = false }) => (
  <g>
    <Arm />
    <g transform={up ? 'translate(4 -18) rotate(-8)' : 'translate(0 0)'}>
      <rect x={-10} y={-46} width={22} height={52} rx={11} fill={skin} stroke={INK} strokeWidth={3.4} />
      <ellipse cx={2} cy={4} rx={20} ry={19} fill={skin} stroke={INK} strokeWidth={3.6} />
      <path d="M -8 -20 L 6 -20 M -8 -32 L 4 -32" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
    </g>
  </g>
);

export const PropFlashlight: React.FC<{ frame: number; skin?: string }> = ({ frame, skin = P.skinG }) => {
  const flicker = 0.72 + 0.28 * Math.sin(frame * 0.7);
  return (
    <g>
      <Arm />
      <g transform="translate(26 2) rotate(-16)">
        <rect x={-10} y={-14} width={40} height={22} rx={5} fill="#2B3033" stroke={INK} strokeWidth={3.4} />
        <rect x={26} y={-18} width={14} height={30} rx={4} fill={P.steelLight} stroke={INK} strokeWidth={3} />
        <polygon points="40,-14 300,-120 300,120 40,14" fill="#FFE9B8" opacity={0.16 * flicker} />
      </g>
      <Hand skin={skin} ry={21} />
    </g>
  );
};

export const SceneShovel: React.FC<{ x: number; y: number; angle: number }> = ({ x, y, angle }) => (
  <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <rect x={-8} y={-112} width={16} height={452} rx={6} fill="#8A6242" stroke={INK} strokeWidth={4} />
    <rect x={-18} y={-140} width={36} height={34} rx={9} fill="#A0764F" stroke={INK} strokeWidth={4} />
    <path d="M -20 340 L 20 340 L 30 374 L 14 398 L -14 398 L -30 374 Z" fill={P.steelLight} stroke={INK} strokeWidth={4} />
    <path d="M -30 374 L 30 374" stroke={P.steelDark} strokeWidth={3.4} />
    <ellipse cx={0} cy={392} rx={14} ry={8} fill={P.dirt} opacity={0.8} />
  </g>
);

/* ---------------------------------- sets --------------------------------- */

const mortarGrid = (x0: number, y0: number, cols: number, rows: number, w: number, h: number, tone: string) => {
  const out: React.ReactNode[] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const off = r % 2 === 0 ? 0 : w / 2;
      out.push(
        <rect
          key={`brick-${r}-${c}`}
          x={x0 + c * w - off}
          y={y0 + r * h}
          width={w - 4}
          height={h - 4}
          rx={3}
          fill={(r + c) % 3 === 0 ? tone : 'transparent'}
          opacity={(r + c) % 3 === 0 ? 0.35 : 0}
        />
      );
    }
  }
  return out;
};

export const CellSet: React.FC<{ frame: number; floorY?: number; hole?: boolean; morning?: number; bulbOn?: number }> = ({
  frame,
  floorY = 760,
  hole = true,
  morning = 0,
  bulbOn = 1,
}) => {
  const flicker = bulbOn * (0.9 + 0.1 * Math.sin(frame * 0.35) + 0.05 * Math.sin(frame * 1.7));
  const dawn = Math.min(1, Math.max(0, morning));
  return (
    <div style={{ position: 'absolute', inset: 0, backgroundColor: P.stoneDark, overflow: 'hidden' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id="cell-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={dawn > 0 ? '#55544E' : '#4E463C'} />
            <stop offset="70%" stopColor={dawn > 0 ? '#454440' : '#3C352D'} />
            <stop offset="100%" stopColor="#2A241E" />
          </linearGradient>
          <linearGradient id="cell-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={P.floorLight} />
            <stop offset="100%" stopColor={P.floor} />
          </linearGradient>
          <radialGradient id="bulb-pool" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={P.bulb} stopOpacity={0.34} />
            <stop offset="60%" stopColor={P.bulb} stopOpacity={0.1} />
            <stop offset="100%" stopColor={P.bulb} stopOpacity={0} />
          </radialGradient>
          <linearGradient id="moon-beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={P.moon} stopOpacity={0.28} />
            <stop offset="100%" stopColor={P.moon} stopOpacity={0.02} />
          </linearGradient>
        </defs>

        <rect width={1920} height={floorY} fill="url(#cell-wall)" />
        {mortarGrid(-40, 40, 20, 12, 110, 62, P.mortar)}
        <line x1={0} y1={floorY} x2={1920} y2={floorY} stroke={INK} strokeWidth={6} />
        <rect y={floorY} width={1920} height={1080 - floorY} fill="url(#cell-floor)" />
        {Array.from({ length: 9 }).map((_, i) => (
          <line
            key={`fl-${i}`}
            x1={i * 240 - 40}
            y1={floorY}
            x2={i * 240 - 180}
            y2={1080}
            stroke="#1B1713"
            strokeWidth={3}
            opacity={0.7}
          />
        ))}

        {/* barred window + moonlight */}
        <g transform="translate(1290 150)">
          <rect x={-14} y={-14} width={428} height={362} rx={6} fill="#20242B" stroke="#6B6455" strokeWidth={10} />
          <rect x={0} y={0} width={400} height={334} fill="#101A26" />
          <circle cx={300} cy={70} r={44} fill={P.moon} opacity={0.9} />
          <circle cx={286} cy={60} r={38} fill="#101A26" opacity={0.5} />
          {Array.from({ length: 14 }).map((_, i) => (
            <circle
              key={`st-${i}`}
              cx={24 + ((i * 71) % 356)}
              cy={18 + ((i * 97) % 300)}
              r={i % 5 === 0 ? 2.4 : 1.4}
              fill="#D9E8F2"
              opacity={0.5}
            />
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={`bar-${i}`} x={40 + i * 82} y={0} width={13} height={334} fill="#2E3138" stroke="#15171B" strokeWidth={2} />
          ))}
          <rect x={-8} y={150} width={416} height={13} fill="#2E3138" />
        </g>
        <polygon points="1300,480 1720,480 1520,860 940,860" fill="url(#moon-beam)" />

        {/* cell door with hatch */}
        <g transform="translate(70 250)">
          <rect x={-10} y={-10} width={230} height={520} rx={6} fill="#2A2A2C" stroke="#4C4A45" strokeWidth={8} />
          <rect x={0} y={0} width={210} height={500} fill="#3A3A3C" stroke="#1C1C1E" strokeWidth={4} />
          {[0, 1, 2].map((i) => (
            <rect key={`dp-${i}`} x={30 + i * 56} y={38} width={40} height={60} rx={4} fill="#2E2E30" stroke="#1A1A1C" strokeWidth={3} />
          ))}
          <rect x={46} y={170} width={118} height={92} rx={5} fill="#15171A" stroke="#5A5852" strokeWidth={5} />
          {[0, 1, 2].map((i) => (
            <line key={`hb-${i}`} x1={62 + i * 38} y1={172} x2={62 + i * 38} y2={260} stroke="#5A5852" strokeWidth={4} />
          ))}
          <circle cx={186} cy={330} r={13} fill="#5A5852" stroke="#1A1A1C" strokeWidth={4} />
          <rect x={16} y={470} width={178} height={16} fill="#0F0F11" opacity={0.9} />
        </g>

        {/* bunk */}
        <g transform="translate(1120 300)">
          {[0, 1].map((i) => (
            <rect key={`post-${i}`} x={i * 470} y={0} width={18} height={470} fill={P.steelDark} stroke={INK} strokeWidth={3} />
          ))}
          <rect x={0} y={0} width={488} height={14} fill={P.steel} stroke={INK} strokeWidth={3} />
          {[0, 1].map((i) => (
            <g key={`bed-${i}`} transform={`translate(0 ${188 + i * 210})`}>
              <rect x={6} y={0} width={476} height={16} rx={4} fill={P.steelDark} stroke={INK} strokeWidth={3} />
              <rect x={14} y={-46} width={460} height={46} rx={9} fill="#8A8477" stroke={INK} strokeWidth={3.6} />
              <rect x={14} y={-52} width={460} height={14} rx={7} fill="#A39C8C" opacity={0.8} />
              {i === 0 && (
                <>
                  <rect x={20} y={-40} width={190} height={30} rx={6} fill="#6E7A72" opacity={0.85} />
                  <path d="M 210 -44 L 400 -44 L 392 -12 L 210 -12 Z" fill="#5F6B63" opacity={0.7} />
                </>
              )}
            </g>
          ))}
          <line x1={18} y1={214} x2={470} y2={214} stroke={P.steelDark} strokeWidth={6} />
        </g>

        {/* wall tallies */}
        <g transform="translate(320 380)" stroke="#B8AE97" strokeWidth={4} strokeLinecap="round" opacity={0.55}>
          {Array.from({ length: 18 }).map((_, i) => (
            <line key={`t-${i}`} x1={(i % 6) * 22} y1={Math.floor(i / 6) * 26} x2={(i % 6) * 22} y2={Math.floor(i / 6) * 26 + 18} />
          ))}
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={`t2-${i}`} x1={150 + (i % 6) * 22} y1={Math.floor(i / 6) * 26} x2={150 + (i % 6) * 22} y2={Math.floor(i / 6) * 26 + 18} />
          ))}
        </g>

        {/* hanging bulb */}
        <g transform="translate(760 0)">
          <line x1={0} y1={0} x2={0} y2={96} stroke="#3A3630" strokeWidth={4} />
          <circle cx={0} cy={112} r={16} fill="#FFE9B8" opacity={flicker} />
          <circle cx={0} cy={112} r={62} fill="url(#bulb-pool)" opacity={0.95 * bulbOn} />
          <circle cx={0} cy={118} r={230} fill="url(#bulb-pool)" opacity={0.35 * bulbOn} />
          <ellipse cx={0} cy={floorY} rx={400} ry={150} fill="url(#bulb-pool)" opacity={0.8 * bulbOn} />
        </g>

        {/* the hole and its dirt */}
        {hole && (
          <g transform="translate(560 940)">
            <ellipse cx={130} cy={40} rx={170} ry={54} fill={P.dirt} opacity={0.9} />
            <ellipse cx={130} cy={44} rx={132} ry={40} fill="#120E0B" />
            <ellipse cx={130} cy={38} rx={120} ry={32} fill="#080706" />
            <path d="M -30 66 C 20 30 90 22 150 26 C 210 30 268 52 300 74 Z" fill={P.dirt} stroke={INK} strokeWidth={3} />
            <path d="M 40 62 C 70 44 110 40 150 40 C 190 40 226 50 250 64" fill="none" stroke={P.dirtDark} strokeWidth={4} />
            {Array.from({ length: 7 }).map((_, i) => (
              <ellipse key={`clod-${i}`} cx={-10 + i * 44} cy={72 + (i % 2) * 10} rx={13} ry={7} fill={P.dirtDark} opacity={0.9} />
            ))}
          </g>
        )}

        {/* bucket */}
        <g transform="translate(1060 900)">
          <path d="M -34 0 L 34 0 L 26 74 L -26 74 Z" fill="#6B7376" stroke={INK} strokeWidth={3.6} />
          <ellipse cx={0} cy={0} rx={34} ry={10} fill="#828B8E" stroke={INK} strokeWidth={3} />
          <path d="M -30 -4 C -20 -40 20 -40 30 -4" fill="none" stroke="#3E4548" strokeWidth={3.4} />
        </g>
      </svg>
    </div>
  );
};

export const VaultSet: React.FC<{ frame: number }> = ({ frame }) => {
  const sweep = Math.sin(frame * 0.02) * 0.5 + 0.5;
  return (
    <div style={{ position: 'absolute', inset: 0, backgroundColor: '#201F1D', overflow: 'hidden' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id="vault-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#56544E" />
            <stop offset="70%" stopColor="#43413C" />
            <stop offset="100%" stopColor="#332F2B" />
          </linearGradient>
          <linearGradient id="vault-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3A3733" />
            <stop offset="100%" stopColor="#26231F" />
          </linearGradient>
          <radialGradient id="alarm-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={P.alarm} stopOpacity={0.4} />
            <stop offset="100%" stopColor={P.alarm} stopOpacity={0} />
          </radialGradient>
          <linearGradient id="cash-glow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E8C15A" stopOpacity={0.16} />
            <stop offset="100%" stopColor="#E8C15A" stopOpacity={0} />
          </linearGradient>
        </defs>

        <rect width={1920} height={800} fill="url(#vault-wall)" />
        {Array.from({ length: 8 }).map((_, r) =>
          Array.from({ length: 14 }).map((_, c) => (
            <circle key={`tie-${r}-${c}`} cx={70 + c * 140} cy={80 + r * 90} r={6} fill="#2E2C28" opacity={0.7} />
          ))
        )}
        <rect y={800} width={1920} height={280} fill="url(#vault-floor)" />
        <line x1={0} y1={800} x2={1920} y2={800} stroke={INK} strokeWidth={5} />
        {Array.from({ length: 10 }).map((_, i) => (
          <line key={`vf-${i}`} x1={i * 210 - 60} y1={800} x2={i * 210 - 190} y2={1080} stroke="#1E1B18" strokeWidth={3} opacity={0.8} />
        ))}

        {/* vault door */}
        <g transform="translate(1470 300)">
          <rect x={-110} y={-40} width={440} height={590} rx={10} fill="#3A3733" stroke="#22201D" strokeWidth={10} />
          <circle cx={110} cy={250} r={210} fill="#5B5750" stroke="#2A2724" strokeWidth={14} />
          <circle cx={110} cy={250} r={176} fill="#6A655C" stroke="#2A2724" strokeWidth={6} />
          <circle cx={110} cy={250} r={150} fill="#585349" stroke="#242220" strokeWidth={5} />
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <circle key={`bolt-${i}`} cx={110 + Math.cos(a) * 190} cy={250 + Math.sin(a) * 190} r={9} fill="#8A857B" stroke="#252220" strokeWidth={3} />;
          })}
          <g transform="translate(110 250)">
            <circle r={64} fill="none" stroke="#8A857B" strokeWidth={14} />
            {[0, 45, 90, 135].map((deg) => (
              <line key={`spoke-${deg}`} x1={-86} y1={0} x2={86} y2={0} stroke="#8A857B" strokeWidth={12} strokeLinecap="round" transform={`rotate(${deg})`} />
            ))}
            <circle r={20} fill="#3B3630" stroke="#8A857B" strokeWidth={6} />
          </g>
        </g>

        {/* shelving with cash */}
        <g transform="translate(560 330)">
          {[0, 1, 2].map((shelf) => (
            <g key={`shelf-${shelf}`} transform={`translate(0 ${shelf * 150})`}>
              <rect x={0} y={0} width={560} height={12} fill="#6A6255" stroke={INK} strokeWidth={3} />
              {Array.from({ length: 6 }).map((_, i) => (
                <g key={`stack-${shelf}-${i}`} transform={`translate(${26 + i * 88} -12)`}>
                  <rect x={0} y={-56} width={64} height={56} rx={4} fill={i % 2 ? P.cashDark : P.cash} stroke={INK} strokeWidth={2.6} />
                  <rect x={22} y={-58} width={20} height={60} fill={P.band} stroke={INK} strokeWidth={2} />
                  <line x1={6} y1={-40} x2={58} y2={-40} stroke="#8FA58A" strokeWidth={2} opacity={0.7} />
                  <line x1={6} y1={-22} x2={58} y2={-22} stroke="#8FA58A" strokeWidth={2} opacity={0.5} />
                </g>
              ))}
            </g>
          ))}
          <rect x={0} y={-6} width={560} height={470} fill="url(#cash-glow)" opacity={0.5} />
        </g>

        {/* alarm lamp + sweep */}
        <g transform="translate(300 90)">
          <rect x={-22} y={-18} width={44} height={26} rx={6} fill="#4A3E36" stroke={INK} strokeWidth={3} />
          <circle cx={0} cy={16} r={20} fill={P.alarm} opacity={0.92} />
          <circle cx={0} cy={16} r={90} fill="url(#alarm-glow)" opacity={0.7 + 0.2 * Math.sin(frame * 0.12)} />
          <polygon points="-18,26 18,26 260,700 -420,700" fill={P.alarm} opacity={0.05 + 0.03 * sweep} />
        </g>

        {/* broken floor + dirt from the tunnel */}
        <g transform="translate(760 928)">
          <ellipse cx={130} cy={56} rx={210} ry={66} fill={P.dirt} opacity={0.85} />
          <ellipse cx={130} cy={58} rx={168} ry={50} fill="#100D0B" />
          <ellipse cx={130} cy={52} rx={150} ry={40} fill="#070606" />
          {Array.from({ length: 5 }).map((_, i) => (
            <polygon
              key={`slab-${i}`}
              points={`${-20 + i * 60},${20 + (i % 2) * 16} ${28 + i * 60},${12 + (i % 2) * 16} ${40 + i * 60},${44 + (i % 2) * 16} ${-8 + i * 60},${50 + (i % 2) * 16}`}
              fill="#6B6862"
              stroke={INK}
              strokeWidth={2.4}
              opacity={0.9}
            />
          ))}
        </g>

        {/* dust motes */}
        {Array.from({ length: 26 }).map((_, i) => (
          <circle
            key={`dust-${i}`}
            cx={(i * 137) % 1920}
            cy={120 + ((i * 89) % 700)}
            r={i % 4 === 0 ? 2.6 : 1.6}
            fill="#EFE6D4"
            opacity={0.16 + 0.14 * Math.sin(frame * 0.05 + i)}
          />
        ))}
      </svg>
    </div>
  );
};

export const GateSet: React.FC<{ frame: number }> = ({ frame }) => {
  return (
    <div style={{ position: 'absolute', inset: 0, backgroundColor: P.dawnHigh, overflow: 'hidden' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={P.dawnHigh} />
            <stop offset="52%" stopColor={P.dawnMid} />
            <stop offset="82%" stopColor={P.dawnLow} />
            <stop offset="100%" stopColor="#E0A46E" />
          </linearGradient>
          <linearGradient id="road" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4A4139" />
            <stop offset="100%" stopColor="#2A2521" />
          </linearGradient>
        </defs>
        <rect width={1920} height={820} fill="url(#sky)" />
        {Array.from({ length: 5 }).map((_, i) => (
          <rect key={`cloud-${i}`} x={(i * 420 + 60) % 1920} y={120 + i * 42} width={260 + (i % 3) * 90} height={16} rx={8} fill="#E7C7A8" opacity={0.16} />
        ))}
        <circle cx={1480} cy={640} r={62} fill="#F2C79A" opacity={0.9} />
        <circle cx={1480} cy={640} r={150} fill="#F2C79A" opacity={0.14} />

        {/* distant block + tower */}
        <g fill="#20262E" opacity={0.95}>
          <rect x={980} y={470} width={620} height={350} />
          <rect x={1080} y={430} width={120} height={60} />
          {Array.from({ length: 10 }).map((_, i) => (
            <rect key={`win-${i}`} x={1010 + i * 58} y={510} width={26} height={34} rx={3} fill="#0E1218" />
          ))}
          {Array.from({ length: 8 }).map((_, i) => (
            <rect key={`win2-${i}`} x={1010 + i * 58} y={600} width={26} height={34} rx={3} fill="#0E1218" />
          ))}
          <rect x={1660} y={330} width={130} height={490} />
          <rect x={1640} y={300} width={170} height={34} />
          <rect x={1680} y={356} width={90} height={70} fill="#12171D" />
        </g>

        <rect y={820} width={1920} height={260} fill="url(#road)" />
        <line x1={0} y1={820} x2={1920} y2={820} stroke="#15120F" strokeWidth={5} />
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={`lane-${i}`} x1={i * 190} y1={980} x2={i * 190 + 90} y2={980} stroke="#7A6A55" strokeWidth={6} opacity={0.4} />
        ))}

      </svg>
    </div>
  );
};

/* ------------------------------- overlays -------------------------------- */

export const SearchBeam: React.FC<{ x: number; y: number; width?: number; opacity?: number }> = ({ x, y, width = 620, opacity = 0.22 }) => (
  <g>
    <polygon points={`${x},${y} ${x + width},${y - 150} ${x + width},${y + 190}`} fill="#FFE9B8" opacity={opacity} />
    <polygon points={`${x},${y} ${x + width * 0.8},${y - 92} ${x + width * 0.8},${y + 130}`} fill="#FFF4D6" opacity={opacity * 0.6} />
  </g>
);

export const FadeToBlack: React.FC<{ frame: number; from: number; to: number; color?: string }> = ({ frame, from, to, color = '#000000' }) => (
  <rect width={1920} height={1080} fill={color} opacity={interpolate(frame, [from, to], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} />
);

export const FenceOverlay: React.FC = () => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        {/* fence */}
        <g stroke="#8E9AA0" strokeWidth={4} opacity={0.9}>
          {Array.from({ length: 17 }).map((_, i) => (
            <line key={`fp-${i}`} x1={40 + i * 118} y1={470} x2={40 + i * 118} y2={900} stroke="#5E6A70" strokeWidth={7} />
          ))}
          {Array.from({ length: 26 }).map((_, i) => (
            <line key={`fd1-${i}`} x1={i * 80} y1={500} x2={i * 80 + 900} y2={900} strokeWidth={2.4} opacity={0.5} />
          ))}
          {Array.from({ length: 26 }).map((_, i) => (
            <line key={`fd2-${i}`} x1={i * 80} y1={900} x2={i * 80 + 900} y2={500} strokeWidth={2.4} opacity={0.5} />
          ))}
          <line x1={0} y1={500} x2={1920} y2={500} strokeWidth={6} />
          <line x1={0} y1={900} x2={1920} y2={900} strokeWidth={6} />
          {Array.from({ length: 40 }).map((_, i) => (
            <path
              key={`bw-${i}`}
              d={`M ${i * 50} 500 L ${i * 50 + 16} 470 L ${i * 50 + 32} 500`}
              fill="none"
              strokeWidth={3}
              opacity={0.75}
            />
          ))}
        </g>

        {/* gate */}
        <g transform="translate(760 500)" stroke="#A9B4B8" strokeWidth={5} fill="none" opacity={0.95}>
          <rect x={0} y={0} width={400} height={400} strokeWidth={8} />
          {Array.from({ length: 7 }).map((_, i) => (
            <line key={`gp-${i}`} x1={i * 60 + 20} y1={0} x2={i * 60 + 20} y2={400} strokeWidth={5} />
          ))}
          <line x1={0} y1={130} x2={400} y2={130} strokeWidth={5} />
          <line x1={0} y1={270} x2={400} y2={270} strokeWidth={5} />
          <circle cx={200} cy={200} r={16} fill="#C7B382" stroke="#3A3226" strokeWidth={4} />
        </g>
        <rect x={1180} y={880} width={300} height={14} fill="#2A2520" opacity={0.8} />
  </svg>
);
