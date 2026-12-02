import React from 'react';
import { useCurrentFrame } from 'remotion';
import { evalCamera, ParallaxLayer } from '../camera/CameraRig';
import { CheckMark, easeOut, HandNote, Kicker, SketchArrow, Stage, T } from '../ui/twominute';
import { getBeatTiming } from '../utils/timings';
import { springPop } from '../utils/motion';

const TASKS = [
  { label: 'Reply to that email', pop: 118, check: 132 },
  { label: 'Wash the one dish', pop: 174, check: 188 },
  { label: 'Fill out the form', pop: 230, check: 244 },
];

export const Beat02_Rule: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationFrames } = getBeatTiming('rule_under_two', 375);

  const cam = evalCamera(frame, durationFrames, {
    startScale: 1.05,
    endScale: 1.0,
    startX: -14,
    endX: 10,
    startY: -6,
    endY: 4,
    mode: 'settle',
  });

  const head = easeOut(frame, 0, 16);
  const under = easeOut(frame, 8, 16);
  const now = easeOut(frame, 20, 16);
  const note = easeOut(frame, 300, 18);
  const arrow = easeOut(frame, 250, 22);

  return (
    <div style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, overflow: 'hidden' }}>
      <Stage frame={frame} glowX={520} glowY={720} />

      <ParallaxLayer cam={cam} depthFactor={0.86}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Ruled wall lines behind the left column */}
          {Array.from({ length: 7 }).map((_, i) => (
            <line key={`rl-${i}`} x1={100} y1={250 + i * 96} x2={820} y2={250 + i * 96} stroke="#26282D" strokeWidth={2} />
          ))}
          <circle cx={196} cy={944} r={214} fill="none" stroke="#22242A" strokeWidth={26} />
          <circle cx={196} cy={944} r={150} fill="none" stroke="#1E2025" strokeWidth={3} strokeDasharray="12 16" />
          <line x1={196} y1={944} x2={196} y2={800} stroke="#26282F" strokeWidth={12} strokeLinecap="round" />
          <line x1={196} y1={944} x2={318} y2={900} stroke="#26282F" strokeWidth={9} strokeLinecap="round" />
        </svg>
      </ParallaxLayer>

      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <g opacity={head}>
            <Kicker x={140} y={168} color="#8E867A" size={26}>
              RULE 01
            </Kicker>
          </g>

          <g opacity={under} transform={`translate(0 ${(1 - under) * 34})`}>
            <text x={138} y={330} fontFamily="'EditorialSerif', serif" fontWeight={700} fontSize={120} fill={T.cream} letterSpacing="-0.01em">
              UNDER
            </text>
          </g>
          <g opacity={under}>
            <text x={138} y={468} fontFamily="'TechMono', monospace" fontWeight={700} fontSize={126} fill={T.accent} letterSpacing="-0.02em">
              2:00
            </text>
            <line x1={138} y1={492} x2={138 + 360 * under} y2={492} stroke={T.accent} strokeWidth={5} opacity={0.6} />
          </g>
          <g opacity={now} transform={`translate(${(1 - now) * -26} 0)`}>
            <text x={138} y={612} fontFamily="'EditorialSerif', serif" fontWeight={700} fontSize={88} fill={T.cream}>
              DO IT NOW.
            </text>
            <text x={140} y={700} fontFamily="'TechMono', monospace" fontSize={27} fill="#8E867A" letterSpacing="0.14em">
              NO PLAN NEEDED.
            </text>
          </g>

          <g opacity={note}>
            <HandNote x={140} y={806} text="just say yes" size={48} rotate={-3} color={T.gold} />
          </g>

          <SketchArrow from={[720, 650]} to={[975, 330]} progress={arrow} color={T.accent} curve={0.22} width={5} />

          {/* TASK CARDS */}
          {TASKS.map((task, i) => {
            const pop = springPop(frame, task.pop, 14, 1.8);
            const check = easeOut(frame, task.check, 10);
            const y = 236 + i * 206;
            const rot = i === 0 ? -1.2 : i === 1 ? 0.9 : -0.7;
            return (
              <g key={task.label} opacity={Math.min(1, pop)} transform={`translate(${1010 + (1 - Math.min(1, pop)) * 90} ${y}) rotate(${rot} 380 76) scale(${0.94 + 0.06 * Math.min(1, pop)})`}>
                <rect x={10} y={12} width={762} height={152} rx={12} fill="#000000" opacity={0.38} />
                <rect x={0} y={0} width={762} height={152} rx={12} fill={T.paper} />
                <rect x={0} y={0} width={762} height={152} rx={12} fill="none" stroke="#D6C7AE" strokeWidth={2} />
                <circle cx={78} cy={76} r={30} fill="#EFE3D0" stroke={T.accent} strokeWidth={3} />
                <text x={78} y={87} textAnchor="middle" fontFamily="'TechMono', monospace" fontWeight={700} fontSize={27} fill={T.inkSoft}>
                  {`0${i + 1}`}
                </text>
                <text x={136} y={90} fontFamily="'EditorialSerif', serif" fontWeight={700} fontSize={42} fill={T.ink}>
                  {task.label}
                </text>
                <CheckMark x={636} y={82} size={42} progress={check} color="#2E9E6B" width={8} />
                <line x1={136} y1={108} x2={470} y2={108} stroke="#D8C9B0" strokeWidth={3} />
              </g>
            );
          })}

          {/* Running checklist marker on the right edge */}
          <g opacity={easeOut(frame, 250, 16)}>
            <text x={1792} y={110} textAnchor="end" fontFamily="'TechMono', monospace" fontSize={24} fill="#7E776D" letterSpacing="0.2em">
              2 MINUTES OR LESS
            </text>
          </g>
        </svg>
      </ParallaxLayer>
    </div>
  );
};
