export type DSLString = string & { readonly __brand: "DSLString" };

export function dsl(input: string): DSLString {
  return input as DSLString;
}

export type AnimationTarget =
  | string
  | Element
  | Element[]
  | NodeList
  | null
  | object;