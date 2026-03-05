import type { EaseString } from "./Easing";
import type { TweenOptions } from "./TweenOptions";

export interface TimelineOptions {
  delay?: number;
  paused?: boolean;
  repeat?: number;
  repeatDelay?: number;
  repeatRefresh?: boolean;
  yoyo?: boolean;
  smoothChildTiming?: boolean;
  autoRemoveChildren?: boolean;
  id?: string;
  defaults?: Partial<TweenOptions>;
  onStart?: (...args: unknown[]) => void;
  onUpdate?: (...args: unknown[]) => void;
  onComplete?: (...args: unknown[]) => void;
  onRepeat?: (...args: unknown[]) => void;
  onReverseComplete?: (...args: unknown[]) => void;
  onStartParams?: unknown[];
  onUpdateParams?: unknown[];
  onCompleteParams?: unknown[];
}