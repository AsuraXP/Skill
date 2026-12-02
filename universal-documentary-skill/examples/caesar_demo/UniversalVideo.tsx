import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { EMBEDDED_FONT_CSS } from '../../src/fonts';
import { BlackTextCard } from '../../src/ui/Overlays';
import { Beat01_Riverbank } from './Beat01_Riverbank';
import { Beat03_ItalyMap } from './Beat03_ItalyMap';
import { Beat04_SenateSplit } from './Beat04_SenateSplit';
import { Beat05a_ShallowCrossing, Beat05b_CloseUp } from './Beat05_ShallowCrossing';
import { Beat06_DawnMarch } from './Beat06_DawnMarch';
import timingsJson from './timings.json';

const timings = timingsJson as { loudnessPerFrame: number[] };

const SeqWrapper: React.FC<{ children: (localFrame: number) => React.ReactNode }> = ({ children }) => {
  const localFrame = useCurrentFrame();
  return <>{children(localFrame)}</>;
};

export const UniversalVideo: React.FC = () => {
  const globalFrame = useCurrentFrame();
  const l = timings.loudnessPerFrame;

  return (
    <div style={{ width: 1920, height: 1080, backgroundColor: '#000000', position: 'relative' }}>
      <style>{EMBEDDED_FONT_CSS}</style>
      <Audio src={staticFile('caesar_audio_mix.wav')} />

      <Sequence from={0} durationInFrames={90}>
        <SeqWrapper>{(lf) => <Beat01_Riverbank localFrame={lf} globalFrame={globalFrame} loudnessPerFrame={l} />}</SeqWrapper>
      </Sequence>

      <Sequence from={90} durationInFrames={78}>
        <SeqWrapper>{(lf) => <BlackTextCard text="Cross it armed, and you were a traitor." localFrame={lf} typeDurationFrames={34} />}</SeqWrapper>
      </Sequence>

      <Sequence from={168} durationInFrames={84}>
        <SeqWrapper>{(lf) => <Beat03_ItalyMap localFrame={lf} />}</SeqWrapper>
      </Sequence>

      <Sequence from={252} durationInFrames={102}>
        <SeqWrapper>{(lf) => <Beat04_SenateSplit localFrame={lf} globalFrame={globalFrame} />}</SeqWrapper>
      </Sequence>

      <Sequence from={354} durationInFrames={54}>
        <SeqWrapper>{(lf) => <Beat05a_ShallowCrossing localFrame={lf} globalFrame={globalFrame} loudnessPerFrame={l} />}</SeqWrapper>
      </Sequence>

      <Sequence from={408} durationInFrames={54}>
        <SeqWrapper>{(lf) => <Beat05b_CloseUp localFrame={lf} globalFrame={globalFrame} loudnessPerFrame={l} />}</SeqWrapper>
      </Sequence>

      <Sequence from={462} durationInFrames={66}>
        <SeqWrapper>{(lf) => <Beat06_DawnMarch localFrame={lf} globalFrame={globalFrame} />}</SeqWrapper>
      </Sequence>
    </div>
  );
};
