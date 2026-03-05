import { gsap } from "gsap";
import { StringParser, type ExtraOptions } from "../parser/StringParser";
import { PluginManager } from "./PluginManager";
import type { GsapKitConfig } from "../types/GsapKitOptions";
import type { TimelineOptions } from "../types/TimelineOptions";
import type { ScrollSceneConfig } from "../types/ScrollOptions";

export type AnimateTarget =
  | string
  | Element
  | Element[]
  | NodeList
  | object;

export type AnimateOptions = ExtraOptions & {
  _from?: Record<string, unknown>;
};

export class GsapKitTimeline {
  public readonly gsapTimeline: gsap.core.Timeline;
  private parser: StringParser;
  private presetRegistry: PresetRegistry;

  constructor(
    options: TimelineOptions = {},
    parser: StringParser,
    presetRegistry: PresetRegistry
  ) {
    this.gsapTimeline  = gsap.timeline(options as unknown as gsap.TimelineVars);
    this.parser        = parser;
    this.presetRegistry = presetRegistry;
  }

  add(
    input: string | gsap.core.Tween | gsap.core.Timeline,
    position?: gsap.Position,
    extraOptions?: ExtraOptions
  ): this {
    if (typeof input !== "string") {
      this.gsapTimeline.add(input as gsap.core.Tween, position);
      return this;
    }

    const parsed  = this.parser.parse(input, extraOptions);
    const config  = this.resolvePreset(parsed.preset, parsed.config);

    const tween = this.buildTween(parsed.selector, config);

    if (position !== undefined) {
      this.gsapTimeline.add(tween, position);
    } else {
      this.gsapTimeline.add(tween);
    }

    return this;
  }

  addLabel(label: string, position?: gsap.Position): this {
    this.gsapTimeline.addLabel(label, position);
    return this;
  }

  call(
    func: gsap.Callback,
    params?: unknown[],
    position?: gsap.Position
  ): this {
    this.gsapTimeline.call(func, params, position);
    return this;
  }

  play(from?: gsap.Position, suppressEvents?: boolean) {
    return this.gsapTimeline.play(from, suppressEvents);
  }
  pause(atTime?: gsap.Position, suppressEvents?: boolean) {
    return this.gsapTimeline.pause(atTime, suppressEvents);
  }
  resume() {
    return this.gsapTimeline.resume();
  }
  reverse(from?: gsap.Position, suppressEvents?: boolean) {
    return this.gsapTimeline.reverse(from, suppressEvents);
  }
  restart(includeDelay?: boolean, suppressEvents?: boolean) {
    return this.gsapTimeline.restart(includeDelay, suppressEvents);
  }
  seek(position: gsap.Position, suppressEvents?: boolean) {
    return this.gsapTimeline.seek(position, suppressEvents);
  }
  progress(value: number, suppressEvents?: boolean) {
    return this.gsapTimeline.progress(value, suppressEvents);
  }
  timeScale(value?: number) {
    return this.gsapTimeline.timeScale(value!);
  }
  kill() {
    return this.gsapTimeline.kill();
  }
  isActive() {
    return this.gsapTimeline.isActive();
  }
  then(onFulfilled?: gsap.Callback) {
    return this.gsapTimeline.then(onFulfilled);
  }
  invalidate() {
    return this.gsapTimeline.invalidate();
  }
  clear() {
    this.gsapTimeline.clear();
    return this;
  }
  getChildren() {
    return this.gsapTimeline.getChildren();
  }

  private buildTween(
    selector: string,
    config: Record<string, unknown>
  ): gsap.core.Tween {
    if (config._from) {
      const fromVars = config._from as Record<string, unknown>;
      const toVars   = { ...config };
      delete toVars._from;
      return gsap.fromTo(selector, fromVars, toVars);
    }
    return gsap.to(selector, config);
  }

  private resolvePreset(
    presetName: string | null,
    config: Record<string, unknown>
  ): Record<string, unknown> {
    if (!presetName) return config;

    const preset = this.presetRegistry.get(presetName);
    if (!preset) {
      console.warn(`[gsapKit] Preset inconnu: "${presetName}"`);
      return config;
    }

    return { ...preset.defaults, ...config };
  }
}

