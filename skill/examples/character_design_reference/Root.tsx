import React from 'react';
import { Composition } from 'remotion';
import { CharacterSheet } from './CharacterSheet';

export const CharacterReferenceRoot: React.FC = () => (
  <Composition
    id="CharacterReferenceSheet"
    component={CharacterSheet}
    durationInFrames={1}
    fps={30}
    width={1920}
    height={1080}
  />
);
