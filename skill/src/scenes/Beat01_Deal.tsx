import React from 'react';
import { useCurrentFrame } from 'remotion';
import { evalCamera, ParallaxLayer } from '../camera/CameraRig';
import { UniversalCharacter } from '../rig/UniversalCharacter';
import { Expression } from '../types';
import {
  DeskSlab,
  MAYA,
  MayaCardigan,
  MayaHeadphones,
  NightRoom,
  PropMug,
  PropPaperStack,
  PropPhone,
} from '../ui/maya';
import { getBeatTiming } from '../utils/timings';
import timingsJson from '../timings.json';

const timings = timingsJson as { loudnessPerFrame: number[] };

export const Beat01_Deal: React.FC<{ globalFrame: number }> = ({ globalFrame }) => {
  const frame = useCurrentFrame();
  const { durationFrames, speechStartLocalFrame, speechEndLocalFrame } = getBeatTiming('deal_night', 300);
  const isSpeaking = frame >= speechStartLocalFrame - 2 && frame <= speechEndLocalFrame;

  const cam = evalCamera(frame, durationFrames, {
    startScale: 1.02,
    endScale: 1.11,
    startX: 26,
    endX: -18,
    startY: 10,
    endY: -6,
    mode: 'creepPunch',
    punchFrame: Math.round(durationFrames * 0.6),
  });

  const expression: Expression = frame < 76 ? 'deadpan' : frame < 150 ? 'panic' : frame < 226 ? 'deadpan' : 'thinking';
  const phoneGlow = 0.55 + 0.35 * Math.sin(frame * 0.06);

  return (
    <div style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, overflow: 'hidden' }}>
      <NightRoom frame={globalFrame} deskY={740} />

      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* cool phone light spilling onto her */}
          <ellipse cx={900} cy={640} rx={190} ry={210} fill="#9FD8F5" opacity={0.07 + 0.02 * Math.sin(frame * 0.06)} />

          <UniversalCharacter
            profile={MAYA}
            x={820}
            y={980}
            height={700}
            view="threeQuarter"
            facing="right"
            expression={expression}
            pose="holding"
            customTorso={<MayaCardigan />}
            customHeadgear={<MayaHeadphones />}
            customHandProp={<PropPhone glow={phoneGlow} />}
            frame={globalFrame}
            isSpeaking={isSpeaking}
            loudnessPerFrame={timings.loudnessPerFrame}
            heroGlowColor="#9FD8F5"
            heroGlowSide="right"
            heroGlowIntensity={0.26}
            seedOffset={1}
          />
        </svg>
      </ParallaxLayer>

      <ParallaxLayer cam={cam} depthFactor={1.24}>
        <DeskSlab frame={globalFrame} y={740}>
          <g transform="translate(1180 740)">
            <PropPaperStack frame={globalFrame} />
          </g>
          <g transform="translate(1360 712)">
            <PropMug frame={globalFrame} />
          </g>
        </DeskSlab>
      </ParallaxLayer>
    </div>
  );
};
