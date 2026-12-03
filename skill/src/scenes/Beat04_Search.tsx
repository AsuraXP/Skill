import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { evalCamera, ParallaxLayer } from '../camera/CameraRig';
import { UniversalCharacter } from '../rig/UniversalCharacter';
import { Expression, Pose } from '../types';
import { CellSet, GUARD, GUARD2, GuardCap, INK, Jumpsuit, P, PropFlashlight, SearchBeam, WALT } from '../ui/prison';
import { getBeatTiming } from '../utils/timings';
import timingsJson from '../timings.json';

const timings = timingsJson as { loudnessPerFrame: number[] };

export const Beat04_Search: React.FC<{ globalFrame: number }> = ({ globalFrame }) => {
  const frame = useCurrentFrame();
  const { durationFrames, speechStartLocalFrame, speechEndLocalFrame } = getBeatTiming('the_search', 360);
  const isSpeaking = frame >= speechStartLocalFrame - 2 && frame <= speechEndLocalFrame;

  const cam = evalCamera(frame, durationFrames, {
    startScale: 1.16,
    endScale: 1.02,
    startX: 40,
    endX: -6,
    startY: 10,
    endY: -4,
    mode: 'settle',
  });

  const walk = interpolate(frame, [0, 96], [120, 470], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const walk2 = interpolate(frame, [12, 108], [40, 250], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const flip = Math.min(1, Math.max(0, (frame - 132) / 46));

  const g1Pose: Pose = frame < 96 ? 'walking' : 'pointing';
  const g1Expr: Expression = frame < 120 ? 'concerned' : 'deadpan';
  const g2Pose: Pose = frame > 250 ? 'shrugging' : frame < 96 ? 'walking' : 'holding';
  const waltExpr: Expression = frame < 250 ? 'concerned' : 'deadpan';

  return (
    <div style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, overflow: 'hidden' }}>
      <CellSet frame={globalFrame} floorY={760} hole={false} bulbOn={0.35} morning={1} />

      {/* dawn light through the bars */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(200deg, rgba(255,214,170,0.22), rgba(255,214,170,0) 46%)',
          opacity: 0.9,
        }}
      />

      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* the bunk, mattress torn off it */}
          <g transform="translate(1120 300)">
            {flip > 0.01 && flip < 0.99 && (
              <g transform={`translate(${flip * 240} ${-flip * 150}) rotate(${flip * 26} 230 0)`} opacity={1 - Math.max(0, (flip - 0.72) / 0.28)}>
                <rect x={14} y={-46} width={460} height={46} rx={9} fill="#8A8477" stroke={INK} strokeWidth={3.6} />
                <rect x={20} y={-40} width={190} height={30} rx={6} fill="#6E7A72" opacity={0.85} />
                <path d="M 210 -44 L 400 -44 L 392 -12 L 210 -12 Z" fill="#5F6B63" opacity={0.6} />
              </g>
            )}
            {flip > 0.45 && (
              <g opacity={Math.min(1, (flip - 0.45) * 2.4)}>
                <rect x={6} y={352} width={476} height={20} rx={3} fill="#2E3138" stroke={INK} strokeWidth={3} />
                {Array.from({ length: 9 }).map((_, i) => (
                  <line key={`spring-${i}`} x1={22 + i * 52} y1={356} x2={22 + i * 52} y2={378} stroke="#6B6F73" strokeWidth={3} />
                ))}
                <rect x={6} y={392} width={476} height={20} rx={3} fill="#2E3138" stroke={INK} strokeWidth={3} />
                {Array.from({ length: 9 }).map((_, i) => (
                  <line key={`spring2-${i}`} x1={22 + i * 52} y1={396} x2={22 + i * 52} y2={418} stroke="#6B6F73" strokeWidth={3} />
                ))}
              </g>
            )}
          </g>

          <UniversalCharacter
            profile={WALT}
            x={980}
            y={1010}
            height={780}
            view="threeQuarter"
            facing="right"
            expression={waltExpr}
            pose={frame < 250 ? 'idle' : 'shrugging'}
            customTorso={<Jumpsuit muddy={0.4} />}
            frame={globalFrame}
            isSpeaking={isSpeaking}
            loudnessPerFrame={timings.loudnessPerFrame}
            heroGlowColor="#FFD9A0"
            heroGlowSide="right"
            heroGlowIntensity={0.18}
            seedOffset={1}
          />

          <UniversalCharacter
            profile={GUARD}
            x={walk}
            y={1030}
            height={800}
            view="threeQuarter"
            facing="right"
            expression={g1Expr}
            pose={g1Pose}
            customHeadgear={<GuardCap tilt={-4} />}
            customHandProp={<PropFlashlight frame={globalFrame} />}
            frame={globalFrame}
            seedOffset={7}
          />

          <UniversalCharacter
            profile={GUARD2}
            x={walk2}
            y={1030}
            height={780}
            view="threeQuarter"
            facing="right"
            expression="concerned"
            pose={g2Pose}
            customHeadgear={<GuardCap tilt={3} />}
            frame={globalFrame}
            seedOffset={9}
          />

          <SearchBeam x={walk + 210} y={620} width={720} opacity={0.2} />
          <SearchBeam x={walk2 + 200} y={660} width={560} opacity={0.14} />
        </svg>
      </ParallaxLayer>
    </div>
  );
};
