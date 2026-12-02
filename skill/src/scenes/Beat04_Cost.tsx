import React from 'react';
import { useCurrentFrame } from 'remotion';
import { evalCamera, ParallaxLayer } from '../camera/CameraRig';
import { easeOut, HandNote, Kicker, SketchArrow, Stage, T } from '../ui/twominute';
import { getBeatTiming } from '../utils/timings';

export const Beat04_Cost: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationFrames } = getBeatTiming('why_it_works', 405);

  const cam = evalCamera(frame, durationFrames, {
    startScale: 1.09,
    endScale: 1.02,
    startX: 20,
    endX: -8,
    startY: -8,
    endY: 6,
    mode: 'settle',
  });

  const rise = easeOut(frame, 0, 26);
  const label = easeOut(frame, 12, 16);
  const lineTwo = easeOut(frame, 22, 18);
  const flag = easeOut(frame, 40, 20);
  const step = easeOut(frame, 120, 20);
  const arrow = easeOut(frame, 180, 24);
  const punch = 1 + Math.sin(Math.max(0, frame - 150) * 0.09) * 0.03;

  return (
    <div style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, overflow: 'hidden' }}>
      <Stage frame={frame} variant="night" glowX={1080} glowY={640} />

      <ParallaxLayer cam={cam} depthFactor={0.62}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {Array.from({ length: 60 }).map((_, i) => {
            const x = ((i * 317) % 1860) + 30;
            const y = ((i * 193) % 420) + 40;
            return <circle key={`star-${i}`} cx={x} cy={y} r={i % 7 === 0 ? 2.2 : 1.4} fill="#B8C0CC" opacity={0.25 + 0.25 * Math.sin(frame * 0.02 + i)} />;
          })}
          <circle cx={1720} cy={180} r={64} fill="#F4ECDE" opacity={0.08} />
          <circle cx={1720} cy={180} r={34} fill="#F4ECDE" opacity={0.14} />
        </svg>
      </ParallaxLayer>

      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* HEADLINE */}
          <g opacity={easeOut(frame, 0, 14)}>
            <Kicker x={140} y={158} color="#8E867A" size={26}>
              WHY IT WORKS
            </Kicker>
          </g>
          <g opacity={label} transform={`translate(0 ${(1 - label) * 30})`}>
            <text x={138} y={308} fontFamily="'EditorialSerif', serif" fontWeight={700} fontSize={88} fill={T.cream}>
              STARTING IS
            </text>
          </g>
          <g opacity={lineTwo} transform={`translate(${(1 - lineTwo) * -20} 0)`}>
            <text x={138} y={412} fontFamily="'EditorialSerif', serif" fontWeight={700} fontSize={88} fill={T.accent}>
              THE EXPENSIVE PART.
            </text>
          </g>

          {/* MOUNTAIN MASS — the whole task, drawn far bigger than the first step */}
          <g opacity={rise} transform={`translate(0 ${(1 - rise) * 150})`}>
            <polygon
              points="40,986 300,752 470,808 690,596 900,470 1180,360 1370,548 1540,510 1690,660 1890,986"
              fill="#2C313A"
              stroke="#4B515D"
              strokeWidth={5}
            />
            <polygon points="40,986 300,752 470,808 690,596 900,470 1180,360 1370,548 1540,510 1690,660 1890,986 1890,1070 40,1070" fill="#20242B" opacity={0.9} />
            <polygon points="40,986 300,752 470,808 690,596 900,470 1180,360 1180,986" fill="#363C47" opacity={0.55} />
            <line x1={300} y1={752} x2={1180} y2={360} stroke="#6A7280" strokeWidth={4} opacity={0.5} />
            <polygon points="1180,360 1116,444 1148,432 1172,462 1200,424 1244,448" fill={T.cream} opacity={0.9} />

            {/* Ridge shading */}
            <line x1={1180} y1={360} x2={1000} y2={986} stroke="#454B56" strokeWidth={3} opacity={0.85} />
            <line x1={1180} y1={360} x2={1460} y2={986} stroke="#454B56" strokeWidth={3} opacity={0.85} />
          </g>

          {/* SUMMIT FLAG */}
          <g opacity={flag}>
            <line x1={1180} y1={362} x2={1180} y2={272} stroke={T.cream} strokeWidth={5} />
            <polygon points={`1180,278 ${1180 + 70 * flag},294 1180,318`} fill={T.gold} />
            <text x={1214} y={262} fontFamily="'TechMono', monospace" fontSize={25} fill="#B9B1A3" letterSpacing="0.14em">
              THE WHOLE TASK
            </text>
          </g>

          {/* THE FIRST TWO MINUTES — deliberately small and lit */}
          <g opacity={step} transform={`translate(0 ${(1 - step) * 30})`}>
            <ellipse cx={872} cy={962} rx={190} ry={30} fill={T.accent} opacity={0.16} />
            <rect x={762} y={932} width={220} height={36} rx={4} fill={T.accent} />
            <rect x={762} y={932} width={220} height={36} rx={4} fill="none" stroke="#FFD1C0" strokeWidth={2} opacity={0.6} />
            <text x={772} y={1014} fontFamily="'TechMono', monospace" fontWeight={700} fontSize={27} fill="#FFB59C" letterSpacing="0.12em">
              FIRST 2 MINUTES
            </text>
          </g>

          <SketchArrow from={[1010, 992]} to={[990, 950]} progress={arrow} color={T.gold} curve={0.3} width={4} />

          <g opacity={easeOut(frame, 220, 20)}>
            <HandNote x={392} y={884} text="you only have to touch it" size={44} rotate={-5} color={T.cream} opacity={0.92} />
          </g>

          <g opacity={easeOut(frame, 250, 20)}>
            <text x={1240} y={1024} fontFamily="'TechMono', monospace" fontSize={24} fill="#7E776D" letterSpacing="0.14em">
              THE DREAD PRICES THE WHOLE CLIMB.
            </text>
          </g>

          {/* Pulse marker on the first step */}
          <circle cx={872} cy={950} r={8 * punch} fill={T.gold} opacity={0.8} />
        </svg>
      </ParallaxLayer>
    </div>
  );
};
