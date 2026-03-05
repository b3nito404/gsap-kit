import type { PluginName } from "../engine/PluginManager";

export interface PluginDefinition {
  name: PluginName;
  module: unknown;
  isClub?: boolean;
}

export interface PluginLoadResult {
  name: PluginName;
  success: boolean;
  error?: string;
}