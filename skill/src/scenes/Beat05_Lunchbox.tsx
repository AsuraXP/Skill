import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { evalCamera, ParallaxLayer } from '../camera/CameraRig';
import { UniversalCharacter } from '../rig/UniversalCharacter';
import { Expression } from '../types';
import {
  FadeToBlack,
  FenceOverlay,
  GUARD,
  GUARD2,
  GateSet,
  GuardCap,
  Jumpsuit,
  P,
  PropLunchbox,
  WALT,
} from '../ui/prison';
import { getBeatTiming } from '../utils/timings';
import timingsJson from '../timings.json';

const timings = timingsJson as { loudnessPerFrame: number[] };

export const Beat05_Lunchbox: React.FC<{ globalFrame: number }> = ({ globalFrame }) => {
  const frame = useCurrentFrame();
  const { durationFrames, speechStartLocalFrame, speechEndLocalFrame } = getBeatTiming('the_lunchbox', 405);
  const isSpeaking = frame >= speechStartLocalFrame - 2 && frame <= speechEndLocalFrame;

  const cam = evalCamera(frame, durationFrames, {
    startScale: 1.0,
    endScale: 1.08,
    startX: -8,
    endX: 12,
    startY: 4,
    endY: -6,
    mode: 'creep',
  });

  const g1x = interpolate(frame, [0, 405], [660, 1160], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const g2x = interpolate(frame, [0, 405], [1010, 1540], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const step = Math.sin(frame * 0.34) * 6;
  const waltExpr: Expression = frame < 200 ? 'deadpan' : 'happy';

  return (
    <div style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, overflow: 'hidden' }}>
      <GateSet frame={globalFrame} />

      {/* Walt behind the fence, watching them go */}
      <ParallaxLayer cam={cam} depthFactor={1.06}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <UniversalCharacter
            profile={WALT}
            x={500}
            y={1000}
            height={640}
            view="threeQuarter"
            facing="right"
            expression={waltExpr}
            pose="pointing"
            customTorso={<Jumpsuit muddy={0.3} />}
            frame={globalFrame}
            isSpeaking={false}
            seedOffset={1}
          />
        </svg>
      </ParallaxLayer>

      <FenceOverlay />

      {/* the guards, out the gate, lunch boxes in hand */}
      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <UniversalCharacter
            profile={GUARD2}
            x={g2x}
            y={960 + step}
            height={760}
            view="threeQuarter"
            facing="right"
            expression="happy"
            pose="walking"
            customHeadgear={<GuardCap tilt={-3} />}
            customHandProp={<PropLunchbox />}
            frame={globalFrame}
            seedOffset={9}
          />
          <UniversalCharacter
            profile={GUARD}
            x={g1x}
            y={980 - step}
            height={790}
            view="threeQuarter"
            facing="right"
            expression={frame < 260 ? 'deadpan' : 'happy'}
            pose="walking"
            customHeadgear={<GuardCap tilt={2} />}
            customHandProp={<PropLunchbox />}
            frame={globalFrame}
            isSpeaking={isSpeaking}
            loudnessPerFrame={timings.loudnessPerFrame}
            seedOffset={7}
          />
        </svg>
      </ParallaxLayer>

      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <FadeToBlack frame={frame} from={durationFrames - 12} to={durationFrames - 1} />
      </svg>
    </div>
  );
};
