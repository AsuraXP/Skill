import React from 'react';
import { useCurrentFrame } from 'remotion';
import { evalCamera, ParallaxLayer } from '../camera/CameraRig';
import { UniversalCharacter } from '../rig/UniversalCharacter';
import { Pose } from '../types';
import {
  DeskShadow,
  DeskSlab,
  MAYA,
  MayaCardigan,
  MayaHeadphones,
  NightRoom,
  PropMug,
  PropTimer,
  PropTwoFingers,
} from '../ui/maya';
import { getBeatTiming } from '../utils/timings';
import timingsJson from '../timings.json';

const timings = timingsJson as { loudnessPerFrame: number[] };

export const Beat05_Quit: React.FC<{ globalFrame: number }> = ({ globalFrame }) => {
  const frame = useCurrentFrame();
  const { durationFrames, speechStartLocalFrame, speechEndLocalFrame } = getBeatTiming('give_two', 375);
  const isSpeaking = frame >= speechStartLocalFrame - 2 && frame <= speechEndLocalFrame;

  const cam = evalCamera(frame, durationFrames, {
    startScale: 1.0,
    endScale: 1.07,
    startX: 10,
    endX: -8,
    startY: 6,
    endY: -4,
    mode: 'creep',
  });

  const shrugAt = 258;
  const pose: Pose = frame >= shrugAt ? 'shrugging' : 'pointing';

  return (
    <div style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, overflow: 'hidden' }}>
      <NightRoom frame={globalFrame} deskY={820} />

      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* warm key light as she turns to us */}
          <ellipse cx={960} cy={560} rx={420} ry={360} fill="#FFD9A0" opacity={0.07} />

          <UniversalCharacter
            profile={MAYA}
            x={960}
            y={1220}
            height={1040}
            view="threeQuarter"
            facing="right"
            expression={pose === 'shrugging' ? 'happy' : frame < 60 ? 'thinking' : 'happy'}
            pose={pose}
            customTorso={<MayaCardigan />}
            customHeadgear={<MayaHeadphones />}
            customHandProp={pose === 'pointing' ? <PropTwoFingers /> : undefined}
            frame={globalFrame}
            isSpeaking={isSpeaking}
            loudnessPerFrame={timings.loudnessPerFrame}
            heroGlowColor="#FF6A3D"
            heroGlowSide="left"
            heroGlowIntensity={0.24}
            seedOffset={5}
          />
        </svg>
      </ParallaxLayer>

      <ParallaxLayer cam={cam} depthFactor={1.24}>
        <DeskSlab frame={globalFrame} y={820}>
          <DeskShadow x={700} y={818} rx={46} ry={9} />
          <g transform="translate(700 762)">
            <PropTimer progress={1} size={0.9} withHand={false} />
          </g>
          <DeskShadow x={520} rx={40} ry={9} />
          <g transform="translate(520 792)">
            <PropMug frame={globalFrame} />
          </g>
        </DeskSlab>
      </ParallaxLayer>
    </div>
  );
};
