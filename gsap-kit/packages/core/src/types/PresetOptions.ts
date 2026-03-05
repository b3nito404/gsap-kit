import type { EaseString } from "./Easing";

export interface PresetOptions {
  duration?: number;
  delay?: number;
  ease?: EaseString;
  stagger?: number;
  repeat?: number;
  yoyo?: boolean;
  onComplete?: () => void;
  onStart?: () => void;
  start?: string;
  end?: string;
  scrub?: boolean | number;
  pin?: boolean;
  markers?: boolean;
  once?: boolean;
  toggleActions?: string;
  distance?: number;
  direction?: string;
  speed?: number;
  by?: "chars" | "words" | "lines";
  [key: string]: unknown;
}