import React from 'react';
import { useCurrentFrame } from 'remotion';
import { evalCamera, ParallaxLayer } from '../camera/CameraRig';
import { UniversalCharacter } from '../rig/UniversalCharacter';
import { Expression, Pose } from '../types';
import { CellSet, Hand, INK, Jumpsuit, P, SceneShovel, WALT } from '../ui/prison';
import { getBeatTiming } from '../utils/timings';
import timingsJson from '../timings.json';

const timings = timingsJson as { loudnessPerFrame: number[] };

export const Beat01_Hole: React.FC<{ globalFrame: number }> = ({ globalFrame }) => {
  const frame = useCurrentFrame();
  const { durationFrames, speechStartLocalFrame, speechEndLocalFrame } = getBeatTiming('the_hole', 300);
  const isSpeaking = frame >= speechStartLocalFrame - 2 && frame <= speechEndLocalFrame;

  const cam = evalCamera(frame, durationFrames, {
    startScale: 1.0,
    endScale: 1.09,
    startX: 6,
    endX: -10,
    startY: 0,
    endY: -8,
    mode: 'creep',
  });

  const freezeAt = 132;
  const pose: Pose = 'holding';
  const expression: Expression = frame < freezeAt ? 'thinking' : frame < 190 ? 'panic' : 'deadpan';
  const guardLight = Math.max(0, Math.min(1, (frame - 120) / 40)) * Math.max(0, Math.min(1, (240 - frame) / 40));
  const dig = frame < freezeAt ? 1 : 0;

  return (
    <div style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, overflow: 'hidden' }}>
      <CellSet frame={globalFrame} floorY={760} hole={false} bulbOn={0.9} />

      {/* corridor light leaking under the door */}
      <div
        style={{
          position: 'absolute',
          left: 70,
          top: 748,
          width: 210,
          height: 16,
          background: '#FFD9A0',
          opacity: 0.18 + guardLight * 0.55,
          filter: 'blur(2px)',
        }}
      />

      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* moonlight rim on the wall behind him */}
          <ellipse cx={1090} cy={640} rx={330} ry={260} fill="#9FC3D8" opacity={0.06} />

          <UniversalCharacter
            profile={WALT}
            x={940}
            y={1010}
            height={760}
            view="threeQuarter"
            facing="left"
            expression={expression}
            pose={pose}
            customTorso={<Jumpsuit muddy={0.65} />}
            frame={globalFrame}
            isSpeaking={isSpeaking}
            loudnessPerFrame={timings.loudnessPerFrame}
            heroGlowColor="#9FC3D8"
            heroGlowSide="right"
            heroGlowIntensity={0.2}
            seedOffset={1}
          />

          {/* the shovel he leans on, in his hand, blade in the dirt */}
          <SceneShovel x={760} y={660} angle={-7 + dig * Math.sin(frame * 1.2) * 1.8} />
          <g transform="translate(773 660)">
            <Hand ry={24} />
          </g>

          {/* the hole he has been working on, in front of him */}
          <g transform="translate(470 940)">
            <ellipse cx={150} cy={52} rx={186} ry={58} fill={P.dirt} opacity={0.92} />
            <ellipse cx={150} cy={54} rx={140} ry={44} fill="#0B0908" />
            <path d="M -34 74 C 30 34 110 26 160 30 C 220 34 282 58 316 82 Z" fill={P.dirt} stroke={INK} strokeWidth={3} />
            {Array.from({ length: 9 }).map((_, i) => (
              <ellipse key={`c-${i}`} cx={-6 + i * 40} cy={80 + (i % 2) * 12} rx={13} ry={7} fill={P.dirtDark} />
            ))}
          </g>
        </svg>
      </ParallaxLayer>

      {/* dust in the moonlight */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        {Array.from({ length: 22 }).map((_, i) => (
          <circle
            key={`d-${i}`}
            cx={900 + ((i * 83) % 700)}
            cy={260 + ((i * 131) % 620)}
            r={i % 3 === 0 ? 2.4 : 1.5}
            fill="#EFE6D4"
            opacity={0.1 + 0.12 * Math.sin(frame * 0.06 + i)}
          />
        ))}
      </svg>
    </div>
  );
};
