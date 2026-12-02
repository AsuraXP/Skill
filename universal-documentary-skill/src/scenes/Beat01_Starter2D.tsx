import React from 'react';
import { evalCamera, ParallaxLayer } from '../camera/CameraRig';
import { AnimatedLineChart } from '../primitives/DocumentaryPrimitives';
import { UniversalCharacter } from '../rig/UniversalCharacter';
import { VignetteOverlay } from '../ui/Overlays';
import { countUp, progressInRange } from '../utils/motion';
import { getBeatTiming } from '../utils/timings';
import { CharacterProfile } from '../types';
import timingsJson from '../timings.json';

const INK = '#111111';
const timings = timingsJson as { loudnessPerFrame: number[] };

const PRESENTER: CharacterProfile = {
  id: 'presenter',
  name: 'Field Analyst',
  role: 'Systems Lead',
  voice: 'ryan',
  skinTone: '#ECC39B',
  hairStyle: 'shortCrop',
  hairColor: '#2B2420',
  hat: 'none',
  glasses: 'rectangular',
  outfit: 'jacket',
  outfitPrimary: '#244A5E',
  outfitSecondary: '#1E293B',
  outfitAccent: '#38BDF8',
};

const WorkshopJacket: React.FC = () => (
  <g>
    {/* Layered studio jacket with brass pocket badge & collared shirt */}
    <path
      d="M -54 -226 C -64 -180 -60 -116 -46 -104 L 46 -104 C 60 -116 64 -180 54 -226 C 36 -244 -36 -244 -54 -226 Z"
      fill="#1E293B"
      stroke={INK}
      strokeWidth={4.4}
    />
    <path
      d="M -58 -226 C -68 -182 -64 -116 -48 -102 L -6 -102 L -6 -226 C -26 -236 -44 -236 -58 -226 Z"
      fill="#264C60"
      stroke={INK}
      strokeWidth={4.4}
    />
    <path
      d="M 58 -226 C 68 -182 64 -116 48 -102 L 8 -102 L 8 -226 C 26 -236 44 -236 58 -226 Z"
      fill="#1E3E4F"
      stroke={INK}
      strokeWidth={4.4}
    />
    {/* Crisp collar + lanyard badge */}
    <polygon points="-16,-230 0,-206 16,-230" fill="#E2E8F0" stroke={INK} strokeWidth={3} />
    <line x1={8} y1={-222} x2={28} y2={-166} stroke="#38BDF8" strokeWidth={3.2} />
    <rect x={18} y={-168} width={24} height={18} rx={3} fill="#F5C43D" stroke={INK} strokeWidth={2.8} />
    <rect x={-38} y={-174} width={22} height={16} rx={3} fill="#183240" stroke={INK} strokeWidth={2.5} />
  </g>
);

const StudioHeadset: React.FC = () => (
  <g>
    <path d="M -68 -14 C -74 -68 74 -68 68 -14" fill="none" stroke="#1E293B" strokeWidth={6} />
    <rect x={-76} y={-18} width={15} height={32} rx={6} fill="#38BDF8" stroke={INK} strokeWidth={3.4} />
    <path d="M -66 8 Q -34 26 -14 24" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
  </g>
);

const StylusPointer: React.FC = () => (
  <g transform="rotate(-24)">
    <rect x={-3} y={-44} width={7} height={58} rx={3} fill="#E2E8F0" stroke={INK} strokeWidth={2.8} />
    <polygon points="-3,-44 4,-44 0.5,-56" fill="#38BDF8" stroke={INK} strokeWidth={2.2} />
  </g>
);

