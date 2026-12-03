import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { EMBEDDED_FONT_CSS } from './fonts';
import { Beat01_Hole } from './scenes/Beat01_Hole';
import { Beat02_Vault } from './scenes/Beat02_Vault';
import { Beat03_Return } from './scenes/Beat03_Return';
import { Beat04_Search } from './scenes/Beat04_Search';
import { Beat05_Lunchbox } from './scenes/Beat05_Lunchbox';
import audioPlan from './audio_plan.json';

const byId = (id: string, fallbackFrom: number, fallbackDur: number) => {
  const found = audioPlan.beats.find((b) => b.id === id);
  return {
    from: found?.fromFrame ?? fallbackFrom,
    durationInFrames: found?.durationFrames ?? fallbackDur,
  };
};

export const MainVideo: React.FC = () => {
  const globalFrame = useCurrentFrame();
  const b1 = byId('the_hole', 0, 300);
  const b2 = byId('the_vault', 300, 360);
  const b3 = byId('break_back_in', 660, 375);
  const b4 = byId('the_search', 1035, 360);
  const b5 = byId('the_lunchbox', 1395, 405);

  return (
    <div style={{ width: 1920, height: 1080, backgroundColor: '#231F1B', position: 'relative', overflow: 'hidden' }}>
      <style>{EMBEDDED_FONT_CSS}</style>
      <Audio src={staticFile('audio_mix.wav')} />

      <Sequence from={b1.from} durationInFrames={b1.durationInFrames}>
        <Beat01_Hole globalFrame={globalFrame} />
      </Sequence>

      <Sequence from={b2.from} durationInFrames={b2.durationInFrames}>
        <Beat02_Vault globalFrame={globalFrame} />
      </Sequence>

      <Sequence from={b3.from} durationInFrames={b3.durationInFrames}>
        <Beat03_Return globalFrame={globalFrame} />
      </Sequence>

      <Sequence from={b4.from} durationInFrames={b4.durationInFrames}>
        <Beat04_Search globalFrame={globalFrame} />
      </Sequence>

      <Sequence from={b5.from} durationInFrames={b5.durationInFrames}>
        <Beat05_Lunchbox globalFrame={globalFrame} />
      </Sequence>
    </div>
  );
};
