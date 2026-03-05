export type EaseString =
  | "none"
  | "linear"

  | "power1"       | "power1.in"    | "power1.out"    | "power1.inOut"
  | "power2"       | "power2.in"    | "power2.out"    | "power2.inOut"
  | "power3"       | "power3.in"    | "power3.out"    | "power3.inOut"
  | "power4"       | "power4.in"    | "power4.out"    | "power4.inOut"

  
  | "circ"         | "circ.in"      | "circ.out"      | "circ.inOut"
  | "expo"         | "expo.in"      | "expo.out"       | "expo.inOut"
  | "sine"         | "sine.in"      | "sine.out"       | "sine.inOut"

  | "back"         | "back.in"      | "back.out"       | "back.inOut"
  | "elastic"      | "elastic.in"   | "elastic.out"    | "elastic.inOut"
  | "bounce"       | "bounce.in"    | "bounce.out"     | "bounce.inOut"

  | "back.out(1.7)"
  | "back.out(2)"
  | "back.out(3)"
  | "back.in(1.7)"
  | "back.inOut(1.7)"
  | "elastic.out(1, 0.3)"
  | "elastic.out(1, 0.5)"
  | "elastic.in(1, 0.3)"

  
  | "steps(1)"
  | "steps(2)"
  | "steps(4)"
  | "steps(5)"
  | "steps(8)"
  | "steps(10)"
  | "steps(12)"

  | "rough"
  | "slow"
  | "expoScale(1, 2)"
  | "expoScale(1, 3)"
  | (string & {});


export const KNOWN_EASINGS: ReadonlySet<string> = new Set([
  "none", "linear",
  "power1", "power1.in", "power1.out", "power1.inOut",
  "power2", "power2.in", "power2.out", "power2.inOut",
  "power3", "power3.in", "power3.out", "power3.inOut",
  "power4", "power4.in", "power4.out", "power4.inOut",
  "circ", "circ.in", "circ.out", "circ.inOut",
  "expo", "expo.in", "expo.out", "expo.inOut",
  "sine", "sine.in", "sine.out", "sine.inOut",
  "back", "back.in", "back.out", "back.inOut",
  "elastic", "elastic.in", "elastic.out", "elastic.inOut",
  "bounce", "bounce.in", "bounce.out", "bounce.inOut",
  "rough", "slow",
]);

export function isKnownEasing(value: string): boolean {
  if (KNOWN_EASINGS.has(value)) return true;
  if (/^steps\(\d+\)$/.test(value)) return true;
  if (/^back\.(in|out|inOut)\([\d.]+\)$/.test(value)) return true;
  if (/^elastic\.(in|out|inOut)\([\d.,\s]+\)$/.test(value)) return true;
  if (/^expoScale\([\d.,\s]+\)$/.test(value)) return true;
  return false;
}