export const Beat01_Starter2D: React.FC<{ localFrame: number; globalFrame?: number }> = ({
  localFrame,
  globalFrame = localFrame,
}) => {
  const { durationFrames, speechStartLocalFrame, speechEndLocalFrame } = getBeatTiming('beat1_starter_2d', 114);
  const cam = evalCamera(localFrame, durationFrames, {
    startScale: 1.01,
    endScale: 1.11,
    startX: 24,
    endX: -30,
    startY: 0,
    endY: -8,
    mode: 'creepPunch',
    punchFrame: Math.round(durationFrames * 0.56),
  });

  const isSpeaking = localFrame >= speechStartLocalFrame && localFrame <= speechEndLocalFrame;
  const ringRot = localFrame * 2.2;
  const gainPct = Math.round(countUp(localFrame, 12, 48, 94));
  const scanProg = progressInRange(localFrame, 8, durationFrames - 8);

  const signalData = [
    { label: 'T1', value: 18 },
    { label: 'T2', value: 34 },
    { label: 'T3', value: 31 },
    { label: 'T4', value: 58 },
    { label: 'T5', value: 76 },
    { label: 'T6', value: 94 },
  ];

  const dust = [
    { x: 310, y: 270, r: 4 },
    { x: 390, y: 360, r: 3 },
    { x: 470, y: 310, r: 4.5 },
    { x: 520, y: 450, r: 3.5 },
    { x: 365, y: 495, r: 3 },
  ];

  return (
    <div style={{ width: 1920, height: 1080, backgroundColor: '#162130', position: 'relative', overflow: 'hidden' }}>
      {/* LAYER 0: TEXTURED STUDIO BACK WALL, WINDOW SKYLINE, LIGHT SHAFTS & CLOCK (0.68x) */}
      <ParallaxLayer cam={cam} depthFactor={0.68}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Upper architectural wall + subtle vertical panel seams (never bare flat solid) */}
          <rect x={-140} y={-90} width={2200} height={790} fill="#25374D" />
          {Array.from({ length: 28 }).map((_, i) => (
            <line key={`ws-${i}`} x1={i * 84 - 60} y1={-60} x2={i * 84 - 60} y2={486} stroke="#1D2C3E" strokeWidth={2.5} />
          ))}
          {Array.from({ length: 8 }).map((_, j) => (
            <line key={`wh-${j}`} x1={-80} y1={j * 72} x2={2040} y2={j * 72} stroke="#1D2C3E" strokeWidth={2} />
          ))}

          {/* Wainscot paneling */}
          <rect x={-140} y={486} width={2200} height={216} fill="#1A2736" stroke={INK} strokeWidth={4.5} />
          {Array.from({ length: 30 }).map((_, i) => (
            <line key={`wp-${i}`} x1={i * 74 - 40} y1={490} x2={i * 74 - 40} y2={698} stroke="#131E2A" strokeWidth={3} />
          ))}

          {/* Wood plank studio floor (y=702 = 65% frame height) */}
          <rect x={-140} y={702} width={2200} height={480} fill="#4B392B" stroke={INK} strokeWidth={4.5} />
          {Array.from({ length: 9 }).map((_, j) => (
            <line key={`fp-${j}`} x1={-100} y1={744 + j * 48} x2={2060} y2={744 + j * 48} stroke="#382A1F" strokeWidth={3} />
          ))}

          {/* Twilight studio window with skyline */}
          <g transform="translate(190, 115)">
            <rect x={0} y={0} width={360} height={270} rx={8} fill="#101B2B" stroke={INK} strokeWidth={9} />
            <rect x={16} y={148} width={72} height={116} fill="#0A121F" />
            <rect x={102} y={110} width={96} height={154} fill="#0C1524" />
            <rect x={214} y={136} width={126} height={128} fill="#0A121F" />
            <circle cx={292} cy={62} r={22} fill="#E6EEF8" opacity={0.8} />
            <rect x={120} y={130} width={12} height={16} fill="#F5C43D" opacity={0.75} />
            <rect x={156} y={156} width={12} height={16} fill="#F5C43D" opacity={0.6} />
            <line x1={180} y1={0} x2={180} y2={270} stroke={INK} strokeWidth={7} />
            <line x1={0} y1={135} x2={360} y2={135} stroke={INK} strokeWidth={6} />
          </g>

          {/* Diagonal skylight beams & floating dust motes */}
          <polygon points="215,125 350,125 650,702 490,702" fill="#BAE6FD" opacity={0.11} />
          <polygon points="390,125 520,125 830,702 680,702" fill="#BAE6FD" opacity={0.08} />
          {dust.map((d, idx) => (
            <circle
              key={idx}
              cx={d.x + Math.sin((localFrame + idx * 11) * 0.08) * 10}
              cy={d.y + Math.cos((localFrame + idx * 9) * 0.06) * 8}
              r={d.r}
              fill="#E0F2FE"
              opacity={0.45}
            />
          ))}

          {/* Wall Clock */}
          <g transform="translate(765, 200)">
            <circle cx={0} cy={0} r={52} fill="#1E293B" stroke={INK} strokeWidth={4.5} />
            <circle cx={0} cy={0} r={42} fill="#F4F1EA" stroke={INK} strokeWidth={3.2} />
            <line x1={0} y1={0} x2={-14} y2={-16} stroke={INK} strokeWidth={4.2} strokeLinecap="round" />
            <line x1={0} y1={0} x2={22} y2={-8} stroke="#C33631" strokeWidth={3.2} strokeLinecap="round" />
            <circle cx={0} cy={0} r={4} fill={INK} />
          </g>

          {/* Pinned Field Elevation Note on Wall */}
          <g transform="translate(1070, 210)">
            <rect x={-120} y={-76} width={240} height={152} rx={6} fill="#EBE4D4" stroke="#6E4726" strokeWidth={8} />
            <rect x={-120} y={-76} width={240} height={152} rx={6} fill="none" stroke={INK} strokeWidth={4} />
            <circle cx={0} cy={-56} r={7} fill="#C33631" stroke={INK} strokeWidth={2.5} />
            <text x={0} y={-14} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={26} fill="#1E293B">
              DEPTH MODEL
            </text>
            <path d="M -78 36 L -28 8 L 22 22 L 78 -6" fill="none" stroke="#38BDF8" strokeWidth={4.5} strokeLinecap="round" />
          </g>
        </svg>
      </ParallaxLayer>

      {/* LAYER 1: FLOOR LIGHT POOL, DRAFTING BENCH, PENDANT LAMP & EMBEDDED MONITOR (0.88x) */}
      <ParallaxLayer cam={cam} depthFactor={0.88}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <radialGradient id="studioLampGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFE8B0" stopOpacity={0.34} />
              <stop offset="65%" stopColor="#FFE09A" stopOpacity={0.1} />
              <stop offset="100%" stopColor="#FFE09A" stopOpacity={0} />
            </radialGradient>
            <radialGradient id="heroCyanHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity={0.56} />
              <stop offset="50%" stopColor="#38BDF8" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity={0} />
            </radialGradient>
          </defs>

          {/* Warm floor light pool under workbench */}
          <ellipse cx={1310} cy={785} rx={390} ry={62} fill="#FFE6B0" opacity={0.18} />

          {/* Hanging pendant lamp */}
          <g transform="translate(1310, 125)">
            <line x1={0} y1={-240} x2={0} y2={-22} stroke={INK} strokeWidth={5} />
            <circle cx={0} cy={35} r={215} fill="url(#studioLampGrad)" />
            <path d="M -22 -22 L 22 -22 L 70 24 L -70 24 Z" fill="#C33631" stroke={INK} strokeWidth={4.5} />
            <ellipse cx={0} cy={24} rx={24} ry={9} fill="#FFF2C2" stroke={INK} strokeWidth={3} />
          </g>

          {/* Heavy Inked Drafting Workbench (x=920..1720) */}
          <g transform="translate(920, 565)">
            <rect x={42} y={24} width={28} height={195} fill="#3B4856" stroke={INK} strokeWidth={4.5} />
            <rect x={730} y={24} width={28} height={195} fill="#3B4856" stroke={INK} strokeWidth={4.5} />
            <rect x={42} y={136} width={716} height={18} fill="#2B3540" stroke={INK} strokeWidth={4} />
            <rect x={0} y={0} width={800} height={30} rx={6} fill="#D9D2C5" stroke={INK} strokeWidth={4.5} />
            {/* Cyan bounce glow cast on tabletop */}
            <ellipse cx={185} cy={0} rx={128} ry={14} fill="#38BDF8" opacity={0.34} />
          </g>

          {/* Embedded Studio Telemetry Monitor resting cleanly on right half of bench */}
          <g transform="translate(1285, 295)">
            <rect x={166} y={246} width={72} height={26} fill="#334155" stroke={INK} strokeWidth={4} />
            <rect x={0} y={0} width={404} height={252} rx={12} fill="#0F172A" stroke="#334155" strokeWidth={8} />
            <rect x={0} y={0} width={404} height={252} rx={12} fill="none" stroke={INK} strokeWidth={4.5} />
            {/* Live screen top bar */}
            <rect x={14} y={14} width={376} height={36} rx={6} fill="#1E293B" />
            <circle cx={34} cy={32} r={6} fill="#38BDF8" />
            <text x={52} y={39} fontFamily="'TechMono', monospace" fontWeight={700} fontSize={18} fill="#E2E8F0">
              SIGNAL CLARITY
            </text>
            <text x={374} y={39} textAnchor="end" fontFamily="'TechMono', monospace" fontWeight={700} fontSize={19} fill="#38BDF8">
              {`+${gainPct}%`}
            </text>
            {/* Progressive line chart inside physical monitor */}
            <AnimatedLineChart
              x={10}
              y={54}
              width={384}
              height={186}
              points={signalData}
              localFrame={localFrame}
              startFrame={8}
              durationFrames={58}
              strokeColor="#38BDF8"
              fillColor="#38BDF8"
              labelColor="#CBD5E1"
              unitSuffix="%"
            />
          </g>

          {/* Hero Rotating Kinetic Telemetry Core on Left Side of Workbench */}
          <g transform="translate(1095, 488)">
            <circle cx={0} cy={-24} r={145} fill="url(#heroCyanHalo)" />
            <rect x={-48} y={56} width={96} height={22} rx={5} fill="#334155" stroke={INK} strokeWidth={4.5} />
            <rect x={-16} y={22} width={32} height={38} fill="#64748B" stroke={INK} strokeWidth={4} />
            <g transform={`translate(0, -24)`}>
              <circle cx={0} cy={0} r={54} fill="none" stroke="#F5C43D" strokeWidth={5} strokeDasharray="24 10" transform={`rotate(${ringRot})`} />
              <circle cx={0} cy={0} r={38} fill="none" stroke="#38BDF8" strokeWidth={4.5} strokeDasharray="16 8" transform={`rotate(${-ringRot * 1.4})`} />
              <circle cx={0} cy={0} r={22} fill="#0EA5E9" stroke={INK} strokeWidth={4} />
              <circle cx={-6} cy={-6} r={7} fill="#BAE6FD" opacity={0.85} />
              <line x1={-66} y1={0} x2={-54} y2={0} stroke="#38BDF8" strokeWidth={4} opacity={0.5 + 0.5 * Math.sin(scanProg * 12)} />
              <line x1={54} y1={0} x2={66} y2={0} stroke="#38BDF8" strokeWidth={4} opacity={0.5 + 0.5 * Math.sin(scanProg * 12)} />
            </g>
          </g>
        </svg>
      </ParallaxLayer>

      {/* LAYER 2: EXPRESSIVE CAST CHARACTER WITH CUSTOM GEAR & LIP-SYNC (1.00x) */}
      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <UniversalCharacter
            profile={PRESENTER}
            x={575}
            y={800}
            height={540}
            view="threeQuarter"
            facing="right"
            expression="neutral"
            pose="pointing"
            customTorso={<WorkshopJacket />}
            customHeadgear={<StudioHeadset />}
            customHandProp={<StylusPointer />}
            frame={globalFrame}
            isSpeaking={isSpeaking}
            loudnessPerFrame={timings.loudnessPerFrame}
            heroGlowColor="#38BDF8"
            heroGlowSide="right"
            heroGlowIntensity={0.46}
            seedOffset={1}
          />
        </svg>
      </ParallaxLayer>

      {/* LAYER 3: BLURRED FOREGROUND PROP CROPPING LEFT EDGE (1.62x + 5px BLUR) */}
      <ParallaxLayer cam={cam} depthFactor={1.62} blurPx={5}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <rect x={-36} y={540} width={190} height={580} rx={10} fill="#182330" stroke={INK} strokeWidth={6} />
          <rect x={-12} y={470} width={120} height={74} rx={8} fill="#2A3A4B" stroke={INK} strokeWidth={5} />
          <circle cx={46} cy={436} r={34} fill="#38BDF8" fillOpacity={0.28} stroke={INK} strokeWidth={5} />
        </svg>
      </ParallaxLayer>

      <VignetteOverlay tone="mid" />
    </div>
  );
};
