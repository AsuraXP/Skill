import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { evalCamera, ParallaxLayer } from '../camera/CameraRig';
import { UniversalCharacter } from '../rig/UniversalCharacter';
import { Expression } from '../types';
import { Beard, CellSet, IKE, INK, Jumpsuit, P, PrisonVest, WALT } from '../ui/prison';
import { getBeatTiming } from '../utils/timings';
import timingsJson from '../timings.json';

const timings = timingsJson as { loudnessPerFrame: number[] };

export const Beat03_Return: React.FC<{ globalFrame: number }> = ({ globalFrame }) => {
  const frame = useCurrentFrame();
  const { durationFrames, speechStartLocalFrame, speechEndLocalFrame } = getBeatTiming('break_back_in', 375);
  const isSpeaking = frame >= speechStartLocalFrame - 2 && frame <= speechEndLocalFrame;

  const cam = evalCamera(frame, durationFrames, {
    startScale: 1.04,
    endScale: 1.14,
    startX: 8,
    endX: -26,
    startY: 0,
    endY: -10,
    mode: 'settle',
  });

  const rise = interpolate(frame, [0, 96], [1160, 1000], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const waltExpression: Expression = frame < 110 ? 'panic' : frame < 220 ? 'deadpan' : 'thinking';
  const ikeExpression: Expression = frame < 210 ? 'deadpan' : 'happy';

  return (
    <div style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, overflow: 'hidden' }}>
      <CellSet frame={globalFrame} floorY={760} hole={false} bulbOn={0.85} />

      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* Ike on the lower bunk, watching */}
          <UniversalCharacter
            profile={IKE}
            x={1330}
            y={712}
            height={560}
            view="threeQuarter"
            facing="left"
            expression={ikeExpression}
            pose={frame < 240 ? 'sitting' : 'talking'}
            customTorso={<PrisonVest />}
            customHeadgear={<Beard />}
            frame={globalFrame}
            isSpeaking={false}
            heroGlowColor="#FFD9A0"
            heroGlowSide="left"
            heroGlowIntensity={0.18}
            seedOffset={3}
          />

          <UniversalCharacter
            profile={WALT}
            x={700}
            y={rise}
            height={760}
            view="threeQuarter"
            facing="right"
            expression={waltExpression}
            pose="holding"
            customTorso={<Jumpsuit muddy={1} />}
            frame={globalFrame}
            isSpeaking={isSpeaking}
            loudnessPerFrame={timings.loudnessPerFrame}
            heroGlowColor="#FFD9A0"
            heroGlowSide="left"
            heroGlowIntensity={0.2}
            seedOffset={1}
          />

          {/* the hole he just climbed out of */}
          <g transform="translate(520 946)">
            <ellipse cx={150} cy={54} rx={196} ry={60} fill={P.dirt} opacity={0.92} />
            <ellipse cx={150} cy={56} rx={146} ry={44} fill="#0B0908" />
            <path d="M -30 80 C 40 42 120 34 172 38 C 232 42 292 66 322 90 Z" fill={P.dirt} stroke={INK} strokeWidth={3} />
            {Array.from({ length: 8 }).map((_, i) => (
              <ellipse key={`c-${i}`} cx={0 + i * 42} cy={84 + (i % 2) * 10} rx={14} ry={7} fill={P.dirtDark} />
            ))}
          </g>
        </svg>
      </ParallaxLayer>

      {/* dust settling in the cell */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        {Array.from({ length: 18 }).map((_, i) => (
          <circle
            key={`d-${i}`}
            cx={520 + ((i * 97) % 640)}
            cy={420 + ((i * 121) % 460)}
            r={i % 3 === 0 ? 2.2 : 1.4}
            fill="#EFE6D4"
            opacity={0.1 + 0.1 * Math.sin(frame * 0.05 + i)}
          />
        ))}
      </svg>
    </div>
  );
};
