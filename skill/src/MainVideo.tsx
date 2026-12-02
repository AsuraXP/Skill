import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { EMBEDDED_FONT_CSS } from './fonts';
import { Beat01_Deal } from './scenes/Beat01_Deal';
import { Beat02_Timer } from './scenes/Beat02_Timer';
import { Beat03_Start } from './scenes/Beat03_Start';
import { Beat04_Flow } from './scenes/Beat04_Flow';
import { Beat05_Quit } from './scenes/Beat05_Quit';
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
  const b1 = byId('deal_night', 0, 300);
  const b2 = byId('two_minutes', 300, 375);
  const b3 = byId('first_minute', 675, 420);
  const b4 = byId('hard_part', 1095, 330);
  const b5 = byId('give_two', 1425, 375);

  return (
    <div style={{ width: 1920, height: 1080, backgroundColor: '#101821', position: 'relative', overflow: 'hidden' }}>
      <style>{EMBEDDED_FONT_CSS}</style>
      <Audio src={staticFile('audio_mix.wav')} />

      <Sequence from={b1.from} durationInFrames={b1.durationInFrames}>
        <Beat01_Deal globalFrame={globalFrame} />
      </Sequence>

      <Sequence from={b2.from} durationInFrames={b2.durationInFrames}>
        <Beat02_Timer globalFrame={globalFrame} />
      </Sequence>

      <Sequence from={b3.from} durationInFrames={b3.durationInFrames}>
        <Beat03_Start globalFrame={globalFrame} />
      </Sequence>

      <Sequence from={b4.from} durationInFrames={b4.durationInFrames}>
        <Beat04_Flow globalFrame={globalFrame} />
      </Sequence>

      <Sequence from={b5.from} durationInFrames={b5.durationInFrames}>
        <Beat05_Quit globalFrame={globalFrame} />
      </Sequence>
    </div>
  );
};
