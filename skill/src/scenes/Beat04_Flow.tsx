import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { evalCamera, ParallaxLayer } from '../camera/CameraRig';
import { UniversalCharacter } from '../rig/UniversalCharacter';
import {
  DeskShadow,
  DeskSlab,
  MAYA,
  MayaCardigan,
  MayaHeadphones,
  NightRoom,
  PropMug,
  PropNotebookPen,
  PropPhone,
  PropTimer,
} from '../ui/maya';
import { getBeatTiming } from '../utils/timings';
import timingsJson from '../timings.json';

const timings = timingsJson as { loudnessPerFrame: number[] };

export const Beat04_Flow: React.FC<{ globalFrame: number }> = ({ globalFrame }) => {
  const frame = useCurrentFrame();
  const { durationFrames, speechStartLocalFrame, speechEndLocalFrame } = getBeatTiming('hard_part', 330);
  const isSpeaking = frame >= speechStartLocalFrame - 2 && frame <= speechEndLocalFrame;

  const cam = evalCamera(frame, durationFrames, {
    startScale: 1.13,
    endScale: 1.02,
    startX: -14,
    endX: 14,
    startY: -6,
    endY: 6,
    mode: 'settle',
  });

  const slideT = Math.max(0, Math.min(1, (frame - 14) / 46));
  const phoneX = interpolate(slideT, [0, 1], [1080, 1660]);
  const phoneY = 786 - Math.sin(slideT * Math.PI) * 30;
  const write = 0.3 + Math.min(0.6, Math.max(0, frame / durationFrames) * 0.6);
  const jitter = Math.sin(frame * 1.1) * 2;

  return (
    <div style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, overflow: 'hidden' }}>
      <NightRoom frame={globalFrame} deskY={820} />

      <ParallaxLayer cam={cam} depthFactor={1.0}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <UniversalCharacter
            profile={MAYA}
            x={860}
            y={1180}
            height={1000}
            view="threeQuarter"
            facing="right"
            expression="happy"
            pose="holding"
            customTorso={<MayaCardigan />}
            customHeadgear={<MayaHeadphones />}
            customHandProp={<PropNotebookPen frame={globalFrame + jitter} write={write} />}
            frame={globalFrame}
            isSpeaking={isSpeaking}
            loudnessPerFrame={timings.loudnessPerFrame}
            heroGlowColor="#79D8A4"
            heroGlowSide="right"
            heroGlowIntensity={0.28}
            seedOffset={4}
          />
        </svg>
      </ParallaxLayer>

      <ParallaxLayer cam={cam} depthFactor={1.24}>
        <DeskSlab frame={globalFrame} y={820}>
          {/* the phone she shoved away, still sliding */}
          <DeskShadow x={phoneX} y={phoneY + 52} rx={70} ry={11} />
          <g transform={`translate(${phoneX} ${phoneY}) rotate(${18 + slideT * 34})`}>
            <PropPhone glow={0.25} withHand={false} />
          </g>
          {slideT > 0 && slideT < 0.9 && (
            <g opacity={(1 - slideT) * 0.55} stroke="#9FD8F5" strokeWidth={4} strokeLinecap="round">
              <line x1={phoneX - 90} y1={phoneY - 16} x2={phoneX - 150} y2={phoneY - 24} />
              <line x1={phoneX - 84} y1={phoneY + 6} x2={phoneX - 168} y2={phoneY + 4} />
            </g>
          )}
          <DeskShadow x={1300} y={818} rx={46} ry={9} />
          <g transform="translate(1300 762)">
            <PropTimer progress={0.94} size={0.9} withHand={false} />
          </g>
          <DeskShadow x={1180} rx={40} ry={9} />
          <g transform="translate(1180 792)">
            <PropMug frame={globalFrame} />
          </g>
        </DeskSlab>
      </ParallaxLayer>
    </div>
  );
};
