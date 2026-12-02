import React from 'react';
import { useCurrentFrame } from 'remotion';
import { evalCamera, ParallaxLayer } from '../camera/CameraRig';
import { UniversalCharacter } from '../rig/UniversalCharacter';
import { Expression } from '../types';
import {
  DeskShadow,
  DeskSlab,
  MAYA,
  MayaCardigan,
  MayaHeadphones,
  NightRoom,
  PropNotebookPen,
  PropPaperStack,
  PropTimer,
} from '../ui/maya';
import { getBeatTiming } from '../utils/timings';
import timingsJson from '../timings.json';

const timings = timingsJson as { loudnessPerFrame: number[] };

export const Beat03_Start: React.FC<{ globalFrame: number }> = ({ globalFrame }) => {
  const frame = useCurrentFrame();
  const { durationFrames, speechStartLocalFrame, speechEndLocalFrame } = getBeatTiming('first_minute', 420);
  const isSpeaking = frame >= speechStartLocalFrame - 2 && frame <= speechEndLocalFrame;

  const cam = evalCamera(frame, durationFrames, {
    startScale: 1.05,
    endScale: 1.14,
    startX: 18,
    endX: -20,
    startY: 4,
    endY: -4,
    mode: 'creepPunch',
    punchFrame: Math.round(durationFrames * 0.72),
  });

  const expression: Expression =
    frame < 52 ? 'panic' : frame < 112 ? 'thinking' : frame < 252 ? 'neutral' : frame < 318 ? 'concerned' : frame < 362 ? 'surprised' : 'happy';

  const write = 0.06 + Math.min(0.9, Math.max(0, (frame - 108) / 270) * 0.9);
  const timerProgress = 0.18 + Math.min(0.8, Math.max(0, frame / durationFrames) * 0.8);
  const ring = Math.max(0, Math.min(1, (frame - 320) / 26));
  const jitter = Math.sin(frame * 0.6) * 1.4;

  return (
    <div style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, overflow: 'hidden' }}>
      <NightRoom frame={globalFrame} deskY={820} />

      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {/* lamp warmth on her side */}
          <ellipse cx={900} cy={720} rx={300} ry={290} fill="#FFD9A0" opacity={0.06} />

          <UniversalCharacter
            profile={MAYA}
            x={880}
            y={1240}
            height={1120}
            view="threeQuarter"
            facing="right"
            expression={expression}
            pose="holding"
            customTorso={<MayaCardigan />}
            customHeadgear={<MayaHeadphones />}
            customHandProp={<PropNotebookPen frame={globalFrame + jitter} write={write} />}
            frame={globalFrame}
            isSpeaking={isSpeaking}
            loudnessPerFrame={timings.loudnessPerFrame}
            heroGlowColor="#F2C14E"
            heroGlowSide="right"
            heroGlowIntensity={0.26}
            seedOffset={3}
          />
        </svg>
      </ParallaxLayer>

      <ParallaxLayer cam={cam} depthFactor={1.24}>
        <DeskSlab frame={globalFrame} y={820}>
          <DeskShadow x={1430} y={818} rx={46} ry={9} />
          <g transform="translate(1430 762)">
            <PropTimer progress={timerProgress} size={0.9} withHand={false} />
          </g>
          {ring > 0 && ring < 1 && (
            <g transform="translate(1300 800)" opacity={(1 - ring) * 0.7}>
              <circle cx={0} cy={0} r={30 + ring * 130} fill="none" stroke="#F2C14E" strokeWidth={5} />
              <circle cx={0} cy={0} r={16 + ring * 90} fill="none" stroke="#F2C14E" strokeWidth={3} opacity={0.6} />
            </g>
          )}
          <DeskShadow x={1600} y={826} rx={72} ry={11} />
          <g transform="translate(1600 820)">
            <PropPaperStack frame={globalFrame} />
          </g>
        </DeskSlab>
      </ParallaxLayer>
    </div>
  );
};
