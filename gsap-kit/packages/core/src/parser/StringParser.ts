/**
 * StringParser.ts
 * ================
 * Transforme la syntaxe DSL gsapKit en configuration GSAP native.
 *
 * Syntaxes supportées :
 *   1. ".box[x=100,duration=1,ease=power3.inOut]"
 *   2. ".box<fade-in:duration=0.8,stagger=0.1>"
 *   3. ".box<fade-in>[x=100,duration=1]"  ← preset + overrides
 *   4. ".box"  ← juste un sélecteur (pas de config)
 */

// ─── Types ────────────────────────────────────────────────────────────────────

/**
 * Résultat du parsing d'une chaîne DSL.
 * C'est ce que le parser retourne à GsapKit.
 */
export interface ParsedAnimation {
  /** Le sélecteur CSS extrait — ex: ".box", "#hero", "h1" */
  selector: string;

  /** Nom du preset si trouvé entre <...> — ex: "fade-in", "slide-up" */
  preset: string | null;

  /**
   * Toutes les propriétés fusionnées et typées, prêtes pour GSAP.
   * Ex: { x: 100, duration: 1, ease: "power3.inOut" }
   */
  config: Record<string, unknown>;

  /**
   * Propriétés brutes extraites des [...] uniquement.
   * Utile pour les overrides sur un preset.
   */
  rawProps: Record<string, unknown>;
}

/**
 * Options passées à gk.animate() en second argument (objet JS classique).
 * Ces options ont la priorité maximale sur tout le reste.
 */
export type ExtraOptions = Record<string, unknown>;

// ─── Constantes de validation ─────────────────────────────────────────────────

/**
 * Toutes les propriétés GSAP valides.
 * Permet de détecter les fautes de frappe dans la syntaxe DSL.
 */
const VALID_GSAP_PROPS = new Set([
  // Timing
  "duration", "delay", "repeat", "repeatDelay", "repeatRefresh",
  "yoyo", "yoyoEase", "ease", "paused", "overwrite", "immediateRender",
  // Callbacks
  "onStart", "onUpdate", "onComplete", "onRepeat", "onReverseComplete",
  "onStartParams", "onUpdateParams", "onCompleteParams",
  // Transforms 2D
  "x", "y", "xPercent", "yPercent",
  "rotation", "rotationX", "rotationY", "rotationZ",
  "scale", "scaleX", "scaleY", "skewX", "skewY",
  // Transforms 3D
  "z", "perspective", "transformOrigin",
  // CSS courant
  "opacity", "autoAlpha", "width", "height",
  "top", "left", "right", "bottom",
  "margin", "padding", "borderRadius",
  "backgroundColor", "color", "borderColor",
  "fontSize", "lineHeight", "letterSpacing",
  // Stagger
  "stagger",
  // ScrollTrigger
  "scrollTrigger", "scrub", "pin", "start", "end",
  "markers", "toggleActions", "once",
  // Plugins Club GSAP
  "drawSVG", "morphSVG", "motionPath",
  "splitText", "scrambleText", "text",
  "physics2D", "physicsProps", "inertia",
  "flip",
]);

/**
 * Map de conversion des valeurs string → type JS approprié.
 * Ex: "true" → true, "123" → 123, "0.5" → 0.5
 */
const BOOLEAN_MAP: Record<string, boolean> = {
  true: true,
  false: false,
};

// ─── Classe principale ────────────────────────────────────────────────────────

export class StringParser {
  /** Active les warnings console en mode développement */
  private debug: boolean;

  constructor(debug = false) {
    this.debug = debug;
  }

  // ════════════════════════════════════════════════════════════════════════════
  // MÉTHODE PRINCIPALE
  // ════════════════════════════════════════════════════════════════════════════

