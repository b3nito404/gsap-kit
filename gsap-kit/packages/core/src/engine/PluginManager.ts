

import { gsap } from "gsap";
export type PluginName =
  | "ScrollTrigger"
  | "DrawSVGPlugin"
  | "MorphSVGPlugin"
  | "SplitText"
  | "Flip"
  | "MotionPathPlugin"
  | "TextPlugin"
  | "ScrambleTextPlugin"
  | "Draggable"
  | "InertiaPlugin"
  | "Physics2DPlugin"
  | "PhysicsPropsPlugin"
  | "CustomEase"
  | "CustomBounce"
  | "CustomWiggle"
  | "GSDevTools"
  | "PixiPlugin"
  | "EaselPlugin"
  | "ScrollToPlugin"
  | (string & {}); // ici je met un fallback pour les plugins custom


interface GsapPlugin {
  name?: string;
  [key: string]: unknown;
}
const FREE_PLUGINS: Record<string, () => Promise<{ default?: GsapPlugin } & Record<string, unknown>>> = {
  ScrollTrigger:   () => import("gsap/ScrollTrigger")   as Promise<Record<string, unknown>>,
  Flip:            () => import("gsap/Flip")            as Promise<Record<string, unknown>>,
  MotionPathPlugin:() => import("gsap/MotionPathPlugin") as Promise<Record<string, unknown>>,
  TextPlugin:      () => import("gsap/TextPlugin")      as Promise<Record<string, unknown>>,
  Draggable:       () => import("gsap/Draggable")       as Promise<Record<string, unknown>>,
  EaselPlugin:     () => import("gsap/EaselPlugin")     as Promise<Record<string, unknown>>,
  PixiPlugin:      () => import("gsap/PixiPlugin")      as Promise<Record<string, unknown>>,
  ScrollToPlugin:  () => import("gsap/ScrollToPlugin")  as Promise<Record<string, unknown>>,
  CustomEase:      () => import("gsap/CustomEase")      as Promise<Record<string, unknown>>,
};


const CLUB_PLUGINS = new Set([
  "DrawSVGPlugin",
  "MorphSVGPlugin",
  "SplitText",
  "ScrambleTextPlugin",
  "InertiaPlugin",
  "Physics2DPlugin",
  "PhysicsPropsPlugin",
  "CustomBounce",
  "CustomWiggle",
  "GSDevTools",
]);

//la classe qui va gerer les differents plugins
export class PluginManager {
  private registered = new Set<string>();

  private debug: boolean;

  constructor(debug = false) {
    this.debug = debug;
  }

  async loadPlugins(pluginNames: PluginName[]): Promise<void> {
    const promises = pluginNames.map((name) => this.loadPlugin(name));
    await Promise.allSettled(promises); // on n'échoue pas si un plugin manque
  }


  registerDirect(...plugins: GsapPlugin[]): void {
    plugins.forEach((plugin) => {
      const name = plugin?.name ?? "unknown";

      if (this.registered.has(name)) {
        this.log(`Plugin "${name}" déjà enregistré — ignoré.`);
        return;
      }

      gsap.registerPlugin(plugin);
      this.registered.add(name);
      this.log(` Plugin "${name}" enregistré (manuel).`);
    });
  }

  isRegistered(name: PluginName): boolean {
    return this.registered.has(name);
  }

  getRegistered(): string[] {
    return [...this.registered];
  }

  private async loadPlugin(name: PluginName): Promise<void> {
    if (this.registered.has(name)) {
      this.log(`Plugin "${name}" déjà enregistré — skip.`);
      return;
    }

    if (CLUB_PLUGINS.has(name)) {
      console.warn(
        `[gsapKit]  "${name}" est un plugin Club GSAP (membres uniquement).\n` +
        `  → Importe-le et enregistre-le manuellement :\n` +
        `  import { ${name} } from "gsap/${name}";\n` +
        `  gk.registerPlugin(${name});`
      );
      return;
    }


    const importer = FREE_PLUGINS[name];

    if (!importer) {
      console.warn(
        `[gsapKit]   Plugin "${name}" inconnu.\n` +
        `  Plugins disponibles: ${Object.keys(FREE_PLUGINS).join(", ")}`
      );
      return;
    }

    try {
      const module = await importer();
      const plugin =
        (module[name] as GsapPlugin | undefined) ??
        (module.default as GsapPlugin | undefined);

      if (!plugin) {
        console.warn(`[gsapKit]  Import de "${name}" réussi mais plugin introuvable dans le module.`);
        return;
      }

      // Enregistrement dans GSAP
      gsap.registerPlugin(plugin);
      this.registered.add(name);
      this.log(`Plugin "${name}" chargé et enregistré automatiquement.`);

    } catch (error) {
      console.warn(
        `[gsapKit]  Impossible de charger le plugin "${name}".\n` +
        `  Vérifie que gsap est bien installé : pnpm add gsap\n`,
        error
      );
    }
  }

  private log(message: string): void {
    if (this.debug) {
      console.debug(`[gsapKit:plugins] ${message}`);
    }
  }
}

export const pluginManager = new PluginManager();