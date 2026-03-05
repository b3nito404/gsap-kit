import type { TweenOptions } from "./TweenOptions";
import type { PluginName } from "../engine/PluginManager";

export interface ScrollDefaults {
  start?: string;
  end?: string;
  toggleActions?: string;
  markers?: boolean;
  once?: boolean;
  scrub?: boolean | number;
}

export interface ResponsiveBreakpoints {
  sm?: number;
  md?: number;
  lg?: number;
  xl?: number;
  "2xl"?: number;
}

export interface GsapKitConfig {
  defaults?: Partial<TweenOptions>;
  plugins?: PluginName[];
  autoInit?: boolean;
  scrollDefaults?: ScrollDefaults;
  debug?: boolean;
  breakpoints?: ResponsiveBreakpoints;
}