interface PresetDefinition {
  defaults: Record<string, unknown>;
  factory?: (
    target: AnimateTarget,
    config: Record<string, unknown>
  ) => gsap.core.Tween | null;
}

class PresetRegistry {
  private presets = new Map<string, PresetDefinition>();

  register(name: string, definition: PresetDefinition): void {
    this.presets.set(name.toLowerCase(), definition);
    this.presets.set(this.toCamelCase(name), definition);
  }

  get(name: string): PresetDefinition | undefined {
    return (
      this.presets.get(name.toLowerCase()) ||
      this.presets.get(this.toCamelCase(name))
    );
  }

  has(name: string): boolean {
    return this.presets.has(name.toLowerCase());
  }

  private toCamelCase(str: string): string {
    return str.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  }
}

export class GsapKit {
  private static _instance: GsapKit;

  static getInstance(): GsapKit {
    if (!GsapKit._instance) {
      GsapKit._instance = new GsapKit();
    }
    return GsapKit._instance;
  }

  private parser: StringParser;
  private presetRegistry: PresetRegistry;
  private pluginManager: PluginManager;
  private _config: GsapKitConfig = {};

  constructor() {
    this.parser          = new StringParser();
    this.presetRegistry  = new PresetRegistry();
    this.pluginManager   = new PluginManager();

    this.registerDefaultPresets();
  }

  animate(
    input: AnimateTarget | string,
    extraOptions: AnimateOptions = {}
  ): gsap.core.Tween {
    if (typeof input === "string") {
      return this.animateFromString(input, extraOptions);
    }

    return gsap.to(input, extraOptions);
  }

  to(input: AnimateTarget | string, options: AnimateOptions = {}): gsap.core.Tween {
    return this.animate(input, options);
  }

  from(
    input: AnimateTarget | string,
    extraOptions: AnimateOptions = {}
  ): gsap.core.Tween {
    if (typeof input === "string") {
      const parsed = this.parser.parse(input, extraOptions);
      const config = this.resolvePreset(parsed.preset, parsed.config);
      return gsap.from(parsed.selector, config);
    }
    return gsap.from(input, extraOptions);
  }

  fromTo(
    input: AnimateTarget | string,
    fromVars: AnimateOptions,
    toVars: AnimateOptions
  ): gsap.core.Tween {
    if (typeof input === "string") {
      const parsed = this.parser.parse(input);
      if (parsed.config._from) {
        return gsap.fromTo(
          parsed.selector,
          parsed.config._from as gsap.TweenVars,
          { ...parsed.config, _from: undefined }
        );
      }
      return gsap.fromTo(parsed.selector, fromVars, toVars);
    }
    return gsap.fromTo(input, fromVars, toVars);
  }

  set(
    input: AnimateTarget | string,
    extraOptions: AnimateOptions = {}
  ): gsap.core.Tween {
    if (typeof input === "string") {
      const parsed = this.parser.parse(input, extraOptions);
      return gsap.set(parsed.selector, parsed.config);
    }
    return gsap.set(input, extraOptions);
  }

  timeline(options: TimelineOptions = {}): GsapKitTimeline {
    return new GsapKitTimeline(options, this.parser, this.presetRegistry);
  }

  fadeIn(
    target: AnimateTarget | string,
    options: AnimateOptions = {}
  ): gsap.core.Tween {
    return this.applyPreset("fade-in", target, options);
  }

  fadeOut(
    target: AnimateTarget | string,
    options: AnimateOptions = {}
  ): gsap.core.Tween {
    return this.applyPreset("fade-out", target, options);
  }

  slideUp(
    target: AnimateTarget | string,
    options: AnimateOptions = {}
  ): gsap.core.Tween {
    return this.applyPreset("slide-up", target, options);
  }

  slideDown(
    target: AnimateTarget | string,
    options: AnimateOptions = {}
  ): gsap.core.Tween {
    return this.applyPreset("slide-down", target, options);
  }

