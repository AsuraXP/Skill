import React from 'react';
import { UniversalCharacter } from './rig/UniversalCharacter';
import { EMBEDDED_FONT_CSS } from './fonts';
import { ViewAngle } from './types';
import { Beard, GUARD, GuardCap, IKE, INK, Jumpsuit, P, PrisonVest, PropCash, PropLunchbox, PropShovel, WALT } from './ui/prison';

const VIEWS: { view: ViewAngle; label: string }[] = [
  { view: 'front', label: 'FRONT' },
  { view: 'threeQuarter', label: 'THREE-QUARTER' },
  { view: 'side', label: 'SIDE' },
  { view: 'back', label: 'BACK' },
];

const EXPRESSIONS = ['neutral', 'thinking', 'surprised', 'concerned', 'deadpan', 'happy'] as const;
const POSES = ['idle', 'talking', 'pointing', 'holding', 'walking'] as const;

const Panel: React.FC<{ x: number; y: number; w: number; h: number; title: string }> = ({ x, y, w, h, title }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={14} fill="#F4ECDE" stroke={INK} strokeWidth={4} />
    <text x={x + 24} y={y + 42} fontFamily="'TechMono', monospace" fontWeight={700} fontSize={22} fill={INK} letterSpacing={2}>
      {title}
    </text>
  </g>
);

