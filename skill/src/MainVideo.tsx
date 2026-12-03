import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { EMBEDDED_FONT_CSS } from './fonts';
import { Beat01_Starter2D } from './scenes/Beat01_Starter2D';
import { Beat02_Starter3D } from './scenes/Beat02_Starter3D';
import audioPlan from './audio_plan.json';

const Seq: React.FC<{ children: (localFrame: number, globalFrame: number) => React.ReactNode }> = ({ children }) => {
  const lf = useCurrentFrame();
  const beatStart = 0; // Sequence resets useCurrentFrame() to localFrame; pass globalFrame cleanly below
  void beatStart;
  return <>{children(lf, lf)}</>;
};

const byId = (id: string, fallbackFrom: number, fallbackDur: number) => {
  const found = audioPlan.beats.find((b) => b.id === id);
  return {
    from: found?.fromFrame ?? fallbackFrom,
    durationInFrames: found?.durationFrames ?? fallbackDur,
  };
};

export const MainVideo: React.FC = () => {
  const globalFrame = useCurrentFrame();
  const b1 = byId('beat1_starter_2d', 0, 114);
  const b2 = byId('beat2_starter_3d', 114, 114);

  return (
    <div style={{ width: 1920, height: 1080, backgroundColor: '#162130', position: 'relative' }}>
      <style>{EMBEDDED_FONT_CSS}</style>
      <Audio src={staticFile('audio_mix.wav')} />

      <Sequence from={b1.from} durationInFrames={b1.durationInFrames}>
        <Seq>{(lf) => <Beat01_Starter2D localFrame={lf} globalFrame={globalFrame} />}</Seq>
      </Sequence>

      <Sequence from={b2.from} durationInFrames={b2.durationInFrames}>
        <Seq>{(lf) => <Beat02_Starter3D localFrame={lf} />}</Seq>
      </Sequence>
    </div>
  );
};
