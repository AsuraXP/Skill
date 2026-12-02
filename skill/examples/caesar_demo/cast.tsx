import React from 'react';
import { CharacterProfile } from '../../src/types';

const INK = '#111111';

export const LaurelWreath: React.FC = () => (
  <g>
    <path
      d="M -64 -26 Q -32 -76 0 -64 Q 32 -76 64 -26"
      fill="none"
      stroke="#D4A638"
      strokeWidth={7}
      strokeLinecap="round"
    />
    {[-52, -32, -12, 12, 32, 52].map((lx, i) => (
      <ellipse
        key={i}
        cx={lx}
        cy={-42 - (2 - Math.abs(i - 2.5)) * 8}
        rx={9}
        ry={4.5}
        transform={`rotate(${lx < 0 ? -28 : 28}, ${lx}, ${-42 - (2 - Math.abs(i - 2.5)) * 8})`}
        fill="#E8C252"
        stroke={INK}
        strokeWidth={2.2}
      />
    ))}
  </g>
);

export const RomanTorch: React.FC<{ frame: number }> = ({ frame }) => {
  const flk = Math.sin(frame * 0.65) * 4;
  return (
    <g>
      <rect x={-5} y={-28} width={10} height={62} rx={3} fill="#5C3A1E" stroke={INK} strokeWidth={3} />
      <rect x={-9} y={-36} width={18} height={12} rx={3} fill="#362415" stroke={INK} strokeWidth={2.8} />
      <path d={`M -12 -36 Q ${flk} -78 0 -86 Q ${14 + flk} -56 12 -36 Z`} fill="#F48E24" stroke={INK} strokeWidth={2.8} />
      <path d={`M -6 -36 Q ${flk * 0.5} -60 0 -66 Q 7 -48 6 -36 Z`} fill="#FFE074" />
    </g>
  );
};

export const RomanSpear: React.FC<{ silhouette?: boolean }> = ({ silhouette = false }) => (
  <g>
    <rect x={-3.5} y={-110} width={7} height={240} fill={silhouette ? '#171B24' : '#5E4226'} stroke={INK} strokeWidth={silhouette ? 0 : 2.5} />
    <polygon points="-9,-106 0,-136 9,-106" fill={silhouette ? '#171B24' : '#CBD5E1'} stroke={INK} strokeWidth={silhouette ? 0 : 2.5} />
  </g>
);

export const RomanSword: React.FC<{ silhouette?: boolean }> = ({ silhouette = false }) => (
  <g transform="rotate(-24)">
    <rect x={-4} y={-10} width={8} height={24} rx={2} fill={silhouette ? '#171216' : '#5C3A1E'} stroke={INK} strokeWidth={silhouette ? 0 : 2.5} />
    <rect x={-14} y={-14} width={28} height={7} rx={2} fill={silhouette ? '#171216' : '#D4A638'} stroke={INK} strokeWidth={silhouette ? 0 : 2.2} />
    <polygon points="-6,-14 6,-14 4,-74 0,-88 -4,-74" fill={silhouette ? '#171216' : '#CBD5E1'} stroke={INK} strokeWidth={silhouette ? 0 : 2.5} />
  </g>
);

export const SenateScroll: React.FC = () => (
  <g transform="rotate(14)">
    <rect x={-26} y={-12} width={52} height={24} rx={4} fill="#F4ECDA" stroke={INK} strokeWidth={3} />
    <line x1={-16} y1={-3} x2={16} y2={-3} stroke="#8F2D27" strokeWidth={2.5} />
    <line x1={-16} y1={5} x2={12} y2={5} stroke={INK} strokeWidth={2.2} />
  </g>
);

export const CAST: Record<string, CharacterProfile> = {
  caesar: {
    id: 'caesar',
    name: 'Julius Caesar',
    role: 'Roman General',
    voice: 'ryan',
    skinTone: '#ECC29B',
    hairStyle: 'shortCrop',
    hairColor: '#4B3A2C',
    hat: 'none',
    glasses: 'none',
    outfit: 'robe',
    outfitPrimary: '#8F2D27',
    outfitSecondary: '#EFE4CE',
    outfitAccent: '#E8A838',
  },
  centurion: {
    id: 'centurion',
    name: 'Centurion',
    role: 'Legio XIII Officer',
    voice: 'lessac',
    skinTone: '#EBC09A',
    hairStyle: 'shortCrop',
    hairColor: '#3B2B20',
    hat: 'helmet',
    glasses: 'none',
    outfit: 'robe',
    outfitPrimary: '#6F5F49',
    outfitSecondary: '#C4B497',
    outfitAccent: '#B5382B',
  },
  senator: {
    id: 'senator',
    name: 'Roman Senator',
    role: 'Senate Faction',
    voice: 'lessac',
    skinTone: '#EAD1B5',
    hairStyle: 'curly',
    hairColor: '#C5C3BE',
    hat: 'none',
    glasses: 'none',
    outfit: 'robe',
    outfitPrimary: '#EAE2D2',
    outfitSecondary: '#DFD6C4',
    outfitAccent: '#7C2B4D',
  },
  soldier: {
    id: 'soldier',
    name: 'Legionary',
    role: 'Legio XIII Rank',
    skinTone: '#D4AC88',
    hairStyle: 'shortCrop',
    hairColor: '#2A221C',
    hat: 'helmet',
    glasses: 'none',
    outfit: 'robe',
    outfitPrimary: '#5D4C3A',
    outfitSecondary: '#B5A58B',
    outfitAccent: '#8F2D27',
  },
};
