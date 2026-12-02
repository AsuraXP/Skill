import React from 'react';
import { Audio, Sequence, staticFile } from 'remotion';
import { EMBEDDED_FONT_CSS } from './fonts';
import { Beat01_Hook } from './scenes/Beat01_Hook';
import { Beat02_Rule } from './scenes/Beat02_Rule';
import { Beat03_Sprint } from './scenes/Beat03_Sprint';
import { Beat04_Cost } from './scenes/Beat04_Cost';
import { Beat05_Start } from './scenes/Beat05_Start';
import audioPlan from './audio_plan.json';

const byId = (id: string, fallbackFrom: number, fallbackDur: number) => {
  const found = audioPlan.beats.find((b) => b.id === id);
  return {
    from: found?.fromFrame ?? fallbackFrom,
    durationInFrames: found?.durationFrames ?? fallbackDur,
  };
};

export const MainVideo: React.FC = () => {
  const b1 = byId('hook_avoid', 0, 225);
  const b2 = byId('rule_under_two', 225, 375);
  const b3 = byId('rule_big_task', 600, 405);
  const b4 = byId('why_it_works', 1005, 405);
  const b5 = byId('cta_start', 1410, 390);

  return (
    <div style={{ width: 1920, height: 1080, backgroundColor: '#141518', position: 'relative', overflow: 'hidden' }}>
      <style>{EMBEDDED_FONT_CSS}</style>
      <Audio src={staticFile('audio_mix.wav')} />

      <Sequence from={b1.from} durationInFrames={b1.durationInFrames}>
        <Beat01_Hook />
      </Sequence>

      <Sequence from={b2.from} durationInFrames={b2.durationInFrames}>
        <Beat02_Rule />
      </Sequence>

      <Sequence from={b3.from} durationInFrames={b3.durationInFrames}>
        <Beat03_Sprint />
      </Sequence>

      <Sequence from={b4.from} durationInFrames={b4.durationInFrames}>
        <Beat04_Cost />
      </Sequence>

      <Sequence from={b5.from} durationInFrames={b5.durationInFrames}>
        <Beat05_Start />
      </Sequence>
    </div>
  );
};