  /**
   * Point d'entrée principal.
   * Prend une chaîne DSL + des options JS optionnelles,
   * retourne un ParsedAnimation prêt à être passé à GSAP.
   *
   * Exemples :
   *   parse(".box[x=100,duration=1]")
   *   parse(".box<fade-in:duration=0.8>")
   *   parse(".box<fade-in>[x=100]", { onComplete: () => {} })
   */
  parse(input: string, extraOptions: ExtraOptions = {}): ParsedAnimation {
    // 1. Nettoie les espaces superflus
    const cleaned = input.trim();

    // 2. Extrait chaque partie de la chaîne
    const selector  = this.extractSelector(cleaned);
    const preset    = this.extractPresetName(cleaned);
    const presetOpts= this.extractPresetOptions(cleaned);
    const rawProps  = this.extractBrackets(cleaned);

    // 3. Fusionne dans l'ordre de priorité (du plus faible au plus fort) :
    //    defaults preset < options preset < props brackets < extraOptions JS
    const config = this.mergeByPriority(presetOpts, rawProps, extraOptions);

    if (this.debug) {
      console.debug("[gsapKit:parser]", { selector, preset, rawProps, config });
    }

    return { selector, preset, config, rawProps };
  }

  // ════════════════════════════════════════════════════════════════════════════
  // EXTRACTION DU SÉLECTEUR
  // ════════════════════════════════════════════════════════════════════════════

  /**
   * Extrait le sélecteur CSS en début de chaîne.
   * Tout ce qui précède "[" ou "<" est le sélecteur.
   *
   * ".box[x=100]"           → ".box"
   * ".box<fade-in>"         → ".box"
   * ".box<fade-in>[x=100]"  → ".box"
   * "#hero"                 → "#hero"
   * "h1.title"              → "h1.title"
   */
  extractSelector(input: string): string {
    // On coupe à la première occurrence de "[" ou "<"
    const match = input.match(/^([^[<]+)/);
    const selector = match ? match[1].trim() : input.trim();

    if (!selector) {
      this.warn("Sélecteur vide détecté dans :", input);
    }

    return selector;
  }

  // ════════════════════════════════════════════════════════════════════════════
  // EXTRACTION DU PRESET (chevrons <...>)
  // ════════════════════════════════════════════════════════════════════════════

  /**
   * Extrait le NOM du preset depuis les chevrons <preset:options>.
   * La partie avant le ":" est le nom, après c'est les options.
   *
   * ".box<fade-in>"                  → "fade-in"
   * ".box<fade-in:duration=0.8>"     → "fade-in"
   * ".box[x=100]"                    → null (pas de preset)
   */
  extractPresetName(input: string): string | null {
    const match = input.match(/<([^:>]+)/);
    if (!match) return null;
    return match[1].trim();
  }

  /**
   * Extrait les OPTIONS du preset (après le ":" dans les chevrons).
   *
   * ".box<fade-in:duration=0.8,stagger=0.1>"
   *   → { duration: 0.8, stagger: 0.1 }
   *
   * ".box<fade-in>"
   *   → {} (pas d'options, preset avec ses défauts)
   */
  extractPresetOptions(input: string): Record<string, unknown> {
    // Capture tout ce qui est dans <...>
    const chevronMatch = input.match(/<[^>]*>/);
    if (!chevronMatch) return {};

    const chevronContent = chevronMatch[0].slice(1, -1); // enlève < et >

    // Cherche ce qui suit le ":"
    const colonIndex = chevronContent.indexOf(":");
    if (colonIndex === -1) return {}; // pas d'options dans le preset

    const optionsString = chevronContent.slice(colonIndex + 1);
    return this.parseKeyValuePairs(optionsString, ",");
  }

  // ════════════════════════════════════════════════════════════════════════════
  // EXTRACTION DES PROPRIÉTÉS (crochets [...])
  // ════════════════════════════════════════════════════════════════════════════

  /**
   * Extrait les propriétés GSAP depuis les crochets [...].
   * Supporte les crochets multiples (fromTo) : [from][to]
   *
   * ".box[x=100,duration=1,ease=power3.inOut]"
   *   → { x: 100, duration: 1, ease: "power3.inOut" }
   *
   * ".box[x=-100,opacity=0][x=0,opacity=1,duration=1]"  ← fromTo
   *   → { _from: {x:-100, opacity:0}, x:0, opacity:1, duration:1 }
   */
  extractBrackets(input: string): Record<string, unknown> {
    // Trouve tous les blocs [...]
    const allMatches = [...input.matchAll(/\[([^\]]*)\]/g)];

    if (allMatches.length === 0) return {};

    // Cas normal : un seul bloc [...]
    if (allMatches.length === 1) {
      return this.parseKeyValuePairs(allMatches[0][1], ",");
    }

    // Cas fromTo : deux blocs [...][...]
    if (allMatches.length === 2) {
      const fromProps = this.parseKeyValuePairs(allMatches[0][1], ",");
      const toProps   = this.parseKeyValuePairs(allMatches[1][1], ",");
      // On stocke fromVars dans une clé spéciale _from
      return { _from: fromProps, ...toProps };
    }

    // Plus de 2 blocs → on fusionne tout (cas inhabituel)
    return allMatches.reduce((acc, match) => ({
      ...acc,
      ...this.parseKeyValuePairs(match[1], ","),
    }), {});
  }