export const CharacterSheet: React.FC = () => (
  <div style={{ width: 1920, height: 1080, backgroundColor: '#EFE6D4', position: 'relative', overflow: 'hidden' }}>
    <style>{EMBEDDED_FONT_CSS}</style>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <defs>
        <pattern id="sheet-grid" width={40} height={40} patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#D8CBB4" strokeWidth={1.2} />
        </pattern>
      </defs>
      <rect width={1920} height={1080} fill="#EFE6D4" />
      <rect width={1920} height={1080} fill="url(#sheet-grid)" opacity={0.6} />

      <rect x={30} y={24} width={1860} height={92} rx={12} fill="#231F1B" />
      <text x={54} y={72} fontFamily="'TechMono', monospace" fontWeight={700} fontSize={34} fill="#F4ECDE" letterSpacing={2}>
        THE WORST ESCAPE IN PRISON HISTORY
      </text>
      <text x={56} y={100} fontFamily="'TechMono', monospace" fontSize={19} fill="#C9B99F" letterSpacing={3}>
        CAST · WARDROBE · PROPS · EXPRESSION — LANDSCAPE 16:9, 60s
      </text>
      <text x={1864} y={78} textAnchor="end" fontFamily="'TechMono', monospace" fontSize={19} fill="#E8C15A" letterSpacing={2}>
        WALT · IKE · GUARDS
      </text>

      <Panel x={30} y={140} w={1120} h={430} title="WALT — TURNAROUND (orange coverall, dirt, shovel)" />
      {VIEWS.map((v, i) => (
        <g key={v.view}>
          <UniversalCharacter
            profile={WALT}
            x={170 + i * 270}
            y={530}
            height={330}
            view={v.view}
            facing="right"
            expression="neutral"
            pose="idle"
            customTorso={<Jumpsuit muddy={0.5} />}
            frame={40}
            seedOffset={i + 1}
          />
          <text x={170 + i * 270} y={556} textAnchor="middle" fontFamily="'TechMono', monospace" fontSize={16} fill="#5B564D">
            {v.label}
          </text>
        </g>
      ))}

      <Panel x={1170} y={140} w={720} h={430} title="SIGNATURE CUES" />
      {[
        'Orange coverall, rolled sleeves',
        'Cream ID patch on the chest',
        'Dirt on knees, elbows and cuffs',
        'Short crop, three-day stubble',
        'Shovel: short D-handle, worn blade',
      ].map((line, i) => (
        <text key={line} x={1200} y={222 + i * 34} fontFamily="'TechMono', monospace" fontSize={21} fill="#3A342C">
          {line}
        </text>
      ))}
      <text x={1200} y={412} fontFamily="'TechMono', monospace" fontWeight={700} fontSize={18} fill="#5B564D" letterSpacing={2}>
        PALETTE
      </text>
      {[
        ['#E4622A', 'coverall'],
        ['#B14A1C', 'seams'],
        ['#5B4130', 'tunnel dirt'],
        ['#5E666A', 'steel'],
        ['#C9D6C4', 'cash'],
        ['#E8C15A', 'bands'],
      ].map(([c, label], i) => (
        <g key={c}>
          <rect x={1200 + i * 112} y={432} width={96} height={62} rx={8} fill={c} stroke={INK} strokeWidth={3} />
          <text x={1200 + i * 112} y={512} fontFamily="'TechMono', monospace" fontSize={13} fill="#5B564D">
            {c}
          </text>
          <text x={1200 + i * 112} y={530} fontFamily="'TechMono', monospace" fontSize={13} fill="#8B8478">
            {label}
          </text>
        </g>
      ))}

      <Panel x={30} y={594} w={1120} h={470} title="EXPRESSION RANGE — matched to the narration" />
      {EXPRESSIONS.map((expr, i) => (
        <g key={expr}>
          <UniversalCharacter
            profile={WALT}
            x={150 + i * 182}
            y={990}
            height={300}
            view="threeQuarter"
            facing="right"
            expression={expr}
            pose="idle"
            customTorso={<Jumpsuit muddy={0.5} />}
            frame={40 + i * 7}
            seedOffset={i + 1}
          />
          <text x={150 + i * 182} y={1024} textAnchor="middle" fontFamily="'TechMono', monospace" fontSize={15} fill="#5B564D">
            {expr.toUpperCase()}
          </text>
        </g>
      ))}

      <Panel x={1170} y={594} w={720} h={470} title="SUPPORTING CAST · PROPS" />
      <UniversalCharacter
        profile={IKE}
        x={1250}
        y={880}
        height={250}
        view="threeQuarter"
        facing="right"
        expression="deadpan"
        pose="sitting"
        customTorso={<PrisonVest />}
        customHeadgear={<Beard />}
        frame={50}
        seedOffset={5}
      />
      <text x={1250} y={906} textAnchor="middle" fontFamily="'TechMono', monospace" fontSize={15} fill="#5B564D">
        IKE — CELLMATE
      </text>
      <UniversalCharacter
        profile={GUARD}
        x={1420}
        y={880}
        height={250}
        view="threeQuarter"
        facing="right"
        expression="deadpan"
        pose="idle"
        customHeadgear={<GuardCap />}
        frame={50}
        seedOffset={6}
      />
      <text x={1420} y={906} textAnchor="middle" fontFamily="'TechMono', monospace" fontSize={15} fill="#5B564D">
        GUARD
      </text>

      <g transform="translate(1600 700)">
        <g transform="scale(0.62) translate(-0 -40)">
          <PropShovel frame={40} />
        </g>
        <text x={0} y={62} textAnchor="middle" fontFamily="'TechMono', monospace" fontSize={14} fill="#5B564D">
          SHOVEL
        </text>
      </g>
      <g transform="translate(1700 790) scale(0.8)">
        <PropCash count={2} />
      </g>
      <g transform="translate(1250 1000) scale(0.72)">
        <PropLunchbox />
      </g>
      <text x={1300} y={1042} fontFamily="'TechMono', monospace" fontSize={14} fill="#5B564D">
        LUNCH BOX — THE WAY OUT
      </text>
      <g transform="translate(1720 980) scale(0.64)">
        <PropCash count={1} />
      </g>
      <text x={1770} y={1030} textAnchor="middle" fontFamily="'TechMono', monospace" fontSize={14} fill="#5B564D">
        CASH
      </text>
    </svg>
  </div>
);