  reveal(
    target: AnimateTarget | string,
    options: AnimateOptions = {}
  ): gsap.core.Tween {
    return this.applyPreset("reveal", target, options);
  }

parallax(
  target: AnimateTarget | string,
  speed: number = 0.5
): gsap.core.Tween {
  const tweenTarget = target as unknown as gsap.TweenTarget;

  const triggerTarget = target as string | Element;

  return gsap.to(tweenTarget, {
    y: () => window.innerHeight * speed * -1,
    ease: "none",
    scrollTrigger: {
      trigger: triggerTarget,
      start: "top bottom",
      end: "bottom top",
      scrub: true,
    },
  });
}

  config(options: GsapKitConfig): void {
    this._config = { ...this._config, ...options };

    if (options.defaults) {
      gsap.defaults(options.defaults as gsap.TweenVars);
    }

    if (options.debug !== undefined) {
      this.parser = new StringParser(options.debug);
    }

    if (options.plugins) {
      this.pluginManager.loadPlugins(options.plugins);
    }

    if (options.autoInit) {
      this.initDataMotion();
    }
  }

  defaults(options: Partial<gsap.TweenVars>): void {
    gsap.defaults(options);
  }

  registerPlugin(...plugins: object[]): void {
    gsap.registerPlugin(...plugins);
  }

  registerPreset(name: string, definition: PresetDefinition): void {
    this.presetRegistry.register(name, definition);
  }

  getProperty(target: string, property: string, unit?: string): unknown {
    return gsap.getProperty(target, property, unit);
  }

  killAll(): void {
    gsap.killTweensOf("*");
  }

  refresh(): void {
    const ST = (gsap as unknown as Record<string, unknown>).ScrollTrigger as { refresh: () => void } | undefined;
    if (ST?.refresh) ST.refresh();
  }

  private animateFromString(
    input: string,
    extraOptions: AnimateOptions = {}
  ): gsap.core.Tween {
    const parsed = this.parser.parse(input, extraOptions);

    const config = this.resolvePreset(parsed.preset, parsed.config);

    if (config._from) {
      const fromVars = config._from as gsap.TweenVars;
      const toVars   = { ...config } as Record<string, unknown>;
      delete toVars._from;
      return gsap.fromTo(parsed.selector, fromVars, toVars);
    }

    if (parsed.preset) {
      const preset = this.presetRegistry.get(parsed.preset);
      if (preset?.factory) {
        const result = preset.factory(parsed.selector, config);
        if (result) return result;
      }
    }

    return gsap.to(parsed.selector, config);
  }

  private applyPreset(
    presetName: string,
    target: AnimateTarget | string,
    options: AnimateOptions = {}
  ): gsap.core.Tween {
    const preset = this.presetRegistry.get(presetName);

    if (!preset) {
      console.warn(`[gsapKit] Preset "${presetName}" non trouvé.`);
      return gsap.to(target as string, options);
    }

    const config = { ...preset.defaults, ...options };

    if (preset.factory) {
      const result = preset.factory(target, config);
      if (result) return result;
    }

    return gsap.from(target as string, config);
  }

  private resolvePreset(
    presetName: string | null,
    config: Record<string, unknown>
  ): Record<string, unknown> {
    if (!presetName) return config;

    const preset = this.presetRegistry.get(presetName);
    if (!preset) {
      console.warn(`[gsapKit] Preset inconnu: "${presetName}"`);
      return config;
    }

    return { ...preset.defaults, ...config };
  }

  private initDataMotion(): void {
    if (typeof window === "undefined") return;

    const elements = document.querySelectorAll("[data-motion]");

    elements.forEach((el) => {
      const value = el.getAttribute("data-motion");
      if (!value) return;

      const { preset, config } = this.parser.parseDataMotion(value);

      if (preset) {
        this.applyPreset(preset, el as Element, config);
      } else {
        gsap.from(el, config);
      }
    });

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType !== 1) return;
          const el = node as Element;

