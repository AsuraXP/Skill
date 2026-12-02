import React from 'react';
import { Composition } from 'remotion';
import { UniversalVideo } from './UniversalVideo';

export const CaesarReferenceRoot: React.FC = () => (
  <Composition
    id="CaesarShowcase"
    component={UniversalVideo}
    durationInFrames={528}
    fps={30}
    width={1920}
    height={1080}
  />
);
