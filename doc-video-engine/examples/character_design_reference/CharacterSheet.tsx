import React from 'react';
import { StickCharacter, Expression, Pose } from './StickCharacter';

/** Static art-direction reference. Copy/adapt the craft—not Jensen/Chris identities—per project. */
export const CharacterSheet: React.FC = () => {
  const expressions: Expression[] = ['neutral', 'happy', 'surprised', 'thinking', 'concerned', 'deadpan'];
  const poses: Pose[] = ['idle', 'talking', 'pointing', 'shrugging'];
  return (
    <div style={{ width: 1920, height: 1080, overflow: 'hidden', background: '#EAE4D5', color: '#20242B', fontFamily: 'Arial, sans-serif' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <pattern id="paper-grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M48 0H0V48" fill="none" stroke="#DAD2C1" strokeWidth="1.5" />
          </pattern>
        </defs>
        <rect width="1920" height="1080" fill="url(#paper-grid)" />
        <rect x="40" y="32" width="1840" height="82" rx="8" fill="#2C3E50" stroke="#111" strokeWidth="4" />
        <text x="72" y="88" fontSize="38" fontWeight="700" fill="#F4F1EA">BESPOKE CHARACTER REFERENCE — STUDY THE CRAFT, REDESIGN FOR EACH STORY</text>
        <text x="1840" y="88" textAnchor="end" fontSize="24" fontWeight="700" fill="#8FD23F">IDENTITY · SILHOUETTE · WARDROBE · EXPRESSION · ACTING</text>

        <rect x="40" y="138" width="1110" height="500" rx="10" fill="#F4F1EA" stroke="#111" strokeWidth="4" />
        <text x="72" y="180" fontSize="28" fontWeight="700">JENSEN — DISTINCTIVE DETAILS &amp; CONSISTENT VIEWS</text>
        <StickCharacter character="jensen" x={180} y={590} height={330} view="front" frame={24} />
        <StickCharacter character="jensen" x={410} y={590} height={330} view="threeQuarter" expression="thinking" frame={29} />
        <StickCharacter character="jensen" x={640} y={590} height={330} view="side" facing="right" frame={35} />
        <StickCharacter character="jensen" x={870} y={590} height={330} view="back" frame={40} />
        <text x="180" y="620" textAnchor="middle" fontSize="20">FRONT</text>
        <text x="410" y="620" textAnchor="middle" fontSize="20">THREE-QUARTER</text>
        <text x="640" y="620" textAnchor="middle" fontSize="20">SIDE</text>
        <text x="870" y="620" textAnchor="middle" fontSize="20">BACK</text>
        <text x="1030" y="280" textAnchor="middle" fontSize="25" fontWeight="700">SIGNATURE CUES</text>
        <text x="1030" y="326" textAnchor="middle" fontSize="22">Silver-streak hair</text>
        <text x="1030" y="364" textAnchor="middle" fontSize="22">Rectangular glasses</text>
        <text x="1030" y="402" textAnchor="middle" fontSize="22">Layered leather jacket</text>
        <text x="1030" y="440" textAnchor="middle" fontSize="22">Controlled deadpan</text>
        <text x="1030" y="478" textAnchor="middle" fontSize="22">Warm face + green rim</text>

        <rect x="1170" y="138" width="710" height="500" rx="10" fill="#F4F1EA" stroke="#111" strokeWidth="4" />
        <text x="1202" y="180" fontSize="28" fontWeight="700">EXPRESSION RANGE</text>
        {expressions.map((expression, i) => (
          <g key={expression}>
            <StickCharacter character="jensen" x={1270 + (i % 3) * 205} y={385 + Math.floor(i / 3) * 205} height={190} view="threeQuarter" expression={expression} frame={50 + i * 7} />
            <text x={1270 + (i % 3) * 205} y={405 + Math.floor(i / 3) * 205} textAnchor="middle" fontSize="20">{expression.toUpperCase()}</text>
          </g>
        ))}

        <rect x="40" y="660" width="1840" height="380" rx="10" fill="#F4F1EA" stroke="#111" strokeWidth="4" />
        <text x="72" y="704" fontSize="28" fontWeight="700">CHRIS — CONTRASTING SILHOUETTE, WARDROBE, AND PERFORMANCE</text>
        {poses.map((pose, i) => (
          <g key={pose}>
            <StickCharacter character="chris" x={210 + i * 250} y={1005} height={245} view="threeQuarter" pose={pose} expression={pose === 'talking' ? 'concerned' : 'neutral'} frame={60 + i * 8} />
            <text x={210 + i * 250} y={1025} textAnchor="middle" fontSize="20">{pose.toUpperCase()}</text>
          </g>
        ))}
        <text x="1335" y="790" fontSize="24" fontWeight="700">WHAT TO REBUILD FOR YOUR PROJECT</text>
        <text x="1335" y="834" fontSize="22">• New face, hair, age, silhouette, and signature cues</text>
        <text x="1335" y="874" fontSize="22">• Story-specific layers, textures, materials, props</text>
        <text x="1335" y="914" fontSize="22">• Expression/pose beats matched to the spoken script</text>
        <text x="1335" y="954" fontSize="22">• Same identity across scenes; no generic avatar shortcuts</text>
        <text x="1335" y="994" fontSize="22">• Only include characters when the story calls for them</text>
      </svg>
    </div>
  );
};