          if (el.hasAttribute?.("data-motion")) {
            const value = el.getAttribute("data-motion")!;
            const { preset, config } = this.parser.parseDataMotion(value);
            if (preset) {
              this.applyPreset(preset, el, config);
            } else {
              gsap.from(el, config);
            }
          }

          el.querySelectorAll?.("[data-motion]").forEach((child) => {
            const childValue = child.getAttribute("data-motion")!;
            const { preset, config } = this.parser.parseDataMotion(childValue);
            if (preset) {
              this.applyPreset(preset, child as Element, config);
            } else {
              gsap.from(child, config);
            }
          });
        });
      });
    });

    observer.observe(document.body, { childList: true, subtree: true });
  }

  private registerDefaultPresets(): void {
    this.presetRegistry.register("fade-in", {
      defaults: { opacity: 0, duration: 0.6, ease: "power2.out" },
    });
    this.presetRegistry.register("fade-out", {
      defaults: { opacity: 0, duration: 0.4, ease: "power2.in" },
    });
    this.presetRegistry.register("fade-up", {
      defaults: { opacity: 0, y: 40, duration: 0.7, ease: "power3.out" },
    });
    this.presetRegistry.register("fade-down", {
      defaults: { opacity: 0, y: -40, duration: 0.7, ease: "power3.out" },
    });
    this.presetRegistry.register("fade-left", {
      defaults: { opacity: 0, x: 40, duration: 0.7, ease: "power3.out" },
    });
    this.presetRegistry.register("fade-right", {
      defaults: { opacity: 0, x: -40, duration: 0.7, ease: "power3.out" },
    });

    this.presetRegistry.register("slide-up", {
      defaults: { y: 60, opacity: 0, duration: 0.8, ease: "power3.out" },
    });
    this.presetRegistry.register("slide-down", {
      defaults: { y: -60, opacity: 0, duration: 0.8, ease: "power3.out" },
    });
    this.presetRegistry.register("slide-left", {
      defaults: { x: 60, opacity: 0, duration: 0.8, ease: "power3.out" },
    });
    this.presetRegistry.register("slide-right", {
      defaults: { x: -60, opacity: 0, duration: 0.8, ease: "power3.out" },
    });

    this.presetRegistry.register("zoom-in", {
      defaults: { scale: 0.8, opacity: 0, duration: 0.6, ease: "back.out(1.7)" },
    });
    this.presetRegistry.register("zoom-out", {
      defaults: { scale: 1.2, opacity: 0, duration: 0.6, ease: "power2.out" },
    });

    this.presetRegistry.register("reveal", {
      defaults: {
        opacity: 0,
        y: 40,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      },
    });

    this.presetRegistry.register("shake", {
      defaults: {
        keyframes: [
          { x: -10, duration: 0.08 },
          { x: 10, duration: 0.08 },
          { x: -8, duration: 0.08 },
          { x: 8, duration: 0.08 },
          { x: 0, duration: 0.08 },
        ],
      },
    });
    this.presetRegistry.register("pulse", {
      defaults: {
        scale: 1.05,
        duration: 0.4,
        repeat: -1,
        yoyo: true,
        ease: "power1.inOut",
      },
    });
    this.presetRegistry.register("spin", {
      defaults: {
        rotation: 360,
        duration: 1,
        repeat: -1,
        ease: "none",
      },
    });

    this.presetRegistry.register("bounce-in", {
      defaults: {
        opacity: 0,
        scale: 0.3,
        duration: 0.8,
        ease: "bounce.out",
      },
    });
    this.presetRegistry.register("elastic-in", {
      defaults: {
        opacity: 0,
        scale: 0,
        duration: 1,
        ease: "elastic.out(1, 0.3)",
      },
    });

    this.presetRegistry.register("flip-x", {
      defaults: {
        rotationX: 90,
        opacity: 0,
        duration: 0.6,
        ease: "power2.out",
      },
    });
    this.presetRegistry.register("flip-y", {
      defaults: {
        rotationY: 90,
        opacity: 0,
        duration: 0.6,
        ease: "power2.out",
      },
    });
  }
}

export const gk = GsapKit.getInstance();

export default GsapKit;