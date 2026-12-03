import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { evalCamera, ParallaxLayer } from '../camera/CameraRig';
import { UniversalCharacter } from '../rig/UniversalCharacter';
import { Expression } from '../types';
import { INK, Jumpsuit, P, PropCash, VaultSet, WALT } from '../ui/prison';
import { getBeatTiming } from '../utils/timings';
import timingsJson from '../timings.json';

const timings = timingsJson as { loudnessPerFrame: number[] };

export const Beat02_Vault: React.FC<{ globalFrame: number }> = ({ globalFrame }) => {
  const frame = useCurrentFrame();
  const { durationFrames, speechStartLocalFrame, speechEndLocalFrame } = getBeatTiming('the_vault', 360);
  const isSpeaking = frame >= speechStartLocalFrame - 2 && frame <= speechEndLocalFrame;

  const cam = evalCamera(frame, durationFrames, {
    startScale: 1.26,
    endScale: 1.02,
    startX: -120,
    endX: 30,
    startY: 120,
    endY: -10,
    mode: 'settle',
  });

  const rise = interpolate(frame, [10, 120], [1210, 1000], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const expression: Expression = frame < 90 ? 'thinking' : frame < 210 ? 'surprised' : 'happy';
  const grabbing = frame >= 236;

  return (
    <div style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, overflow: 'hidden' }}>
      <VaultSet frame={globalFrame} />

      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <UniversalCharacter
            profile={WALT}
            x={860}
            y={rise}
            height={760}
            view="threeQuarter"
            facing="right"
            expression={expression}
            pose={grabbing ? 'holding' : 'talking'}
            customTorso={<Jumpsuit muddy={0.8} />}
            customHandProp={grabbing ? <PropCash count={3} tilted={-4} /> : undefined}
            frame={globalFrame}
            isSpeaking={isSpeaking}
            loudnessPerFrame={timings.loudnessPerFrame}
            heroGlowColor="#E8C15A"
            heroGlowSide="right"
            heroGlowIntensity={0.22}
            seedOffset={2}
          />

        </svg>
      </ParallaxLayer>

      {/* warm glow from the cash shelves as it registers */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse 60% 55% at 62% 46%, rgba(232,193,90,0.16), rgba(232,193,90,0) 70%)',
          opacity: Math.min(1, Math.max(0, (frame - 150) / 90)),
        }}
      />
    </div>
  );
};
