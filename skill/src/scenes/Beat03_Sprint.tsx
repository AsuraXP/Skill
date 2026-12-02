import React from 'react';
import { useCurrentFrame } from 'remotion';
import { evalCamera, ParallaxLayer } from '../camera/CameraRig';
import { between, easeOut, formatClock, HandNote, Kicker, PaperCard, Stage, T, TimerDial } from '../ui/twominute';
import { getBeatTiming } from '../utils/timings';

const TYPED = 'One bad sentence.';

export const Beat03_Sprint: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationFrames } = getBeatTiming('rule_big_task', 405);

  const cam = evalCamera(frame, durationFrames, {
    startScale: 1.0,
    endScale: 1.07,
    startX: -10,
    endX: 16,
    startY: 6,
    endY: -10,
    mode: 'creep',
  });

  const paperIn = easeOut(frame, 0, 16);
  const typeStart = 92;
  const chars = Math.min(TYPED.length, Math.max(0, Math.round((frame - typeStart) * 1.9)));
  const typed = TYPED.slice(0, chars);
  const typedWidth = typed.length * 33;
  const cursorOn = chars < TYPED.length || Math.sin(frame * 0.35) > 0;
  const ringIn = easeOut(frame, 10, 18);
  const progress = 0.95 * between(frame, 0, durationFrames);
  const remaining = 120 * (1 - progress);
  const noteIn = easeOut(frame, 250, 20);
  const stamp = easeOut(frame, 300, 16);

  return (
    <div style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, overflow: 'hidden' }}>
      <Stage frame={frame} glowX={1420} glowY={660} />

      <ParallaxLayer cam={cam} depthFactor={0.8}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={`bg-${i}`} x1={0} y1={90 + i * 118} x2={1920} y2={78 + i * 118} stroke="#202227" strokeWidth={2} />
          ))}
        </svg>
      </ParallaxLayer>

      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <PaperCard
            x={140}
            y={110}
            width={880}
            height={800}
            rotate={1.4}
            opacity={paperIn}
            offsetY={(1 - paperIn) * 54}
          >
            <Kicker x={56} y={80} color="#6E6558" size={24}>
              DRAFT — DO NOT EDIT
            </Kicker>
            <line x1={56} y1={106} x2={800} y2={106} stroke="#D2C2A8" strokeWidth={3} />
            <text x={812} y={80} textAnchor="end" fontFamily="'TechMono', monospace" fontSize={21} fill="#8B8172">
              page 1
            </text>

            <text x={56} y={292} fontFamily="'EditorialSerif', serif" fontWeight={700} fontSize={66} fill={T.ink}>
              {typed}
            </text>
            {cursorOn && (
              <rect x={58 + typedWidth} y={246} width={6} height={56} fill={T.accent} opacity={chars >= TYPED.length ? 0.9 : 0.75} />
            )}

            {/* Empty document body — the sentence is the whole job */}
            {[
              { y: 380, w: 720 },
              { y: 430, w: 660 },
              { y: 480, w: 700 },
            ].map((l, i) => (
              <line
                key={`blank-${i}`}
                x1={58}
                y1={l.y}
                x2={58 + l.w}
                y2={l.y}
                stroke="#D9CBB4"
                strokeWidth={12}
                strokeLinecap="round"
                opacity={0.85}
              />
            ))}

            <rect x={58} y={560} width={1.5} height={110} fill="#D9CBB4" opacity={0.7} />
            <text x={78} y={596} fontFamily="'TechMono', monospace" fontSize={22} fill="#9A8F7C" letterSpacing="0.1em">
              FIRST DRAFT
            </text>
            <text x={78} y={638} fontFamily="'TechMono', monospace" fontSize={22} fill="#B3A794" letterSpacing="0.1em">
              NO EDITING
            </text>

            <g opacity={noteIn}>
              <HandNote x={56} y={742} text="you can stop when it rings" size={46} rotate={-3} color={T.accent} />
            </g>
          </PaperCard>

          {/* PROGRESS HALO */}
          <circle cx={1500} cy={500} r={252} fill={T.accent} opacity={0.06 + 0.04 * Math.sin(frame * 0.08)} />

          <g opacity={ringIn} transform={`translate(0 ${(1 - ringIn) * 40})`}>
            <TimerDial
              cx={1500}
              cy={500}
              r={224}
              progress={progress}
              label={formatClock(remaining)}
              caption="TWO MINUTES ONLY"
              digitsSize={92}
            />
          </g>

          <g opacity={easeOut(frame, 30, 18)}>
            <text x={1500} y={806} textAnchor="middle" fontFamily="'TechMono', monospace" fontSize={25} fill="#8E867A" letterSpacing="0.2em">
              SET IT. START. STOP.
            </text>
          </g>

          {/* ALLOWED TO STOP STAMP */}
          <g opacity={stamp} transform={`translate(1290 880) rotate(-4) scale(${0.9 + 0.1 * stamp})`}>
            <rect x={0} y={0} width={420} height={88} rx={8} fill="none" stroke={T.gold} strokeWidth={4} />
            <rect x={9} y={9} width={402} height={70} rx={5} fill="none" stroke={T.gold} strokeWidth={1.5} opacity={0.65} />
            <text x={210} y={58} textAnchor="middle" fontFamily="'TechMono', monospace" fontWeight={700} fontSize={27} fill={T.gold} letterSpacing="0.14em">
              STOP = ALLOWED
            </text>
          </g>
        </svg>
      </ParallaxLayer>
    </div>
  );
};
