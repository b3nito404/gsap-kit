import type { EaseString } from "./Easing";

export interface ScrollSceneConfig {
  trigger: string | Element;
  start?: string;
  end?: string;
  scrub?: boolean | number;
  pin?: boolean | string | Element;
  markers?: boolean;
  toggleActions?: string;
  once?: boolean;
  horizontal?: boolean;
  anticipatePin?: number;
  pinSpacing?: boolean | string;
  snap?: number | number[] | "labels";
  onEnter?: (self: unknown) => void;
  onLeave?: (self: unknown) => void;
  onEnterBack?: (self: unknown) => void;
  onLeaveBack?: (self: unknown) => void;
  onUpdate?: (self: unknown) => void;
}

export interface ScrollSnapConfig {
  snapTo: number | number[] | "labels" | ((value: number) => number);
  duration?: number | { min: number; max: number };
  delay?: number;
  directional?: boolean;
  ease?: EaseString;
  onComplete?: () => void;
  onStart?: () => void;
  onInterrupt?: () => void;
}

export interface ScrollTriggerOptions {
  trigger?: string | Element;
  start?: string | number | (() => string | number);
  end?: string | number | (() => string | number);
  scrub?: boolean | number;
  pin?: boolean | string | Element;
  markers?: boolean | { startColor?: string; endColor?: string; fontSize?: string };
  toggleActions?: string;
  toggleClass?: string | { targets: string; className: string };
  scroller?: string | Element;
  id?: string;
  containerAnimation?: gsap.core.Tween | gsap.core.Timeline;
  snap?: number | number[] | "labels" | ScrollSnapConfig;
  anticipatePin?: number;
  once?: boolean;
  endTrigger?: string | Element;
  horizontal?: boolean;
  invalidateOnRefresh?: boolean;
  refreshPriority?: number;
  pinReparent?: boolean;
  pinSpacing?: boolean | string;
  pinType?: "transform" | "fixed";
  pinnedContainer?: string | Element;
  preventOverlaps?: boolean | string;
  fastScrollEnd?: boolean | number;
  onEnter?: (self: unknown) => void;
  onLeave?: (self: unknown) => void;
  onEnterBack?: (self: unknown) => void;
  onLeaveBack?: (self: unknown) => void;
  onUpdate?: (self: unknown) => void;
  onToggle?: (self: unknown) => void;
  onRefresh?: (self: unknown) => void;
  onRefreshInit?: (self: unknown) => void;
  onScrubComplete?: (self: unknown) => void;
}