  // ════════════════════════════════════════════════════════════════════════════
  // PARSING DES PAIRES CLÉ=VALEUR
  // ════════════════════════════════════════════════════════════════════════════

  /**
   * Cœur du parser : transforme "x=100,duration=1,ease=power3.inOut"
   * en { x: 100, duration: 1, ease: "power3.inOut" }
   *
   * Gère les cas spéciaux :
   * - ease=back.out(1.7)     → garde les parenthèses
   * - ease=steps(5)          → garde les parenthèses
   * - drawSVG=0%_50%         → remplace _ par espace → "0% 50%"
   * - stagger=0.1            → nombre décimal
   * - repeat=-1              → nombre négatif
   * - yoyo=true              → booléen
   */
  parseKeyValuePairs(
    str: string,
    separator: string
  ): Record<string, unknown> {
    if (!str.trim()) return {};

    const result: Record<string, unknown> = {};

    /**
     * Split intelligent : on ne coupe PAS aux virgules à l'intérieur
     * des parenthèses. Ex: "ease=elastic.out(1,0.3),duration=1"
     * doit donner ["ease=elastic.out(1,0.3)", "duration=1"]
     */
    const pairs = this.smartSplit(str, separator);

    for (const pair of pairs) {
      const eqIndex = pair.indexOf("=");
      if (eqIndex === -1) continue; // pas de "=", on ignore

      const key   = pair.slice(0, eqIndex).trim();
      const value = pair.slice(eqIndex + 1).trim();

      if (!key) continue;

      // Valide la clé (warning si inconnue, mais on l'accepte quand même)
      this.validateKey(key);

      // Convertit la valeur au bon type JS
      result[key] = this.castValue(key, value);
    }

    return result;
  }

