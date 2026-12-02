import React from 'react';
import { UniversalCharacter } from './rig/UniversalCharacter';
import { Expression, Pose, ViewAngle } from './types';
import {
  M,
  MAYA,
  MayaCardigan,
  MayaHeadphones,
  PropMug,
  PropNotebookPen,
  PropPhone,
  PropTimer,
  PropTwoFingers,
} from './ui/maya';
import { EMBEDDED_FONT_CSS } from './fonts';

const VIEWS: { view: ViewAngle; label: string }[] = [
  { view: 'front', label: 'FRONT' },
  { view: 'threeQuarter', label: 'THREE-QUARTER' },
  { view: 'side', label: 'SIDE' },
  { view: 'back', label: 'BACK' },
];

const EXPRESSIONS: Expression[] = ['neutral', 'happy', 'surprised', 'thinking', 'concerned', 'deadpan'];
const POSES: Pose[] = ['idle', 'talking', 'pointing', 'shrugging'];

export const CharacterSheet: React.FC = () => (
  <div style={{ width: 1920, height: 1080, overflow: 'hidden', background: '#EFE7D8', position: 'relative' }}>
    <style>{EMBEDDED_FONT_CSS}</style>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <defs>
        <pattern id="sheet-grid" width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M48 0H0V48" fill="none" stroke="#DCD2BF" strokeWidth={1.5} />
        </pattern>
      </defs>
      <rect width={1920} height={1080} fill="url(#sheet-grid)" />

      <rect x={40} y={30} width={1840} height={92} rx={8} fill={M.night} stroke="#111111" strokeWidth={4} />
      <text x={72} y={70} fontFamily="'TechMono', monospace" fontWeight={700} fontSize={30} fill={M.cream}>
        MAYA — CHARACTER SHEET FOR &ldquo;TWO MINUTES, THEN YOU CAN QUIT&rdquo;
      </text>
      <text x={72} y={104} fontFamily="'TechMono', monospace" fontSize={20} fill="#8FA3B4" letterSpacing="0.16em">
        ILLUSTRATOR · NIGHT OWL · ONE CHARACTER, NO CHARTS
      </text>
      <text x={1840} y={104} textAnchor="end" fontFamily="'TechMono', monospace" fontSize={20} fill={M.coral} letterSpacing="0.12em">
        IDENTITY · WARDROBE · PROPS · EXPRESSION
      </text>

      {/* VIEWS */}
      <rect x={40} y={140} width={1180} height={470} rx={8} fill="#F7F0E4" stroke="#111111" strokeWidth={4} />
      <text x={72} y={182} fontFamily="'TechMono', monospace" fontWeight={700} fontSize={24} fill="#2A2F36">
        TURNAROUND — identity anchors
      </text>
      {VIEWS.map((v, i) => (
        <g key={v.view}>
          <UniversalCharacter
            profile={MAYA}
            x={196 + i * 268}
            y={548}
            height={330}
            view={v.view}
            facing="right"
            expression="neutral"
            pose={i === 2 ? 'walking' : 'idle'}
            customTorso={<MayaCardigan />}
            customHeadgear={<MayaHeadphones />}
            frame={20 + i * 6}
            seedOffset={20 + i}
          />
          <text x={196 + i * 268} y={580} textAnchor="middle" fontFamily="'TechMono', monospace" fontSize={20} fill="#5B564D">
            {v.label}
          </text>
        </g>
      ))}

      {/* SIGNATURE CUES */}
      <rect x={1240} y={140} width={640} height={470} rx={8} fill="#F7F0E4" stroke="#111111" strokeWidth={4} />
      <text x={1272} y={182} fontFamily="'TechMono', monospace" fontWeight={700} fontSize={24} fill="#2A2F36">
        SIGNATURE CUES
      </text>
      {[
        'Fern cardigan + cream tee',
        'Coral over-ear headphones',
        'Round glasses, low bun',
        'Enamel star pin, ribbed hem',
        'Warm skin, ink outline',
      ].map((line, i) => (
        <text key={line} x={1272} y={224 + i * 40} fontFamily="'EditorialSerif', serif" fontSize={24} fill="#2A2F36">
          {line}
        </text>
      ))}
      <text x={1272} y={452} fontFamily="'TechMono', monospace" fontWeight={700} fontSize={20} fill="#2A2F36">
        PALETTE
      </text>
      {[
        { c: M.fern, label: '#2F6F5E' },
        { c: M.cream, label: '#F4ECDE' },
        { c: M.coral, label: '#FF6A3D' },
        { c: M.gold, label: '#F2C14E' },
        { c: M.night, label: '#16212C' },
      ].map((sw, i) => (
        <g key={sw.label}>
          <rect x={1272 + i * 114} y={470} width={96} height={52} rx={5} fill={sw.c} stroke="#111111" strokeWidth={3} />
          <text x={1320 + i * 114} y={548} textAnchor="middle" fontFamily="'TechMono', monospace" fontSize={16} fill="#5B564D">
            {sw.label}
          </text>
        </g>
      ))}

      {/* EXPRESSIONS */}
      <rect x={40} y={640} width={1180} height={400} rx={8} fill="#F7F0E4" stroke="#111111" strokeWidth={4} />
      <text x={72} y={682} fontFamily="'TechMono', monospace" fontWeight={700} fontSize={24} fill="#2A2F36">
        EXPRESSION RANGE — matched to the narration
      </text>
      {EXPRESSIONS.map((expression, i) => {
        const x = 130 + i * 180;
        return (
          <g key={expression}>
            <UniversalCharacter
              profile={MAYA}
              x={x}
              y={950}
              height={220}
              view="threeQuarter"
              facing="right"
              expression={expression}
              pose="idle"
              customTorso={<MayaCardigan />}
              customHeadgear={<MayaHeadphones />}
              frame={40 + i * 7}
              seedOffset={40 + i}
            />
            <text x={x} y={990} textAnchor="middle" fontFamily="'TechMono', monospace" fontSize={17} fill="#5B564D">
              {expression.toUpperCase()}
            </text>
          </g>
        );
      })}

      {/* PROPS + POSES */}
      <rect x={1240} y={640} width={640} height={400} rx={8} fill="#F7F0E4" stroke="#111111" strokeWidth={4} />
      <text x={1272} y={682} fontFamily="'TechMono', monospace" fontWeight={700} fontSize={24} fill="#2A2F36">
        PROPS &amp; ACTING BEATS
      </text>
      <g transform="translate(1330 800) scale(0.9)">
        <PropTimer progress={0.35} size={1.2} />
      </g>
      <g transform="translate(1470 790) rotate(12) scale(0.9)">
        <PropPhone glow={0.8} />
      </g>
      <g transform="translate(1620 840) scale(0.62)">
        <PropNotebookPen frame={70} write={0.7} />
      </g>
      <g transform="translate(1770 828)">
        <PropMug frame={70} />
      </g>
      <g transform="translate(1268 962) scale(1.05)">
        <PropTwoFingers />
      </g>
      <text x={1240} y={1030} fontFamily="'TechMono', monospace" fontSize={17} fill="#5B564D">
        &ldquo;two minutes&rdquo;
      </text>
      {POSES.map((pose, i) => (
        <g key={pose}>
          <UniversalCharacter
            profile={MAYA}
            x={1490 + i * 95}
            y={1010}
            height={150}
            view="threeQuarter"
            facing="right"
            expression="neutral"
            pose={pose}
            customTorso={<MayaCardigan />}
            frame={60 + i * 5}
            seedOffset={60 + i}
          />
          <text x={1490 + i * 95} y={1032} textAnchor="middle" fontFamily="'TechMono', monospace" fontSize={14} fill="#5B564D">
            {pose.toUpperCase()}
          </text>
        </g>
      ))}
    </svg>
  </div>
);
