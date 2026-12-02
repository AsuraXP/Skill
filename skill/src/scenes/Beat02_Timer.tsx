import React from 'react';
import { useCurrentFrame } from 'remotion';
import { evalCamera, ParallaxLayer } from '../camera/CameraRig';
import { UniversalCharacter } from '../rig/UniversalCharacter';
import { Expression, Pose } from '../types';
import { DeskShadow, DeskSlab, MAYA, MayaCardigan, MayaHeadphones, NightRoom, PropMug, PropTimer } from '../ui/maya';
import { getBeatTiming } from '../utils/timings';
import timingsJson from '../timings.json';

const timings = timingsJson as { loudnessPerFrame: number[] };

export const Beat02_Timer: React.FC<{ globalFrame: number }> = ({ globalFrame }) => {
  const frame = useCurrentFrame();
  const { durationFrames, speechStartLocalFrame, speechEndLocalFrame } = getBeatTiming('two_minutes', 375);
  const isSpeaking = frame >= speechStartLocalFrame - 2 && frame <= speechEndLocalFrame;

  const cam = evalCamera(frame, durationFrames, {
    startScale: 1.1,
    endScale: 1.02,
    startX: -22,
    endX: 16,
    startY: -8,
    endY: 8,
    mode: 'settle',
  });

  const shrugAt = 300;
  const pose: Pose = frame >= shrugAt ? 'shrugging' : 'holding';
  const expression: Expression = frame < 70 ? 'thinking' : frame < shrugAt ? 'neutral' : 'happy';
  const twist = Math.min(1, Math.max(0, (frame - 62) / 30));
  const progress = 0.02 + twist * 0.1 + Math.max(0, frame - 92) * 0.0016;

  return (
    <div style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, overflow: 'hidden' }}>
      <NightRoom frame={globalFrame} deskY={820} />

      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <UniversalCharacter
            profile={MAYA}
            x={900}
            y={1180}
            height={1000}
            view="threeQuarter"
            facing="right"
            expression={expression}
            pose={pose}
            customTorso={<MayaCardigan />}
            customHeadgear={<MayaHeadphones />}
            customHandProp={pose === 'holding' ? <PropTimer progress={progress} size={0.62} /> : undefined}
            frame={globalFrame}
            isSpeaking={isSpeaking}
            loudnessPerFrame={timings.loudnessPerFrame}
            heroGlowColor="#FF6A3D"
            heroGlowSide="right"
            heroGlowIntensity={0.3}
            seedOffset={2}
          />
        </svg>
      </ParallaxLayer>

      <ParallaxLayer cam={cam} depthFactor={1.24}>
        <DeskSlab frame={globalFrame} y={820}>
          <DeskShadow x={1420} rx={40} ry={9} />
          <g transform="translate(1420 792)">
            <PropMug frame={globalFrame} />
          </g>
        </DeskSlab>
      </ParallaxLayer>
    </div>
  );
};
