export { gk } from "./engine/GsapKit";
export { GsapKit, GsapKitTimeline } from "./engine/GsapKit";
export type { AnimateTarget, AnimateOptions } from "./engine/GsapKit";

export { StringParser, stringParser } from "./parser/StringParser";
export type { ParsedAnimation, ExtraOptions } from "./parser/StringParser";

export { PluginManager, pluginManager } from "./engine/PluginManager";
export type { PluginName } from "./engine/PluginManager";

export type { EaseString } from "./types/Easing";
export { isKnownEasing, KNOWN_EASINGS } from "./types/Easing";

export type {
  TweenOptions,
  StaggerConfig,
  DrawSVGValue,
  MorphSVGConfig,
  MotionPathConfig,
  SplitTextConfig,
  ScrambleTextConfig,
  Physics2DConfig,
} from "./types/TweenOptions";

export type { TimelineOptions } from "./types/TimelineOptions";

export type { PresetOptions } from "./types/PresetOptions";

export type {
  GsapKitConfig,
  ScrollDefaults,
  ResponsiveBreakpoints,
} from "./types/GsapKitOptions";

export type {
  ScrollTriggerOptions,
  ScrollSnapConfig,
} from "./types/ScrollOptions";

export type { DSLString, AnimationTarget } from "./types/DSLString";
export { dsl } from "./types/DSLString";

export type { PluginDefinition, PluginLoadResult } from "./types/PluginTypes";

export const VERSION = "0.1.0";