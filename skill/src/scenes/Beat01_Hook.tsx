import React from 'react';
import { useCurrentFrame } from 'remotion';
import { evalCamera, ParallaxLayer } from '../camera/CameraRig';
import { easeOut, HandNote, Kicker, PaperCard, Stage, T, TimerDial, between } from '../ui/twominute';
import { getBeatTiming } from '../utils/timings';

export const Beat01_Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationFrames } = getBeatTiming('hook_avoid', 225);

  const cam = evalCamera(frame, durationFrames, {
    startScale: 1.02,
    endScale: 1.09,
    startX: 16,
    endX: -18,
    startY: 8,
    endY: -6,
    mode: 'creepPunch',
    punchFrame: Math.round(durationFrames * 0.62),
  });

  const paperIn = easeOut(frame, 0, 18);
  const headIn = easeOut(frame, 8, 16);
  const underline = easeOut(frame, 46, 20);
  const row1 = easeOut(frame, 58, 14);
  const row2 = easeOut(frame, 70, 14);
  const row3 = easeOut(frame, 82, 14);
  const noteIn = easeOut(frame, 108, 18);
  const dialProgress = between(frame, 0, durationFrames) * 0.92;

  return (
    <div style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, overflow: 'hidden' }}>
      <Stage frame={frame} glowX={1330} glowY={700} />

      {/* Ghost timer numeral in the back wall */}
      <ParallaxLayer cam={cam} depthFactor={0.82}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <circle cx={430} cy={880} r={330} fill="none" stroke="#212328" strokeWidth={34} />
          <circle cx={430} cy={880} r={252} fill="none" stroke="#1D1F24" strokeWidth={3} strokeDasharray="10 18" />
          <line x1={430} y1={612} x2={430} y2={742} stroke="#25272D" strokeWidth={16} strokeLinecap="round" />
          <line x1={430} y1={880} x2={586} y2={812} stroke="#25272D" strokeWidth={12} strokeLinecap="round" />
        </svg>
      </ParallaxLayer>

      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* THE LIST */}
          <PaperCard
            x={150}
            y={150}
            width={980}
            height={760}
            rotate={-2.1}
            opacity={paperIn}
            offsetY={(1 - paperIn) * 46}
          >
            <Kicker x={60} y={78} color="#6E6558" size={24}>
              TODAY'S LIST
            </Kicker>
            <line x1={60} y1={104} x2={330} y2={104} stroke="#C2B29A" strokeWidth={3} />
            <text x={868} y={78} textAnchor="end" fontFamily="'TechMono', monospace" fontSize={22} fill="#8B8172">
              no. 04
            </text>

            {/* Marker underline sits behind the headline */}
            <rect x={58} y={378} width={470 * underline} height={22} rx={6} fill={T.accent} opacity={0.42} />

            <g opacity={headIn} transform={`translate(0 ${(1 - headIn) * 26})`}>
              <text x={58} y={264} fontFamily="'EditorialSerif', serif" fontWeight={700} fontSize={124} fill={T.ink} letterSpacing="-0.02em">
                CAN'T
              </text>
              <text x={58} y={412} fontFamily="'EditorialSerif', serif" fontWeight={700} fontSize={124} fill={T.ink} letterSpacing="-0.02em">
                START?
              </text>
            </g>

            {/* Checklist */}
            {[
              { y: 548, label: 'That thing you keep avoiding', on: row1, active: true },
              { y: 640, label: 'Reply to that email', on: row2, active: false },
              { y: 720, label: 'Wash one dish', on: row3, active: false },
            ].map((row, i) => (
              <g key={`row-${i}`} opacity={row.on}>
                <circle
                  cx={76}
                  cy={row.y - 14}
                  r={20}
                  fill="none"
                  stroke={row.active ? T.accent : '#A99C86'}
                  strokeWidth={row.active ? 4.5 : 3}
                />
                {row.active && <circle cx={76} cy={row.y - 14} r={7} fill={T.accent} opacity={0.5 + 0.5 * Math.sin(frame * 0.15)} />}
                <text
                  x={128}
                  y={row.y}
                  fontFamily="'EditorialSerif', serif"
                  fontSize={42}
                  fill={row.active ? T.ink : '#8A8172'}
                  fontWeight={row.active ? 700 : 400}
                >
                  {row.label}
                </text>
              </g>
            ))}

            <g opacity={noteIn}>
              <HandNote x={612} y={700} text="just two minutes" size={46} rotate={-5} color={T.accent} />
            </g>
          </PaperCard>

          {/* TIMER CARD */}
          <g
            transform={`translate(1210 ${210 + (1 - easeOut(frame, 6, 18)) * 60}) rotate(1.4 270 300)`}
            opacity={easeOut(frame, 6, 18)}
          >
            <rect x={12} y={16} width={540} height={600} rx={18} fill="#000000" opacity={0.4} />
            <rect x={0} y={0} width={540} height={600} rx={18} fill="#191A1E" stroke="#303239" strokeWidth={3} />
            <rect x={0} y={0} width={540} height={60} rx={18} fill="#1F2025" />
            <text x={34} y={39} fontFamily="'TechMono', monospace" fontWeight={700} fontSize={22} fill={T.muted} letterSpacing="0.2em">
              NO. 01
            </text>
            <circle cx={492} cy={30} r={7} fill={T.accent} opacity={0.6 + 0.4 * Math.sin(frame * 0.12)} />

            <TimerDial
              cx={270}
              cy={282}
              r={152}
              progress={dialProgress}
              label="2:00"
              caption="THE 2-MINUTE RULE"
              digitsSize={64}
            />

            <line x1={40} y1={470} x2={500} y2={470} stroke="#2E3036" strokeWidth={2} />
            <HandNote x={270} y={534} text="one idea. one start." size={44} rotate={0} color={T.gold} opacity={0.95} />
            <text x={270} y={570} textAnchor="middle" fontFamily="'TechMono', monospace" fontSize={19} fill="#75706A" letterSpacing="0.18em">
              SET IT. THEN GO.
            </text>
          </g>
        </svg>
      </ParallaxLayer>

      {/* Foreground pencil, softened */}
      <ParallaxLayer cam={cam} depthFactor={1.45} blurPx={3}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <g transform="translate(1660 990) rotate(-28)">
            <rect x={-160} y={-16} width={320} height={32} rx={4} fill="#E5B94E" stroke="#17181A" strokeWidth={5} />
            <rect x={-160} y={-16} width={54} height={32} fill="#C4506A" stroke="#17181A" strokeWidth={5} />
            <polygon points="-160,-16 -212,0 -160,16" fill="#F4ECDE" stroke="#17181A" strokeWidth={5} />
            <polygon points="-212,0 -196,-7 -196,7" fill="#17181A" />
          </g>
        </svg>
      </ParallaxLayer>
    </div>
  );
};
