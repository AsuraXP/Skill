export type HairStyle =
  | 'shortCrop'
  | 'slick'
  | 'spiky'
  | 'long'
  | 'bob'
  | 'curly'
  | 'bun'
  | 'bald';

export type BaseHatStyle = 'none' | 'cap' | 'hat' | 'helmet' | 'crown';

export type GlassesStyle = 'none' | 'rectangular' | 'round';

export type BaseOutfitStyle =
  | 'casual'
  | 'jacket'
  | 'formal'
  | 'coat'
  | 'robe'
  | 'uniform';

export type ViewAngle = 'front' | 'threeQuarter' | 'side' | 'back';

export type Expression =
  | 'neutral'
  | 'happy'
  | 'surprised'
  | 'thinking'
  | 'concerned'
  | 'deadpan'
  | 'panic';

export type Pose =
  | 'idle'
  | 'talking'
  | 'pointing'
  | 'holding'
  | 'walking'
  | 'sitting'
  | 'shrugging';

export type VisualMode =
  | 'character'
  | 'environment'
  | 'objectAction'
  | 'schematic'
  | 'map'
  | 'data'
  | 'editorial'
  | 'hybrid3d'
  | 'card';

export type AmbientBedKind =
  | 'none'
  | 'room_tone'
  | 'wind_open'
  | 'water_flow'
  | 'city_rain'
  | 'crowd_murmur'
  | 'electronic_hum'
  | 'fire_crackle';

export type UnderscoreKind =
  | 'none'
  | 'tension_pulse'
  | 'wonder_pad'
  | 'investigative_pluck'
  | 'driving_tech';

export type VoicePreset =
  | 'brian'
  | 'female'
  | 'af_heart'
  | 'ryan'
  | 'lessac'
  | 'joe'
  | 'amy'
  | 'alan'
  | 'jenny'
  | (string & {});

export type PiperVoiceName =
  | 'ryan'
  | 'lessac'
  | 'joe'
  | 'amy'
  | 'alan'
  | 'jenny';

export interface CharacterProfile {
  id: string;
  name: string;
  role: string;
  voice?: VoicePreset;
  skinTone: string;
  hairStyle: HairStyle;
  hairColor: string;
  hat?: BaseHatStyle;
  glasses?: GlassesStyle;
  outfit: BaseOutfitStyle;
  outfitPrimary: string;
  outfitSecondary: string;
  outfitAccent: string;
}

export interface AudioCue {
  offsetSec: number;
  kind:
    | 'whoosh'
    | 'click'
    | 'typewriter'
    | 'thud'
    | 'chime'
    | 'riser'
    | 'sub_drop'
    | 'ui_pop'
    | 'paper_flip'
    | 'water_splash'
    | 'metallic_ring'
    | 'telemetry_ping'
    | 'radar_sweep'
    | 'lock_chord'
    | 'custom_wav';
  wavPath?: string;
  gain?: number;
  pan?: number;
}

export interface AudioBeatPlan {
  id: string;
  fromFrame: number;
  durationFrames: number;
  words: string;
  voice?: VoicePreset;
  externalVoiceWav?: string;
  speechOffsetSec?: number;
  /** Optional provider-independent speech-rate scale (0.72–2.0); timing response varies slightly by provider. */
  lengthScale?: number;
  visualMode?: VisualMode | string;
  framing?: string;
  /** One-sentence story-specific picture/action for this beat; not a style quota. */
  visualBrief?: string;
  /** Stable character IDs/names visible in this beat; use [] when no character belongs. */
  characters?: string[];
  ambientBed?: AmbientBedKind;
  underscore?: UnderscoreKind;
  isCard?: boolean;
  is3D?: boolean;
  allowPause?: boolean;
  allowSilence?: boolean;
  allowLongBeat?: boolean;
  allowSettle?: boolean;
  allowDenseText?: boolean;
  allowFadeIn?: boolean;
  allowFadeOut?: boolean;
  typeDurationFrames?: number;
  sfxCues?: AudioCue[];
}

export interface AudioPlan {
  title: string;
  /** BCP-47 narration language, e.g. en, en-US, fr-FR. */
  language?: string;
  fps: number;
  width: number;
  height: number;
  sources?: string[];
  ambientBed?: AmbientBedKind;
  underscore?: UnderscoreKind;
  ambientWavPath?: string;
  beats: AudioBeatPlan[];
}
