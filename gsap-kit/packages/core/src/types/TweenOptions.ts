import type { EaseString } from "./Easing";
import type { ScrollTriggerOptions } from "./ScrollOptions";


export interface StaggerConfig {
 
  amount?: number;
  each?: number;
  from?: "start" | "center" | "end" | "random" | number | [number, number];
  axis?: "x" | "y";
  ease?: EaseString;
  grid?: [number, number] | "auto";
}


export type DrawSVGValue = string | boolean;


export interface MorphSVGConfig {
  shape: string | Element;
  duration?: number;
  ease?: EaseString;
  shapeIndex?: number | "auto";
  map?: "complexity" | "position" | "size";
}


export interface MotionPathConfig {
  path: string | Element | Array<{ x: number; y: number }>;
  align?: string | Element;
  autoRotate?: boolean | number;
  alignOrigin?: [number, number];
  start?: number;
  end?: number;
  offsetX?: number;
  offsetY?: number;
}


export interface SplitTextConfig {
  type?: "chars" | "words" | "lines" | "chars,words" | "chars,words,lines";
  linesClass?: string;
  wordsClass?: string;
  charsClass?: string;
}

export interface ScrambleTextConfig {
  text: string;
  chars?: string;
  speed?: number;
  delimiter?: string;
  revealDelay?: number;
  tweenLength?: boolean;
  rightToLeft?: boolean;
  newClass?: string;
  oldClass?: string;
}


export interface Physics2DConfig {
  velocity?: number;
  angle?: number;
  gravity?: number;
  friction?: number;
  accelerationAngle?: number;
  acceleration?: number;
}


export interface TweenOptions {
  
  duration?: number;
  delay?: number;
  repeat?: number;            
  repeatDelay?: number;
  repeatRefresh?: boolean;     // on doit relire les valeurs de départ à chaque répétition
  yoyo?: boolean;             
  yoyoEase?: boolean | EaseString;

  ease?: EaseString;

  paused?: boolean;
  overwrite?: boolean | "auto";
  immediateRender?: boolean;
  lazy?: boolean;
  id?: string;                

  x?: number | string;
  y?: number | string;
  xPercent?: number;
  yPercent?: number;
  rotation?: number | string;
  scale?: number;
  scaleX?: number;
  scaleY?: number;
  skewX?: number;
  skewY?: number;


  z?: number | string;
  rotationX?: number | string;
  rotationY?: number | string;
  rotationZ?: number | string;
  perspective?: number;
  transformOrigin?: string;
  transformPerspective?: number;
  force3D?: boolean | "auto";

  opacity?: number;
  autoAlpha?: number;          // opacity + visibility 
  width?: number | string;
  height?: number | string;
  maxWidth?: number | string;
  maxHeight?: number | string;
  minWidth?: number | string;
  minHeight?: number | string;
  top?: number | string;
  left?: number | string;
  right?: number | string;
  bottom?: number | string;
  margin?: number | string;
  marginTop?: number | string;
  marginRight?: number | string;
  marginBottom?: number | string;
  marginLeft?: number | string;
  padding?: number | string;
  paddingTop?: number | string;
  paddingRight?: number | string;
  paddingBottom?: number | string;
  paddingLeft?: number | string;
  borderRadius?: number | string;
  backgroundColor?: string;
  color?: string;
  borderColor?: string;
  outlineColor?: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number | string;
  fontSize?: number | string;
  lineHeight?: number | string;
  letterSpacing?: number | string;
  wordSpacing?: number | string;
  clipPath?: string;
  stagger?: number | StaggerConfig;

  onStart?: (...args: unknown[]) => void;
  onUpdate?: (...args: unknown[]) => void;
  onComplete?: (...args: unknown[]) => void;
  onRepeat?: (...args: unknown[]) => void;
  onReverseComplete?: (...args: unknown[]) => void;
  onStartParams?: unknown[];
  onUpdateParams?: unknown[];
  onCompleteParams?: unknown[];
  onRepeatParams?: unknown[];
  onReverseCompleteParams?: unknown[];

  scrollTrigger?: ScrollTriggerOptions | boolean;
  drawSVG?: DrawSVGValue;
  morphSVG?: string | Element | MorphSVGConfig;
  motionPath?: string | Element | MotionPathConfig;
  splitText?: string | SplitTextConfig;
  scrambleText?: string | ScrambleTextConfig;
  text?: string | { value: string; delimiter?: string };
  physics2D?: Physics2DConfig;
  flip?: unknown;

  _from?: Record<string, unknown>;

  [key: string]: unknown;
}