  /**
   * Split en respectant les parenthèses imbriquées.
   * "ease=elastic.out(1,0.3),duration=1"
   *   → ["ease=elastic.out(1,0.3)", "duration=1"]
   *
   * Sans ça, on couperait au mauvais endroit à cause du "," dans "out(1,0.3)".
   */
  private smartSplit(str: string, separator: string): string[] {
    const results: string[] = [];
    let depth = 0;       // compteur de parenthèses ouvertes
    let current = "";

    for (const char of str) {
      if (char === "(") depth++;
      if (char === ")") depth--;

      if (char === separator && depth === 0) {
        // On est au bon niveau → c'est un vrai séparateur
        if (current.trim()) results.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }

    // Dernier segment après la dernière virgule
    if (current.trim()) results.push(current.trim());

    return results;
  }

  // ════════════════════════════════════════════════════════════════════════════
  // CONVERSION DE TYPES
  // ════════════════════════════════════════════════════════════════════════════

  /**
   * Convertit une valeur string en son type JS approprié.
   *
   * "100"         → 100      (number entier)
   * "0.8"         → 0.8      (number décimal)
   * "-1"          → -1       (number négatif)
   * "true"        → true     (boolean)
   * "false"       → false    (boolean)
   * "0%_50%"      → "0% 50%" (string, _ remplacé par espace)
   * "power3.inOut"→ "power3.inOut" (string — ease GSAP)
   */
  castValue(key: string, value: string): unknown {
    // 1. Booléens
    if (value in BOOLEAN_MAP) {
      return BOOLEAN_MAP[value];
    }

    // 2. Nombres (entiers, décimaux, négatifs)
    //    Regex : optionnel "-", puis chiffres, optionnel "." + chiffres
    if (/^-?\d+(\.\d+)?$/.test(value)) {
      return parseFloat(value);
    }

    // 3. Positions GSAP relatives : "-=0.5", "+=200", "<", "<0.2"
    //    On les garde comme strings — GSAP les comprend nativement
    if (/^[+-]=/.test(value) || value === "<" || value === ">") {
      return value;
    }

    // 4. Pourcentages avec underscore → espaces
    //    drawSVG="0%_50%" → drawSVG: "0% 50%"
    if (value.includes("_")) {
      return value.replace(/_/g, " ");
    }

    // 5. Tout le reste → string (ease, sélecteurs, labels, etc.)
    return value;
  }

  // ════════════════════════════════════════════════════════════════════════════
  // FUSION DES CONFIGS (PRIORITÉS)
  // ════════════════════════════════════════════════════════════════════════════

  /**
   * Fusionne les trois sources de config dans l'ordre de priorité :
   *
   * Priorité (du + faible au + fort) :
   *   1. presetOptions  ← options du preset dans <...>
   *   2. rawProps       ← propriétés des crochets [...]
   *   3. extraOptions   ← objet JS passé en 2e argument de gk.animate()
   *
   * Si une clé existe dans plusieurs sources,
   * la source de priorité la plus haute gagne.
   */
  mergeByPriority(
    presetOptions: Record<string, unknown>,
    rawProps: Record<string, unknown>,
    extraOptions: ExtraOptions
  ): Record<string, unknown> {
    return {
      ...presetOptions,   // 1. preset options (priorité la plus basse)
      ...rawProps,        // 2. brackets [...] overrident le preset
      ...extraOptions,    // 3. objet JS override tout
    };
  }

  // ════════════════════════════════════════════════════════════════════════════
  // PARSING data-motion (attributs HTML)
  // ════════════════════════════════════════════════════════════════════════════

  /**
   * Parse un attribut data-motion HTML.
   * Le format utilise ";" comme séparateur (pas "," comme dans les []).
   *
   * "fade-in:duration=0.8;ease=power3.out;stagger=0.1"
   *   → { preset: "fade-in", config: { duration: 0.8, ease: "power3.out", stagger: 0.1 } }
   *
   * ":x=100;y=50;duration=1"  ← sans preset
   *   → { preset: null, config: { x: 100, y: 50, duration: 1 } }
   */
  parseDataMotion(value: string): { preset: string | null; config: Record<string, unknown> } {
    if (!value.trim()) return { preset: null, config: {} };

    const colonIndex = value.indexOf(":");

    // Pas de ":" → c'est juste un preset sans options
    if (colonIndex === -1) {
      return { preset: value.trim(), config: {} };
    }

    const preset        = value.slice(0, colonIndex).trim() || null;
    const optionsString = value.slice(colonIndex + 1);

    // data-motion utilise ";" comme séparateur
    const config = this.parseKeyValuePairs(optionsString, ";");

    return { preset, config };
  }

  // ════════════════════════════════════════════════════════════════════════════
  // VALIDATION
  // ════════════════════════════════════════════════════════════════════════════

  /**
   * Vérifie si une clé est une propriété GSAP connue.
   * Émet un warning en mode debug si inconnue (mais n'bloque pas).
   */
  private validateKey(key: string): void {
    if (!this.debug) return;
    if (!VALID_GSAP_PROPS.has(key)) {
      this.warn(
        `Propriété inconnue: "${key}" — sera quand même transmise à GSAP.`
      );
    }
  }

  private warn(message: string, ...args: unknown[]): void {
    if (this.debug) {
      console.warn(`[gsapKit:parser] ⚠️  ${message}`, ...args);
    }
  }
}

// ─── Export de l'instance singleton ──────────────────────────────────────────
// Utilisé en interne par GsapKit — pas besoin de l'instancier manuellement.
export const stringParser = new StringParser(
  typeof globalThis !== "undefined" &&
  (globalThis as Record<string, unknown>).__GSAPKIT_DEBUG__ === true
);