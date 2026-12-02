import React from 'react';
import { useCurrentFrame } from 'remotion';
import { evalCamera, ParallaxLayer } from '../camera/CameraRig';
import { CheckMark, easeInOut, easeOut, HandNote, Kicker, Stage, T } from '../ui/twominute';
import { getBeatTiming } from '../utils/timings';

const STEPS = [
  { label: 'Pick one thing', at: 24 },
  { label: 'Set two minutes', at: 86 },
  { label: 'Start', at: 142 },
];

export const Beat05_Start: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationFrames } = getBeatTiming('cta_start', 390);

  const cam = evalCamera(frame, durationFrames, {
    startScale: 1.02,
    endScale: 1.06,
    startX: -8,
    endX: 12,
    startY: 4,
    endY: -6,
    mode: 'settle',
  });

  const headIn = easeOut(frame, 0, 16);
  const stepIn = easeOut(frame, 190, 26);
  const fadeOut = easeInOut(frame, 188, 30);
  const endIn = easeOut(frame, 214, 24);

  const press = easeOut(frame, 132, 10) - easeOut(frame, 148, 12);
  const buttonScale = 1 - 0.06 * Math.max(0, press);
  const ringPulse = 1 + ((frame % 46) / 46) * 0.16;

  return (
    <div style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, overflow: 'hidden' }}>
      <Stage frame={frame} variant="paper" glowX={1380} glowY={520} />

      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* PHASE A — set your move */}
          <g opacity={1 - fadeOut}>
            <g opacity={headIn}>
              <Kicker x={140} y={168} color="#6E6558" size={26}>
                YOUR MOVE
              </Kicker>
              <text x={138} y={314} fontFamily="'EditorialSerif', serif" fontWeight={700} fontSize={86} fill={T.ink}>
                PICK ONE THING.
              </text>
            </g>

            {STEPS.map((step, i) => {
              const on = easeOut(frame, step.at, 14);
              const check = easeOut(frame, step.at + 14, 10);
              const y = 452 + i * 106;
              return (
                <g key={step.label} opacity={on}>
                  <circle cx={168} cy={y - 13} r={23} fill={i === 2 ? T.accent : 'none'} stroke={i === 2 ? T.accent : '#A2977F'} strokeWidth={i === 2 ? 4.5 : 3} />
                  <text
                    x={218}
                    y={y}
                    fontFamily="'EditorialSerif', serif"
                    fontWeight={i === 2 ? 700 : 400}
                    fontSize={46}
                    fill={T.ink}
                  >
                    {step.label}
                  </text>
                  <CheckMark x={598} y={y - 8} size={40} progress={check} color="#2E9E6B" width={8} />
                </g>
              );
            })}

            <g opacity={easeOut(frame, 176, 18)}>
              <HandNote x={140} y={818} text="that's the whole trick" size={52} rotate={-3} color={T.accent} />
            </g>

            {/* THE BUTTON */}
            <g transform={`translate(1436 486) scale(${buttonScale})`}>
              <circle cx={0} cy={0} r={252} fill={T.accent} opacity={0.1} />
              <circle cx={0} cy={0} r={210 * ringPulse} fill="none" stroke={T.accent} strokeWidth={3} opacity={0.22} />
              <circle cx={0} cy={0} r={192} fill="#000000" opacity={0.14} transform="translate(0 12)" />
              <circle cx={0} cy={0} r={192} fill={T.accent} />
              <circle cx={0} cy={0} r={192} fill="none" stroke="#FFB59C" strokeWidth={2} opacity={0.5} />
              <text x={0} y={26} textAnchor="middle" fontFamily="'EditorialSerif', serif" fontWeight={700} fontSize={88} fill="#FFFFFF" letterSpacing="0.02em">
                START
              </text>
            </g>

            <g opacity={easeOut(frame, 96, 18)}>
              <text x={1436} y={796} textAnchor="middle" fontFamily="'TechMono', monospace" fontWeight={700} fontSize={58} fill={T.ink} letterSpacing="0.04em">
                02:00
              </text>
              <text x={1436} y={840} textAnchor="middle" fontFamily="'TechMono', monospace" fontSize={22} fill="#8B8172" letterSpacing="0.24em">
                ON THE CLOCK
              </text>
            </g>
          </g>

          {/* PHASE B — end card */}
          <g opacity={endIn}>
            <rect x={0} y={0} width={1920} height={1080} fill="#121316" />
            <circle cx={960} cy={470} r={330} fill="none" stroke="#24262B" strokeWidth={3} />
            <circle cx={960} cy={470} r={286} fill="none" stroke="#1F2126" strokeWidth={2} strokeDasharray="6 14" />
            <g>
              <circle cx={960} cy={372} r={7} fill={T.accent} />
            </g>

            <text x={960} y={512} textAnchor="middle" fontFamily="'EditorialSerif', serif" fontWeight={700} fontSize={124} fill={T.cream} letterSpacing="-0.01em">
              THE 2-MINUTE RULE
            </text>
            <rect x={960 - 300 * endIn} y={548} width={600 * endIn} height={10} rx={5} fill={T.accent} />
            <text x={960} y={632} textAnchor="middle" fontFamily="'TechMono', monospace" fontWeight={700} fontSize={34} fill={T.gold} letterSpacing="0.2em">
              START SMALL. START NOW.
            </text>
            <text x={960} y={706} textAnchor="middle" fontFamily="'TechMono', monospace" fontSize={22} fill="#8E867A" letterSpacing="0.18em">
              ONE MINUTE · ONE IDEA · ONE START
            </text>
          </g>
        </svg>
      </ParallaxLayer>
    </div>
  );
};
