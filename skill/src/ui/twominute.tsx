import React from 'react';
import { Easing, interpolate } from 'remotion';
import { VignetteOverlay } from './Overlays';

/**
 * Shared visual system for "The 2-Minute Rule".
 * Charcoal desk + warm paper + one persimmon accent, kept consistent across beats.
 */

export const T = {
  bg: '#141518',
  desk: '#1D1E22',
  deskDeep: '#111214',
  paper: '#F4ECDE',
  paperShade: '#E4D8C4',
  ink: '#17181A',
  inkSoft: '#55504A',
  muted: '#9A9184',
  accent: '#FF6A3D',
  gold: '#F2C14E',
  mint: '#79D8A4',
  cream: '#F4ECDE',
};

export const easeOut = (frame: number, start: number, duration = 14): number =>
  interpolate(frame, [start, start + Math.max(1, duration)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

export const easeInOut = (frame: number, start: number, duration = 14): number =>
  interpolate(frame, [start, start + Math.max(1, duration)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

export const between = (value: number, a: number, b: number): number => Math.min(1, Math.max(0, (value - a) / Math.max(1e-6, b - a)));

/** Warm desk / studio backdrop used by every beat. */
export const Stage: React.FC<{
  frame: number;
  variant?: 'desk' | 'paper' | 'night';
  glowX?: number;
  glowY?: number;
}> = ({ frame, variant = 'desk', glowX = 960, glowY = 760 }) => {
  const drift = Math.sin(frame * 0.013) * 8;
  const isPaper = variant === 'paper';
  const isNight = variant === 'night';
  return (
    <div style={{ position: 'absolute', inset: 0, backgroundColor: isPaper ? T.paper : T.bg, overflow: 'hidden' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id="tm-desk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isPaper ? '#F7F0E4' : isNight ? '#101114' : '#212227'} />
            <stop offset="62%" stopColor={isPaper ? '#F2E8D8' : isNight ? '#141518' : '#1A1B1F'} />
            <stop offset="100%" stopColor={isPaper ? '#E8DCC8' : isNight ? '#0C0D0F' : '#131417'} />
          </linearGradient>
          <radialGradient id="tm-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={isPaper ? '#FFF6E4' : '#FFD9A8'} stopOpacity={isPaper ? 0.85 : 0.2} />
            <stop offset="60%" stopColor={isPaper ? '#FBEBCF' : '#FFC98E'} stopOpacity={isPaper ? 0.35 : 0.07} />
            <stop offset="100%" stopColor="#FFC98E" stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect x={0} y={0} width={1920} height={1080} fill="url(#tm-desk)" />
        <ellipse cx={glowX + drift} cy={glowY} rx={820} ry={360} fill="url(#tm-glow)" />

        {/* Faint desk seams, never a flat empty field */}
        {Array.from({ length: 14 }).map((_, i) => (
          <line
            key={`seam-${i}`}
            x1={-80 + i * 156}
            y1={760}
            x2={-200 + i * 186}
            y2={1090}
            stroke={isPaper ? '#DCCDB6' : '#26282D'}
            strokeWidth={2}
            opacity={isPaper ? 0.5 : 0.85}
          />
        ))}
        <line x1={0} y1={736} x2={1920} y2={722} stroke={isPaper ? '#D8C8AF' : '#2A2C31'} strokeWidth={3} opacity={0.8} />

        {/* Paper grain */}
        <g opacity={isPaper ? 0.5 : 0.35}>
          {Array.from({ length: 46 }).map((_, i) => {
            const x = ((i * 431) % 1880) + 20;
            const y = ((i * 277) % 1040) + 20;
            return <circle key={`grain-${i}`} cx={x} cy={y} r={i % 3 === 0 ? 1.6 : 1} fill={isPaper ? '#7A6A50' : '#6E7480'} opacity={0.25} />;
          })}
        </g>
      </svg>
      <VignetteOverlay tone={isPaper ? 'bright' : isNight ? 'dark' : 'mid'} />
    </div>
  );
};

/** Torn-edged cream sheet with a soft drop shadow. */
export const PaperCard: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  rotate?: number;
  opacity?: number;
  offsetY?: number;
  children?: React.ReactNode;
}> = ({ x, y, width, height, rotate = 0, opacity = 1, offsetY = 0, children }) => (
  <g transform={`translate(${x} ${y + offsetY}) rotate(${rotate} ${width / 2} ${height / 2})`} opacity={opacity}>
    <rect x={10} y={14} width={width} height={height} rx={8} fill="#000000" opacity={0.34} />
    <rect x={0} y={0} width={width} height={height} rx={8} fill={T.paper} />
    <rect x={0} y={0} width={width} height={height} rx={8} fill="none" stroke="#D9CBB4" strokeWidth={2} />
    {/* paper grain */}
    {Array.from({ length: 26 }).map((_, i) => (
      <line
        key={`pg-${i}`}
        x1={18}
        y1={26 + i * (height / 28)}
        x2={width - 18 - ((i * 53) % 90)}
        y2={26 + i * (height / 28)}
        stroke="#CDBEA6"
        strokeWidth={1}
        opacity={0.35}
      />
    ))}
    {children}
  </g>
);

export const formatClock = (secondsRemaining: number): string => {
  const safe = Math.max(0, Math.round(secondsRemaining));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
};

/** Analog countdown face with a progress arc and timer digits. */
export const TimerDial: React.FC<{
  cx: number;
  cy: number;
  r: number;
  progress: number;
  label: string;
  caption?: string;
  captionColor?: string;
  face?: string;
  ringColor?: string;
  trackColor?: string;
  inkColor?: string;
  tickColor?: string;
  digitsSize?: number;
}> = ({
  cx,
  cy,
  r,
  progress,
  label,
  caption,
  captionColor = T.muted,
  face = '#101114',
  ringColor = T.accent,
  trackColor = '#33353B',
  inkColor = T.cream,
  tickColor = '#8A8578',
  digitsSize,
}) => {
  const p = Math.min(1, Math.max(0, progress));
  const circumference = 2 * Math.PI * (r - 18);
  const tickR = r - 10;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={face} stroke="#33353B" strokeWidth={5} />
      <circle cx={cx} cy={cy} r={r - 9} fill="none" stroke={trackColor} strokeWidth={3} opacity={0.55} />
      {Array.from({ length: 60 }).map((_, i) => {
        const major = i % 5 === 0;
        return (
          <line
            key={`tick-${i}`}
            x1={cx}
            y1={cy - tickR}
            x2={cx}
            y2={cy - tickR + (major ? 22 : 11)}
            stroke={tickColor}
            strokeWidth={major ? 3.4 : 1.8}
            opacity={major ? 0.95 : 0.55}
            transform={`rotate(${i * 6} ${cx} ${cy})`}
          />
        );
      })}
      <circle
        cx={cx}
        cy={cy}
        r={r - 18}
        fill="none"
        stroke={ringColor}
        strokeWidth={10}
        strokeLinecap="round"
        strokeDasharray={`${circumference * p} ${circumference}`}
        transform={`rotate(-90 ${cx} ${cy})`}
      />
      <text
        x={cx}
        y={cy + (digitsSize ?? r * 0.4) * 0.33}
        textAnchor="middle"
        fontFamily="'TechMono', monospace"
        fontWeight={700}
        fontSize={digitsSize ?? r * 0.44}
        fill={inkColor}
        letterSpacing="0.02em"
      >
        {label}
      </text>
      <text
        x={cx}
        y={cy + r * 0.62}
        textAnchor="middle"
        fontFamily="'TechMono', monospace"
        fontSize={Math.max(18, r * 0.13)}
        fill={captionColor}
        letterSpacing="0.16em"
      >
        {caption ?? ''}
      </text>
    </g>
  );
};

/** Hand-drawn check mark that strokes itself in. */
export const CheckMark: React.FC<{
  x: number;
  y: number;
  size?: number;
  progress: number;
  color?: string;
  width?: number;
}> = ({ x, y, size = 34, progress, color = T.mint, width = 7 }) => {
  const p = Math.min(1, Math.max(0, progress));
  return (
    <polyline
      points={`${x},${y} ${x + size * 0.36},${y + size * 0.42} ${x + size},${y - size * 0.42}`}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={`${size * 2.2} ${size * 2.2}`}
      strokeDashoffset={size * 2.2 * (1 - p)}
      opacity={p > 0.01 ? 1 : 0}
    />
  );
};

/** Small mono chrome label with a leading accent tick. */
export const Kicker: React.FC<{ x: number; y: number; children: string; color?: string; size?: number }> = ({
  x,
  y,
  children,
  color = T.muted,
  size = 26,
}) => (
  <g>
    <rect x={x} y={y - size * 0.78} width={size * 0.42} height={size * 0.42} fill={T.accent} />
    <text
      x={x + size * 0.9}
      y={y}
      fontFamily="'TechMono', monospace"
      fontWeight={700}
      fontSize={size}
      fill={color}
      letterSpacing="0.22em"
    >
      {children}
    </text>
  </g>
);

/** Handwritten annotation in the embedded Caveat face. */
export const HandNote: React.FC<{
  x: number;
  y: number;
  text: string;
  size?: number;
  rotate?: number;
  color?: string;
  opacity?: number;
}> = ({ x, y, text, size = 42, rotate = -4, color = T.accent, opacity = 1 }) => (
  <text
    x={x}
    y={y}
    fontFamily="'Caveat', cursive"
    fontSize={size}
    fill={color}
    opacity={opacity}
    transform={`rotate(${rotate} ${x} ${y})`}
  >
    {text}
  </text>
);

/** Dashed hand-drawn arrow between two points. */
export const SketchArrow: React.FC<{
  from: [number, number];
  to: [number, number];
  progress: number;
  color?: string;
  curve?: number;
  width?: number;
}> = ({ from, to, progress, color = T.accent, curve = 0.28, width = 5 }) => {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const mx = (x1 + x2) / 2 + (y2 - y1) * curve;
  const my = (y1 + y2) / 2 - (x2 - x1) * curve;
  const angle = Math.atan2(y2 - my, x2 - mx);
  const head = 18;
  const p = Math.min(1, Math.max(0, progress));
  return (
    <g opacity={p > 0.01 ? 1 : 0}>
      <path
        d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray="14 12"
        opacity={0.85}
      />
      {p > 0.9 && (
        <g transform={`translate(${x2} ${y2}) rotate(${(angle * 180) / Math.PI})`} opacity={(p - 0.9) * 10}>
          <path d={`M ${-head} ${-head * 0.55} L 0 0 L ${-head} ${head * 0.55}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};
